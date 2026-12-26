create or replace function public.record_product_click(p_product_id text, p_visitor_id uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if auth.uid() is null or auth.uid() <> p_visitor_id then
    raise exception 'authenticated_visitor_required';
  end if;
  if not exists (
    select 1 from public.products p where p.id = p_product_id and p.status = 'active'
  ) then
    raise exception 'product_unavailable';
  end if;
  insert into public.product_click_sessions (product_id, visitor_id)
  values (p_product_id, p_visitor_id)
  on conflict (product_id, visitor_id, clicked_on) do nothing;
end;
$function$;

create or replace function public.record_product_view(p_product_id text, p_visitor_id uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if auth.uid() is null or auth.uid() <> p_visitor_id then
    raise exception 'authenticated_visitor_required';
  end if;
  if not exists (
    select 1 from public.products p where p.id = p_product_id and p.status = 'active'
  ) then
    raise exception 'product_unavailable';
  end if;
  insert into public.product_view_sessions (product_id, visitor_id)
  values (p_product_id, p_visitor_id)
  on conflict (product_id, visitor_id, viewed_on) do nothing;
end;
$function$;

create or replace function public.record_site_visit(p_visitor_id uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if auth.uid() is null or auth.uid() <> p_visitor_id then
    raise exception 'authenticated_visitor_required';
  end if;
  insert into public.site_visit_sessions (visitor_id)
  values (p_visitor_id)
  on conflict (visitor_id, visited_on) do nothing;
end;
$function$;

revoke all on function public.record_product_click(text, uuid) from public, anon;
revoke all on function public.record_product_view(text, uuid) from public, anon;
revoke all on function public.record_site_visit(uuid) from public, anon;
grant execute on function public.record_product_click(text, uuid) to authenticated;
grant execute on function public.record_product_view(text, uuid) to authenticated;
grant execute on function public.record_site_visit(uuid) to authenticated;
