-- One account for buying and selling. Members opt into seller access from their existing session.
create or replace function public.apply_for_seller(
  p_shop_name text,
  p_display_name text,
  p_province text,
  p_phone text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_role text;
  v_shop_name text := nullif(trim(p_shop_name), '');
  v_display_name text := nullif(trim(p_display_name), '');
  v_province text := nullif(trim(p_province), '');
  v_phone text := nullif(trim(p_phone), '');
  v_slug text;
begin
  if v_user_id is null then
    raise exception 'login_required';
  end if;

  if v_shop_name is null or char_length(v_shop_name) < 2 or char_length(v_shop_name) > 50
     or v_display_name is null or char_length(v_display_name) < 2 or char_length(v_display_name) > 80
     or v_province is null or char_length(v_province) < 2 or char_length(v_province) > 50
     or v_phone is null or char_length(v_phone) < 8 or char_length(v_phone) > 30 then
    raise exception 'invalid_seller_details';
  end if;

  perform public.ensure_marketplace_profile('buyer', v_display_name, null, null, v_phone);

  select up.account_role into v_role
  from public.user_profiles up
  where up.user_id = v_user_id
  for update;

  if v_role = 'admin' then
    return 'admin';
  end if;

  if v_role = 'seller' then
    if not exists (select 1 from public.sellers s where s.id = v_user_id::text) then
      raise exception 'seller_profile_missing';
    end if;
    return 'seller';
  end if;

  if v_role <> 'buyer' then
    raise exception 'invalid_account_role';
  end if;

  v_slug := coalesce(
    nullif(trim(both '-' from lower(regexp_replace(v_shop_name, '[^a-zA-Z0-9]+', '-', 'g'))), ''),
    'shop'
  ) || '-' || substr(v_user_id::text, 1, 6);

  insert into public.sellers (id, display_name, province, joined_year, is_verified, store_slug)
  values (v_user_id::text, v_shop_name, v_province, extract(year from now())::integer, false, v_slug);

  update public.user_profiles
  set account_role = 'seller',
      display_name = v_display_name,
      phone = v_phone,
      updated_at = now()
  where user_id = v_user_id and account_role = 'buyer';

  return 'seller';
end;
$$;

revoke all on function public.apply_for_seller(text,text,text,text) from public, anon;
grant execute on function public.apply_for_seller(text,text,text,text) to authenticated;
