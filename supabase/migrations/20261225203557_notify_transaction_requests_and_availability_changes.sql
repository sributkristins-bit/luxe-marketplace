-- Expand seller notifications to cover product availability and new transaction requests.
create or replace function public.notify_product_status() returns trigger
language plpgsql security definer set search_path='' as $$
declare detail text;
begin
  if new.status is not distinct from old.status and new.availability is not distinct from old.availability then return new; end if;
  detail := case
    when new.status is distinct from old.status then
      case new.status when 'active' then 'ประกาศของคุณได้รับการเผยแพร่แล้ว'
        when 'pending' then 'ประกาศของคุณกำลังรอตรวจสอบอีกครั้ง'
        when 'hidden' then 'ประกาศของคุณถูกซ่อน กรุณาตรวจสอบข้อมูล'
        when 'sold' then 'สถานะประกาศถูกเปลี่ยนเป็นขายแล้ว'
        else 'สถานะประกาศสินค้ามีการเปลี่ยนแปลง' end
    else case new.availability when 'available' then 'สินค้ากลับมาพร้อมขาย'
        when 'reserved' then 'สินค้าถูกจองระหว่างดำเนินการซื้อขาย'
        when 'sold' then 'สถานะสินค้าถูกเปลี่ยนเป็นขายแล้ว'
        else 'สถานะความพร้อมขายของสินค้ามีการเปลี่ยนแปลง' end
  end;
  if new.seller_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    insert into public.notifications(user_id,type,title,body,href,metadata)
    values(new.seller_id::uuid,'product_status','อัปเดตสถานะประกาศสินค้า',detail,'/sell',
      jsonb_build_object('product_id',new.id,'status',new.status,'availability',new.availability));
  end if;
  return new;
end $$;
drop trigger if exists notify_product_status on public.products;
create trigger notify_product_status after update of status, availability on public.products
  for each row execute function public.notify_product_status();
revoke all on function public.notify_product_status() from public, anon, authenticated;

create or replace function public.notify_new_transaction() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if new.seller_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    insert into public.notifications(user_id,type,title,body,href,metadata)
    values(new.seller_id::uuid,'transaction_updated','มีคำขอยืนยันซื้อขายใหม่',
      'มีรายการใหม่ที่รอให้คุณตรวจสอบและยืนยัน','/transactions',
      jsonb_build_object('transaction_id',new.id,'reference_id',new.reference_id));
  end if;
  return new;
end $$;
drop trigger if exists notify_new_transaction on public.verified_transactions;
create trigger notify_new_transaction after insert on public.verified_transactions
  for each row execute function public.notify_new_transaction();
revoke all on function public.notify_new_transaction() from public, anon, authenticated;
