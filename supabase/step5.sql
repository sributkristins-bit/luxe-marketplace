-- ขั้น 5A: แก้ไขสินค้า และสถานะ ว่าง/จองแล้ว/ขายแล้ว (รันซ้ำได้)
alter table public.products add column if not exists availability text not null default 'available';
alter table public.products drop constraint if exists products_availability_check;
alter table public.products add constraint products_availability_check check (availability in ('available', 'reserved', 'sold'));

-- เจ้าของแก้ได้เฉพาะคอลัมน์เหล่านี้ (แก้ status หรือเจ้าของสินค้าเองไม่ได้)
grant update (title, brand, category_slug, condition, price_thb, image_path, availability) on public.products to authenticated;

drop policy if exists "update own product" on public.products;
create policy "update own product" on public.products for update to authenticated
  using (seller_id = (select auth.uid())::text)
  with check (
    seller_id = (select auth.uid())::text
    and (image_path is null or image_path like (select auth.uid())::text || '/%')
  );

-- แก้ข้อมูลหรือรูป = กลับไปรออนุมัติ (กันอนุมัติแล้วสลับของ) เปลี่ยนแค่ว่าง/จอง/ขาย ไม่ต้องรอ
create or replace function public.review_edited_product() returns trigger
language plpgsql set search_path = '' as $$
begin
  if current_user = 'authenticated' and
     (new.title, new.brand, new.category_slug, new.condition, new.price_thb, new.image_path)
     is distinct from
     (old.title, old.brand, old.category_slug, old.condition, old.price_thb, old.image_path) then
    new.status := 'pending';
  end if;
  return new;
end $$;
drop trigger if exists review_edited_product on public.products;
create trigger review_edited_product before update on public.products
  for each row execute function public.review_edited_product();

-- ========== แชท ==========
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products (id) on delete cascade,
  buyer_id uuid not null,
  seller_id text not null references public.sellers (id),
  last_message_at timestamptz not null default now(),
  unique (product_id, buyer_id)
);
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null default auth.uid(),
  body text not null default '' check (char_length(body) <= 1000),
  image_path text,
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  check (body <> '' or image_path is not null)
);
create index if not exists messages_conversation on public.messages (conversation_id, id);

-- ========== การจอง / มัดจำ ==========
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  product_id text not null references public.products (id) on delete cascade,
  status text not null default 'requested'
    check (status in ('requested', 'awaiting_deposit', 'slip_sent', 'confirmed', 'completed', 'cancelled')),
  deposit_thb integer check (deposit_thb > 0),
  pay_info text check (char_length(pay_info) <= 300),
  created_at timestamptz not null default now()
);
create unique index if not exists one_open_booking on public.bookings (conversation_id)
  where status in ('requested', 'awaiting_deposit', 'slip_sent', 'confirmed');
create unique index if not exists one_confirmed_booking on public.bookings (product_id) where status = 'confirmed';

create or replace function public.in_conversation(cid text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.conversations c where c.id::text = cid
    and (c.buyer_id = (select auth.uid()) or c.seller_id = (select auth.uid())::text))
$$;

alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.bookings enable row level security;
revoke all on public.conversations, public.messages, public.bookings from anon, authenticated;
grant select on public.conversations, public.messages, public.bookings to authenticated;
grant insert (conversation_id, body, image_path) on public.messages to authenticated;

drop policy if exists "read own conversations" on public.conversations;
create policy "read own conversations" on public.conversations for select to authenticated
  using (buyer_id = (select auth.uid()) or seller_id = (select auth.uid())::text);
drop policy if exists "read own messages" on public.messages;
create policy "read own messages" on public.messages for select to authenticated
  using (public.in_conversation(conversation_id::text));
drop policy if exists "send message" on public.messages;
create policy "send message" on public.messages for insert to authenticated
  with check (
    sender_id = (select auth.uid()) and public.in_conversation(conversation_id::text)
    and (image_path is null or image_path like conversation_id::text || '/%')
  );
drop policy if exists "read own bookings" on public.bookings;
create policy "read own bookings" on public.bookings for select to authenticated
  using (public.in_conversation(conversation_id::text));

-- ผู้ซื้อยังเห็นสินค้าที่เคยคุยไว้ แม้ผู้ขายแก้ไขจนกลับไปรออนุมัติ
create or replace function public.chatted_about(pid text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.conversations c where c.product_id = pid and c.buyer_id = (select auth.uid()))
$$;
drop policy if exists "read chatted products" on public.products;
create policy "read chatted products" on public.products for select to authenticated
  using (public.chatted_about(id));

-- กันสแปม (ไม่เกิน 20 ข้อความต่อนาที) และเรียงกล่องข้อความตามล่าสุด
create or replace function public.on_new_message() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.messages m where m.sender_id = new.sender_id and m.created_at > now() - interval '1 minute') >= 20 then
    raise exception 'too_fast';
  end if;
  update public.conversations set last_message_at = now() where id = new.conversation_id;
  return new;
end $$;
drop trigger if exists on_new_message on public.messages;
create trigger on_new_message before insert on public.messages for each row execute function public.on_new_message();

-- เปิดห้องแชทของสินค้า
create or replace function public.start_chat(pid text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); seller text; cid uuid;
begin
  if me is null then raise exception 'login'; end if;
  select id into cid from public.conversations where product_id = pid and buyer_id = me;
  if cid is not null then return cid; end if;
  select seller_id into seller from public.products where id = pid and status = 'active';
  if seller is null then raise exception 'not_found'; end if;
  if seller = me::text then raise exception 'own_product'; end if;
  if seller !~ '^[0-9a-f-]{36}$' then raise exception 'demo_seller'; end if;
  insert into public.conversations (product_id, buyer_id, seller_id) values (pid, me, seller)
    on conflict (product_id, buyer_id) do update set product_id = excluded.product_id returning id into cid;
  return cid;
end $$;

-- ขั้นตอนการจองทั้งหมดผ่านฟังก์ชันนี้ ผู้ใช้แก้ตารางตรง ๆ ไม่ได้
create or replace function public.booking_action(cid uuid, act text, amount integer default null, info text default null, slip text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  c public.conversations; b public.bookings; p public.products;
  is_buyer boolean; note text;
begin
  select * into c from public.conversations where id = cid;
  if me is null or c.id is null or (c.buyer_id <> me and c.seller_id <> me::text) then raise exception 'denied'; end if;
  is_buyer := c.buyer_id = me;
  select * into p from public.products where id = c.product_id for update;
  select * into b from public.bookings where conversation_id = cid
    and status in ('requested', 'awaiting_deposit', 'slip_sent', 'confirmed') for update;

  if act = 'request' and is_buyer and b.id is null and p.status = 'active' and p.availability = 'available' then
    insert into public.bookings (conversation_id, product_id) values (cid, c.product_id);
    note := 'ขอจองสินค้า';
  elsif act = 'accept' and not is_buyer and b.status = 'requested' and amount between 1 and p.price_thb
        and char_length(trim(coalesce(info, ''))) between 5 and 300 then
    update public.bookings set status = 'awaiting_deposit', deposit_thb = amount, pay_info = trim(info) where id = b.id;
    note := 'ร้านรับคำขอจอง มัดจำ ' || amount || ' บาท ดูช่องทางโอนด้านบน';
  elsif act = 'slip' and is_buyer and b.status = 'awaiting_deposit' and slip like cid::text || '/%' then
    update public.bookings set status = 'slip_sent' where id = b.id;
    note := 'ส่งสลิปมัดจำแล้ว';
  elsif act = 'confirm' and not is_buyer and b.status = 'slip_sent' and p.availability = 'available' then
    update public.bookings set status = 'confirmed' where id = b.id;
    update public.products set availability = 'reserved' where id = p.id;
    note := 'ร้านยืนยันรับมัดจำ จองสำเร็จ';
  elsif act = 'complete' and not is_buyer and b.status = 'confirmed' then
    update public.bookings set status = 'completed' where id = b.id;
    update public.products set availability = 'sold' where id = p.id;
    note := 'ปิดการขายแล้ว';
  elsif act = 'cancel' and b.id is not null and (not is_buyer or b.status in ('requested', 'awaiting_deposit')) then
    update public.bookings set status = 'cancelled' where id = b.id;
    if b.status = 'confirmed' and p.availability = 'reserved' then
      update public.products set availability = 'available' where id = p.id;
    end if;
    note := case when is_buyer then 'ผู้ซื้อยกเลิกการจอง' else 'ร้านยกเลิกการจอง' end;
  else
    raise exception 'not_allowed';
  end if;

  insert into public.messages (conversation_id, sender_id, body, image_path, is_system)
  values (cid, me, note, case when act = 'slip' then slip end, true);
end $$;

revoke all on function public.in_conversation(text), public.chatted_about(text), public.start_chat(text),
  public.booking_action(uuid, text, integer, text, text) from public, anon;
grant execute on function public.in_conversation(text), public.chatted_about(text), public.start_chat(text),
  public.booking_action(uuid, text, integer, text, text) to authenticated;

-- รูปในแชทและสลิป: ที่เก็บแบบส่วนตัว เห็นเฉพาะคู่สนทนา
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('chat-images', 'chat-images', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.chat_image_count(cid text) returns bigint
language sql stable security definer set search_path = '' as $$
  select count(*) from storage.objects where bucket_id = 'chat-images' and name like cid || '/%'
$$;
revoke all on function public.chat_image_count(text) from public, anon;
grant execute on function public.chat_image_count(text) to authenticated;

drop policy if exists "read chat images" on storage.objects;
create policy "read chat images" on storage.objects for select to authenticated
  using (bucket_id = 'chat-images' and public.in_conversation((storage.foldername(name))[1]));
drop policy if exists "upload chat images" on storage.objects;
create policy "upload chat images" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'chat-images' and public.in_conversation((storage.foldername(name))[1])
    and public.chat_image_count((storage.foldername(name))[1]) < 60
  );
