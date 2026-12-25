-- Chat image counts are only meaningful to the authenticated participants.
create or replace function public.chat_image_count(cid text)
returns bigint
language sql
stable
security definer
set search_path = ''
as $function$
  select count(*)
  from storage.objects
  where bucket_id = 'chat-images'
    and name like cid || '/%'
    and public.in_conversation(cid)
$function$;

revoke all on function public.chat_image_count(text) from public, anon, service_role;
grant execute on function public.chat_image_count(text) to authenticated;

-- These functions are invoked by table triggers, not by clients as RPCs.
revoke all on function public.limit_pending_products() from public, anon, authenticated, service_role;
revoke all on function public.review_edited_product() from public, anon, authenticated, service_role;
revoke all on function public.on_new_message() from public, anon, authenticated, service_role;
