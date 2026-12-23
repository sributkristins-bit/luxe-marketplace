-- ขั้น 4C: ลงขายสินค้า รออนุมัติ และเก็บรูป (รันซ้ำได้)
alter table public.products add column if not exists image_path text;

alter table public.products drop constraint if exists products_status_check;
alter table public.products add constraint products_status_check check (status in ('pending', 'active', 'hidden', 'sold'));
alter table public.products alter column status set default 'pending';
alter table public.products alter column listed_at set default current_date;
alter table public.sellers alter column joined_year set default extract(year from now())::int;

alter table public.products drop constraint if exists products_text_length;
alter table public.products add constraint products_text_length
  check (char_length(title) between 3 and 120 and char_length(brand) between 1 and 60 and price_thb <= 100000000);
alter table public.sellers drop constraint if exists sellers_text_length;
alter table public.sellers add constraint sellers_text_length
  check (char_length(display_name) between 2 and 50 and char_length(province) between 2 and 50);

-- ผู้ใช้กำหนดได้เฉพาะคอลัมน์เหล่านี้ (ตั้ง is_verified หรือ status เองไม่ได้)
grant insert (id, display_name, province) on public.sellers to authenticated;
grant insert (title, brand, category_slug, condition, price_thb, seller_id, image_path) on public.products to authenticated;

drop policy if exists "create own seller" on public.sellers;
create policy "create own seller" on public.sellers for insert to authenticated
  with check (id = (select auth.uid())::text);

drop policy if exists "create own product" on public.products;
create policy "create own product" on public.products for insert to authenticated
  with check (
    seller_id = (select auth.uid())::text
    and status = 'pending'
    and image_path like (select auth.uid())::text || '/%'
  );

drop policy if exists "read own products" on public.products;
create policy "read own products" on public.products for select to authenticated
  using (seller_id = (select auth.uid())::text);

-- กันสแปม: รออนุมัติได้ไม่เกิน 10 ชิ้นต่อผู้ขาย
create or replace function public.limit_pending_products() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.products p where p.seller_id = new.seller_id and p.status = 'pending') >= 10 then
    raise exception 'pending_limit';
  end if;
  return new;
end $$;
drop trigger if exists limit_pending_products on public.products;
create trigger limit_pending_products before insert on public.products
  for each row execute function public.limit_pending_products();

-- ที่เก็บรูป: สูงสุด 5 MB เฉพาะ JPG PNG WEBP
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- จำกัดรูปคนละ 30 ไฟล์ และอัปโหลดได้เฉพาะโฟลเดอร์ของตัวเอง
create or replace function public.my_image_count() returns bigint
language sql security definer set search_path = '' as $$
  select count(*) from storage.objects
  where bucket_id = 'product-images' and name like (select auth.uid())::text || '/%'
$$;
revoke all on function public.my_image_count() from public, anon;
grant execute on function public.my_image_count() to authenticated;

drop policy if exists "upload own product images" on storage.objects;
create policy "upload own product images" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.my_image_count() < 30
  );

-- ซ่อนสิทธิ์อ่านให้เหลือเฉพาะคอลัมน์ที่เปิดเผยได้
revoke select on public.sellers from anon, authenticated;
grant select (id, display_name, province, joined_year, is_verified) on public.sellers to anon, authenticated;
