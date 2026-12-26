// หน้าเว็บดึงข้อมูลผ่านไฟล์นี้เท่านั้น
// มีค่าใน .env.local = อ่านจาก Supabase, ไม่มี = ใช้ Mock
import { categories, products, sellers } from "@/data/mock";
import { supabase } from "@/lib/supabase";
import type { Availability, Category, CategorySlug, Condition, ProductWithSeller, Seller } from "@/types";

export const dataSource = supabase ? "supabase" : "mock";

interface SellerRow {
  id: string;
  display_name: string;
  province: string;
  joined_year: number;
  is_verified: boolean;
  store_slug?: string | null;
}

interface ProductRow {
  id: string;
  title: string;
  brand: string;
  category_slug: CategorySlug;
  condition: Condition;
  price_thb: number;
  seller_id: string;
  listed_at: string;
  image_url: string | null;
  image_path: string | null;
  availability?: Availability;
  condition_notes?: string | null;
  additional_image_paths?: string[] | null;
  seller: SellerRow;
}

const sellerColumns = "id, display_name, province, joined_year, is_verified, store_slug";

const toSeller = (row: SellerRow): Seller => ({
  id: row.id,
  displayName: row.display_name,
  province: row.province,
  joinedYear: row.joined_year,
  isVerified: row.is_verified,
  storeSlug: row.store_slug ?? null,
});

const toProduct = (row: ProductRow): ProductWithSeller => ({
  id: row.id,
  title: row.title,
  brand: row.brand,
  category: row.category_slug,
  condition: row.condition,
  priceThb: row.price_thb,
  sellerId: row.seller_id,
  availability: row.availability ?? "available",
  conditionNotes: row.condition_notes ?? "",
  additionalImageUrls: (row.additional_image_paths ?? []).map((path) => path.startsWith("http://") || path.startsWith("https://") ? path : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/product-images/${path}`),
  listedAt: row.listed_at,
  imageUrl:
    row.image_url ??
    (row.image_path
      ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/product-images/${row.image_path}`
      : null),
  seller: toSeller(row.seller),
});

const fail = (message: string): never => {
  throw new Error(`อ่านข้อมูลจาก Supabase ไม่สำเร็จ: ${message}`);
};

export async function getCategories(): Promise<Category[]> {
  if (!supabase) return categories;
  const { data, error } = await supabase.from("categories").select("*").order("sort_order");
  if (error) return fail(error.message);
  // Keep category navigation available on a fresh or not-yet-seeded staging database.
  const databaseCategories = data ?? [];
  if (databaseCategories.length === 0) return categories;
  return databaseCategories.map((row: { slug: CategorySlug; name_th: string; name_en: string }) => ({
    slug: row.slug,
    nameTh: row.name_th,
    nameEn: row.name_en,
  }));
}

export async function getAllProducts(): Promise<ProductWithSeller[]> {
  if (!supabase) {
    return [...products]
      .sort((a, b) => b.listedAt.localeCompare(a.listedAt))
      .map((product) => {
        const seller = sellers.find((s) => s.id === product.sellerId);
        if (!seller) throw new Error(`ไม่พบผู้ขายของสินค้า ${product.id}`);
        return { ...product, seller };
      });
  }
  const { data, error } = await supabase
    .from("products")
    .select(`*, seller:sellers(${sellerColumns})`)
    .eq("status", "active")
    .order("listed_at", { ascending: false });
  if (error) return fail(error.message);
  return (data as unknown as ProductRow[]).map(toProduct);
}

export async function getLatestProducts(limit = 4): Promise<ProductWithSeller[]> {
  return (await getAllProducts()).slice(0, limit);
}

export async function getProduct(id: string): Promise<ProductWithSeller | null> {
  return (await getAllProducts()).find((p) => p.id === id) ?? null;
}

export async function getSeller(id: string): Promise<Seller | null> {
  if (!supabase) return sellers.find((s) => s.id === id) ?? null;
  const { data, error } = await supabase.from("sellers").select(sellerColumns).eq("id", id).maybeSingle();
  if (error) return fail(error.message);
  return data ? toSeller(data as SellerRow) : null;
}
