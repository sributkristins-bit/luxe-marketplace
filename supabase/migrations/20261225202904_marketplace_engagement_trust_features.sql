-- LUXE MARKET engagement and trust features
-- Applied to the luxe-market-staging Supabase project.
-- All exposed tables use RLS and owner-scoped access.

alter table public.products
  add column if not exists condition_notes text not null default '',
  add column if not exists additional_image_paths text[] not null default '{}';
alter table public.products drop constraint if exists products_condition_notes_length;
alter table public.products add constraint products_condition_notes_length check (char_length(condition_notes) <= 1000);
alter table public.products drop constraint if exists products_additional_images_limit;
alter table public.products add constraint products_additional_images_limit check (cardinality(additional_image_paths) <= 4);

grant insert (title, brand, category_slug, condition, price_thb, seller_id, image_path, condition_notes, additional_image_paths) on public.products to authenticated;
grant update (title, brand, category_slug, condition, price_thb, image_path, availability, condition_notes, additional_image_paths) on public.products to authenticated;

drop policy if exists "create own product" on public.products;
create policy "create own product" on public.products for insert to authenticated with check (
 seller_id = (select auth.uid())::text and status = 'active'
 and (image_path is null or image_path like (select auth.uid())::text || '/%')
 and not exists (select 1 from unnest(coalesce(additional_image_paths,'{}'::text[])) img where img not like (select auth.uid())::text || '/%')
 and exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.account_role='seller')
 and exists (select 1 from public.sellers s where s.id=(select auth.uid())::text)
);
drop policy if exists "update own product" on public.products;
create policy "update own product" on public.products for update to authenticated
 using (seller_id=(select auth.uid())::text
   and exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.account_role='seller')
   and exists (select 1 from public.sellers s where s.id=(select auth.uid())::text))
 with check (seller_id=(select auth.uid())::text and availability='available'
   and (image_path is null or image_path like (select auth.uid())::text || '/%')
   and not exists (select 1 from unnest(coalesce(additional_image_paths,'{}'::text[])) img where img not like (select auth.uid())::text || '/%')
   and exists (select 1 from public.user_profiles up where up.user_id=(select auth.uid()) and up.account_role='seller')
   and exists (select 1 from public.sellers s where s.id=(select auth.uid())::text));

create or replace function public.review_edited_product() returns trigger
language plpgsql set search_path='' as $$
begin
 if current_user='authenticated' and
  (new.title,new.brand,new.category_slug,new.condition,new.price_thb,new.image_path,new.condition_notes,new.additional_image_paths)
  is distinct from
  (old.title,old.brand,old.category_slug,old.condition,old.price_thb,old.image_path,old.condition_notes,old.additional_image_paths)
 then new.status:='pending'; end if;
 return new;
end $$;
drop trigger if exists review_edited_product on public.products;
create trigger review_edited_product before update on public.products for each row execute function public.review_edited_product();

create table if not exists public.wishlist_items (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 product_id text not null references public.products(id) on delete cascade,
 created_at timestamptz not null default now(),
 unique(user_id,product_id)
);
create index if not exists wishlist_items_user_created on public.wishlist_items(user_id,created_at desc);
create index if not exists wishlist_items_product on public.wishlist_items(product_id);
alter table public.wishlist_items enable row level security;
revoke all on public.wishlist_items from anon,authenticated;
grant select,insert,delete on public.wishlist_items to authenticated;
create policy "read own wishlist" on public.wishlist_items for select to authenticated using(user_id=(select auth.uid()));
create policy "add own wishlist" on public.wishlist_items for insert to authenticated with check(
 user_id=(select auth.uid()) and exists(select 1 from public.products p where p.id=product_id and p.status='active'));
create policy "remove own wishlist" on public.wishlist_items for delete to authenticated using(user_id=(select auth.uid()));

create table if not exists public.notifications (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 type text not null check(type in ('new_message','transaction_updated','product_status','new_review','saved_search_match')),
 title text not null check(char_length(title)<=120),
 body text not null default '' check(char_length(body)<=300),
 href text not null default '/',
 is_read boolean not null default false,
 metadata jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create index if not exists notifications_user_created on public.notifications(user_id,created_at desc);
create index if not exists notifications_unread on public.notifications(user_id,created_at desc) where is_read=false;
create unique index if not exists notifications_one_saved_match on public.notifications(user_id,(metadata->>'product_id')) where type='saved_search_match';
alter table public.notifications enable row level security;
revoke all on public.notifications from anon,authenticated;
grant select,update(is_read) on public.notifications to authenticated;
create policy "read own notifications" on public.notifications for select to authenticated using(user_id=(select auth.uid()));
create policy "mark own notifications read" on public.notifications for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));

create table if not exists public.saved_searches (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 name text not null check(char_length(name) between 1 and 80),
 query text, brand text, category_slug text references public.categories(slug),
 condition text check(condition is null or condition in ('new','excellent','very_good','good')),
 min_price integer check(min_price is null or min_price>=0),
 max_price integer check(max_price is null or max_price>=0),
 created_at timestamptz not null default now(),
 check(min_price is null or max_price is null or min_price<=max_price)
);
create index if not exists saved_searches_user_created on public.saved_searches(user_id,created_at desc);
alter table public.saved_searches enable row level security;
revoke all on public.saved_searches from anon,authenticated;
grant select,insert,delete on public.saved_searches to authenticated;
create policy "read own saved searches" on public.saved_searches for select to authenticated using(user_id=(select auth.uid()));
create policy "create own saved searches" on public.saved_searches for insert to authenticated with check(
 user_id=(select auth.uid()) and char_length(coalesce(query,''))<=120 and char_length(coalesce(brand,''))<=80);
create policy "delete own saved searches" on public.saved_searches for delete to authenticated using(user_id=(select auth.uid()));

create table if not exists public.seller_reviews (
 id uuid primary key default gen_random_uuid(),
 transaction_id uuid not null unique references public.verified_transactions(id) on delete cascade,
 seller_id text not null references public.sellers(id) on delete cascade,
 author_user_id uuid not null references auth.users(id) on delete cascade,
 rating integer not null check(rating between 1 and 5),
 comment text not null default '' check(char_length(comment)<=500),
 created_at timestamptz not null default now()
);
create index if not exists seller_reviews_seller_created on public.seller_reviews(seller_id,created_at desc);
alter table public.seller_reviews enable row level security;
revoke all on public.seller_reviews from anon,authenticated;
grant select(id,transaction_id,seller_id,rating,comment,created_at) on public.seller_reviews to anon,authenticated;
grant insert(transaction_id,seller_id,author_user_id,rating,comment) on public.seller_reviews to authenticated;
create policy "public read seller reviews" on public.seller_reviews for select to anon,authenticated using(true);
create policy "buyers review verified transactions" on public.seller_reviews for insert to authenticated with check(
 author_user_id=(select auth.uid()) and exists(select 1 from public.verified_transactions vt
 where vt.id=transaction_id and vt.buyer_id=(select auth.uid()) and vt.seller_id=seller_reviews.seller_id and vt.status='verified'));

create or replace function public.get_seller_dashboard_metrics()
returns table(product_id text,title text,brand text,price_thb integer,status text,availability text,views bigint,clicks bigint,saves bigint)
language plpgsql stable security definer set search_path='' as $$
declare me uuid:=auth.uid();
begin
 if me is null or not exists(select 1 from public.user_profiles up where up.user_id=me and up.account_role='seller')
 or not exists(select 1 from public.sellers s where s.id=me::text) then raise exception 'seller_only'; end if;
 return query select p.id,p.title,p.brand,p.price_thb,p.status,p.availability,
 (select count(*) from public.product_view_sessions v where v.product_id=p.id),
 (select count(*) from public.product_click_sessions c where c.product_id=p.id),
 (select count(*) from public.wishlist_items w where w.product_id=p.id)
 from public.products p where p.seller_id=me::text order by p.listed_at desc,p.id;
end $$;
revoke all on function public.get_seller_dashboard_metrics() from public,anon;
grant execute on function public.get_seller_dashboard_metrics() to authenticated;

create or replace function public.notify_new_message() returns trigger
language plpgsql security definer set search_path='' as $$
declare c public.conversations; recipient uuid;
begin
 if new.is_system then return new; end if;
 select * into c from public.conversations where id=new.conversation_id;
 if c.id is null then return new; end if;
 if new.sender_id=c.buyer_id then
  if c.seller_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then recipient:=c.seller_id::uuid; end if;
 elsif new.sender_id::text=c.seller_id then recipient:=c.buyer_id; end if;
 if recipient is not null and recipient<>new.sender_id then
  insert into public.notifications(user_id,type,title,body,href)
  values(recipient,'new_message','ข้อความใหม่',left(coalesce(nullif(trim(new.body),''),'ส่งรูปภาพ'),300),'/chat/'||c.id::text);
 end if;
 return new;
end $$;
create trigger notify_new_message after insert on public.messages for each row execute function public.notify_new_message();

create or replace function public.notify_transaction_update() returns trigger
language plpgsql security definer set search_path='' as $$
declare message_text text;
begin
 if new.status is not distinct from old.status then return new; end if;
 message_text:=case new.status when 'verified' then 'ทั้งผู้ซื้อและผู้ขายยืนยันรายการแล้ว'
 when 'cancelled' then 'รายการซื้อขายถูกยกเลิกหรือหมดอายุ' when 'disputed' then 'รายการซื้อขายถูกส่งให้ทีมงานตรวจสอบ'
 else 'สถานะรายการซื้อขายเปลี่ยนแปลง' end;
 insert into public.notifications(user_id,type,title,body,href,metadata)
 values(new.buyer_id,'transaction_updated','อัปเดตรายการซื้อขาย',message_text,'/transactions',jsonb_build_object('transaction_id',new.id));
 if new.seller_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
  insert into public.notifications(user_id,type,title,body,href,metadata)
  values(new.seller_id::uuid,'transaction_updated','อัปเดตรายการซื้อขาย',message_text,'/transactions',jsonb_build_object('transaction_id',new.id));
 end if;
 return new;
end $$;
create trigger notify_transaction_update after update of status on public.verified_transactions for each row execute function public.notify_transaction_update();

create or replace function public.notify_seller_review() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.seller_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
  insert into public.notifications(user_id,type,title,body,href,metadata)
  values(new.seller_id::uuid,'new_review','ได้รับรีวิวใหม่','ผู้ซื้อที่ยืนยันรายการซื้อขายให้คะแนน '||new.rating||'/5','/sell/dashboard',jsonb_build_object('review_id',new.id));
 end if;
 return new;
end $$;
create trigger notify_seller_review after insert on public.seller_reviews for each row execute function public.notify_seller_review();

create or replace function public.notify_matching_saved_searches() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.status<>'active' then return new; end if;
 if tg_op='UPDATE' and old.status='active' then return new; end if;
 insert into public.notifications(user_id,type,title,body,href,metadata)
 select distinct ss.user_id,'saved_search_match','พบสินค้าใหม่ที่ตรงกับการค้นหา',left(new.brand||' · '||new.title,300),'/products/'||new.id,
 jsonb_build_object('product_id',new.id)
 from public.saved_searches ss where ss.user_id::text<>new.seller_id
 and (coalesce(trim(ss.query),'')='' or new.title ilike '%'||ss.query||'%' or new.brand ilike '%'||ss.query||'%')
 and (coalesce(trim(ss.brand),'')='' or lower(new.brand)=lower(ss.brand))
 and (ss.category_slug is null or new.category_slug=ss.category_slug)
 and (ss.condition is null or new.condition=ss.condition)
 and (ss.min_price is null or new.price_thb>=ss.min_price)
 and (ss.max_price is null or new.price_thb<=ss.max_price)
 on conflict do nothing;
 return new;
end $$;
create trigger notify_matching_saved_searches after insert or update of status on public.products
 for each row execute function public.notify_matching_saved_searches();
