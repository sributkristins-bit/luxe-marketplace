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
