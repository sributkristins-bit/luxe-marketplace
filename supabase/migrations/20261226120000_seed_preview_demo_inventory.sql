-- Populate Preview with clearly labelled sample inventory for visual testing.
-- All records belong to the existing demo store and are not real seller listings.
update public.products
set status = 'active',
    condition_notes = 'ตัวอย่างสินค้าเพื่อทดลองหน้าตาและการทำงานของเว็บไซต์เท่านั้น ไม่ใช่ประกาศขายจริง'
where seller_id = 'demo-luxe-market-2026';

insert into public.products
  (title, brand, category_slug, condition, price_thb, seller_id, listed_at, image_url, status, condition_notes)
select v.title, v.brand, v.category_slug, v.condition, v.price_thb,
       'demo-luxe-market-2026', current_date - v.days_ago,
       v.image_url, 'active',
       'ตัวอย่างสินค้าเพื่อทดลองหน้าตาและการทำงานของเว็บไซต์เท่านั้น ไม่ใช่ประกาศขายจริง'
from (values
  ('Mini Top Handle Bag — Tan','POLÈNE','bags','excellent',8900,1,'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1200&q=85'),
  ('Jodie Mini Hobo Bag','BOTTEGA VENETA','bags','very_good',42500,2,'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=85'),
  ('Saddle Bag — Oblique Canvas','DIOR','bags','good',52000,3,'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=85'),
  ('Le Pliage Energy Shoulder Bag','LONGCHAMP','bags','excellent',3900,4,'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=1200&q=85'),
  ('Classic Leather Tote','GOYARD','bags','very_good',38500,5,'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1200&q=85'),
  ('Envelope Card Holder','SAINT LAURENT','small-leather-goods','excellent',7900,6,'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1200&q=85'),
  ('GG Marmont Small Wallet','GUCCI','small-leather-goods','very_good',9800,7,'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1200&q=85'),
  ('Bifold Wallet — Epi Leather','LOUIS VUITTON','small-leather-goods','good',8500,8,'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1200&q=85'),
  ('Cashmere Crewneck Sweater','THE ROW','clothing','excellent',24500,9,'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1200&q=85'),
  ('Oversized Blazer — Charcoal','ACNE STUDIOS','clothing','very_good',12800,10,'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=85'),
  ('Silk Shirt — Ivory','MAX MARA','clothing','excellent',8900,11,'https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=1200&q=85'),
  ('Vintage Denim Jacket','LEVI''S VINTAGE CLOTHING','clothing','good',4200,12,'https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=1200&q=85'),
  ('Tabi Leather Flats','MAISON MARGIELA','shoes','very_good',16500,13,'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1200&q=85'),
  ('Horsebit Leather Loafers','GUCCI','shoes','good',14200,14,'https://images.unsplash.com/photo-1531310197839-ccf54634509e?auto=format&fit=crop&w=1200&q=85'),
  ('Leather Ballet Flats','MIU MIU','shoes','excellent',18900,15,'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1200&q=85'),
  ('Triple S Sneakers','BALENCIAGA','shoes','very_good',17500,16,'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85'),
  ('Tank Française Small','CARTIER','watches','excellent',118000,17,'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1200&q=85'),
  ('Constellation Quartz 28mm','OMEGA','watches','very_good',48500,18,'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1200&q=85'),
  ('Datejust Oyster Perpetual 31','ROLEX','watches','good',198000,19,'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1200&q=85'),
  ('Love Bracelet — Yellow Gold','CARTIER','jewelry','very_good',168000,20,'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1200&q=85'),
  ('HardWear Link Earrings','TIFFANY & CO.','jewelry','excellent',26500,21,'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1200&q=85'),
  ('Vintage Pendant Necklace','CHANEL','jewelry','good',22500,22,'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1200&q=85'),
  ('Silk Twilly Scarf','HERMÈS','accessories','excellent',6900,23,'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=1200&q=85'),
  ('Wool Cashmere Scarf','BURBERRY','accessories','very_good',5200,24,'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=1200&q=85'),
  ('Butterfly Sunglasses','MIU MIU','eyewear','excellent',8900,25,'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1200&q=85'),
  ('Cat-Eye Acetate Sunglasses','PRADA','eyewear','very_good',7600,26,'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1200&q=85'),
  ('Classic Cabin Trolley','RIMOWA','travel','good',28500,27,'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=85'),
  ('Scented Candle & Ceramic Vessel','DIPTYQUE','home-lifestyle','excellent',3200,28,'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1200&q=85')
) as v(title, brand, category_slug, condition, price_thb, days_ago, image_url)
where not exists (
  select 1 from public.products p
  where p.seller_id = 'demo-luxe-market-2026'
    and p.title = v.title and p.brand = v.brand
);
