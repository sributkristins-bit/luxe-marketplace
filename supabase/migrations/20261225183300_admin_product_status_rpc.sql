-- Keep seller listing updates separate from administrator moderation.
-- A public RPC is allowed only for signed-in users who pass the private Admin check.
revoke update (status) on public.products from authenticated;

create or replace function public.admin_set_product_status(
  p_product_id text,
  p_status text
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if not private.is_admin() then
    raise exception 'admin_only';
  end if;

  if p_status not in ('pending', 'active', 'hidden') then
    raise exception 'invalid_product_status';
  end if;

  if p_status = 'active' and exists (
    select 1 from public.products p
    where p.id = p_product_id and p.availability = 'sold'
  ) then
    raise exception 'sold_product_cannot_be_republished';
  end if;

  update public.products
  set status = p_status
  where id = p_product_id;

  if not found then
    raise exception 'product_not_found';
  end if;
end;
$function$;

revoke all on function public.admin_set_product_status(text, text) from public, anon;
grant execute on function public.admin_set_product_status(text, text) to authenticated;
