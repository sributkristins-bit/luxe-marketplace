insert into public.categories (slug, name_th, name_en, sort_order)
values
  ('bags', 'กระเป๋า', 'Bags', 10),
  ('small-leather-goods', 'กระเป๋าสตางค์และเครื่องหนังชิ้นเล็ก', 'Small Leather Goods', 20),
  ('clothing', 'เสื้อผ้า', 'Clothing', 30),
  ('shoes', 'รองเท้า', 'Shoes', 40),
  ('watches', 'นาฬิกา', 'Watches', 50),
  ('jewelry', 'เครื่องประดับและจิวเวลรี', 'Jewelry', 60),
  ('accessories', 'แอ็กเซสซอรี', 'Accessories', 70),
  ('eyewear', 'แว่นตา', 'Eyewear', 80),
  ('travel', 'กระเป๋าเดินทางและท่องเที่ยว', 'Travel & Luggage', 90),
  ('home-lifestyle', 'ของแต่งบ้านและไลฟ์สไตล์', 'Home & Lifestyle', 100),
  ('collectibles', 'ของสะสมและไอเท็มหายาก', 'Collectibles', 110)
on conflict (slug) do update
set name_th = excluded.name_th,
    name_en = excluded.name_en,
    sort_order = excluded.sort_order;
