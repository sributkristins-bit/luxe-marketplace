-- สร้างตาราง กฎความปลอดภัย และข้อมูลตัวอย่าง (รันซ้ำได้)
create table if not exists public.categories (
  slug text primary key,
  name_th text not null,
  name_en text not null,
  sort_order int not null default 0
);

create table if not exists public.sellers (
  id text primary key default gen_random_uuid()::text,
  display_name text not null,
  province text not null,
  joined_year int not null,
  is_verified boolean not null default false
);

create table if not exists public.products (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  brand text not null,
  category_slug text not null references public.categories (slug),
  condition text not null check (condition in ('new', 'excellent', 'very_good', 'good')),
  price_thb integer not null check (price_thb > 0),
  seller_id text not null references public.sellers (id),
  listed_at date not null default current_date,
  image_url text,
  status text not null default 'active' check (status in ('active', 'hidden', 'sold'))
);

-- Row Level Security: บุคคลทั่วไปอ่านได้อย่างเดียว เขียนไม่ได้
alter table public.categories enable row level security;
alter table public.sellers enable row level security;
alter table public.products enable row level security;

revoke all on public.categories, public.sellers, public.products from anon, authenticated;
grant select on public.categories, public.sellers, public.products to anon, authenticated;

drop policy if exists "read categories" on public.categories;
create policy "read categories" on public.categories for select to anon, authenticated using (true);
drop policy if exists "read sellers" on public.sellers;
create policy "read sellers" on public.sellers for select to anon, authenticated using (true);
drop policy if exists "read active products" on public.products;
create policy "read active products" on public.products for select to anon, authenticated using (status = 'active');

insert into public.categories (slug, name_th, name_en, sort_order) values
  ('bags', 'กระเป๋า', 'Bags', 1),
  ('watches', 'นาฬิกา', 'Watches', 2),
  ('jewelry', 'เครื่องประดับ', 'Jewelry', 3),
  ('shoes', 'รองเท้า', 'Shoes', 4),
  ('clothing', 'เสื้อผ้า', 'Clothing', 5)
on conflict (slug) do nothing;

insert into public.sellers (id, display_name, province, joined_year, is_verified) values
  ('s1', 'Atelier Sukhumvit', 'กรุงเทพฯ', 2025, true),
  ('s2', 'Nimman Archive', 'เชียงใหม่', 2026, true),
  ('s3', 'คุณมะลิ', 'ภูเก็ต', 2026, false)
on conflict (id) do nothing;

insert into public.products (id, title, brand, category_slug, condition, price_thb, seller_id, listed_at) values
  ('p1', 'กระเป๋าถือหนังลูกวัว', 'Maison Verel', 'bags', 'excellent', 48500, 's1', '2026-12-20'),
  ('p2', 'นาฬิกาออโตเมติก 36 มม.', 'Orlan & Fils', 'watches', 'very_good', 126000, 's2', '2026-12-18'),
  ('p3', 'สร้อยคอทองคำ 18K', 'Casa Liorne', 'jewelry', 'new', 32900, 's1', '2026-12-15'),
  ('p4', 'รองเท้าส้นสูงหนังแก้ว', 'Atelier Noir', 'shoes', 'good', 9800, 's3', '2026-12-12'),
  ('p5', 'เสื้อโค้ตผ้าวูล', 'Studio Aumont', 'clothing', 'excellent', 18500, 's2', '2026-12-10'),
  ('p6', 'กระเป๋าสะพายสายโซ่', 'Casa Liorne', 'bags', 'very_good', 36000, 's3', '2026-12-08'),
  ('p7', 'กระเป๋าโท้ทผ้าแคนวาส', 'Studio Aumont', 'bags', 'good', 7500, 's2', '2026-12-06'),
  ('p8', 'นาฬิกาข้อมือสายหนัง', 'Orlan & Fils', 'watches', 'excellent', 54000, 's1', '2026-12-04'),
  ('p9', 'แหวนเงินประดับหิน', 'Maison Verel', 'jewelry', 'very_good', 6900, 's3', '2026-12-02'),
  ('p10', 'รองเท้าโลฟเฟอร์หนัง', 'Maison Verel', 'shoes', 'new', 15900, 's1', '2026-11-28'),
  ('p11', 'เบลเซอร์ผ้าลินิน', 'Atelier Noir', 'clothing', 'very_good', 8200, 's2', '2026-11-25'),
  ('p12', 'กระเป๋าคลัตช์ออกงาน', 'Atelier Noir', 'bags', 'new', 21000, 's1', '2026-11-20')
on conflict (id) do nothing;
