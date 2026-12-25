-- Trigger functions are invoked by PostgreSQL triggers only, not by the Data API.
revoke all on function public.notify_new_message() from public, anon, authenticated;
revoke all on function public.notify_transaction_update() from public, anon, authenticated;
revoke all on function public.notify_seller_review() from public, anon, authenticated;
revoke all on function public.notify_matching_saved_searches() from public, anon, authenticated;
