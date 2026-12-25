-- Notify the product owner after admin review or listing status changes.
create or replace function public.notify_product_status() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if new.status is not distinct from old.status then return new; end if;
  if new.seller_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    insert into public.notifications(user_id,type,title,body,href,metadata)
    values (
      new.seller_id::uuid,'product_status','อัปเดตสถานะประกาศสินค้า',
      case new.status when 'active' then 'ประกาศของคุณได้รับการเผยแพร่แล้ว'
        when 'pending' then 'ประกาศของคุณกำลังรอตรวจสอบอีกครั้ง'
        when 'hidden' then 'ประกาศของคุณถูกซ่อน กรุณาตรวจสอบข้อมูล'
        when 'sold' then 'สถานะสินค้าถูกเปลี่ยนเป็นขายแล้ว'
        else 'สถานะประกาศสินค้ามีการเปลี่ยนแปลง' end,
      '/sell',jsonb_build_object('product_id',new.id,'status',new.status)
    );
  end if;
  return new;
end $$;
drop trigger if exists notify_product_status on public.products;
create trigger notify_product_status after update of status on public.products
  for each row execute function public.notify_product_status();
revoke all on function public.notify_product_status() from public, anon, authenticated;
