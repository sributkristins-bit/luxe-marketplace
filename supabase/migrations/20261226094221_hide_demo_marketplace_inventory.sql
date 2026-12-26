-- Keep seeded demo inventory out of the public marketplace.
-- The rows remain available for internal preview/reference and can be restored manually.
update public.products
set status = 'hidden'
where seller_id = 'demo-luxe-market-2026'
  and status = 'active';
