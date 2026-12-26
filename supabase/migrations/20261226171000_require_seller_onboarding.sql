-- New accounts are always buyers; seller access is granted only through apply_for_seller.
create or replace function public.ensure_marketplace_profile(
  p_role text default 'buyer',
  p_display_name text default null,
  p_shop_name text default null,
  p_province text default null,
  p_phone text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_role text;
begin
  if v_user_id is null then
    raise exception 'login_required';
  end if;

  select up.account_role into v_role
  from public.user_profiles up
  where up.user_id = v_user_id;

  if v_role is not null then
    return v_role;
  end if;

  if exists (select 1 from public.sellers s where s.id = v_user_id::text) then
    v_role := 'seller';
  else
    v_role := 'buyer';
  end if;

  insert into public.user_profiles (user_id, account_role, display_name, phone)
  values (
    v_user_id,
    v_role,
    left(nullif(trim(p_display_name), ''), 80),
    left(nullif(trim(p_phone), ''), 30)
  )
  on conflict (user_id) do nothing;

  select up.account_role into v_role
  from public.user_profiles up
  where up.user_id = v_user_id;

  return v_role;
end;
$$;

revoke all on function public.ensure_marketplace_profile(text,text,text,text,text) from public, anon;
grant execute on function public.ensure_marketplace_profile(text,text,text,text,text) to authenticated;
