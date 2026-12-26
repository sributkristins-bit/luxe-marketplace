// ค้นหา กรอง และเรียงสินค้า (ตอนต่อ Supabase ย้ายเงื่อนไขเหล่านี้ไปเป็น query ได้)
import type { ProductWithSeller } from "@/types";
import { allBrands, brandKey } from "@/lib/brands";

const catalogueBrandNames = new Set(allBrands.map(brandKey));

export const sortOptions = {
  newest: "มาใหม่ล่าสุด",
  price_asc: "ราคา: ต่ำไปสูง",
  price_desc: "ราคา: สูงไปต่ำ",
} as const;

export interface Filters {
  q: string;
  category: string;
  brand: string;
  condition: string;
  min: string;
  max: string;
  sort: string;
}

export type SearchParams = Record<string, string | string[] | undefined>;

export function parseFilters(params: SearchParams): Filters {
  const read = (key: string) => {
    const value = params[key];
    return ((Array.isArray(value) ? value[0] : value) ?? "").trim();
  };
  return {
    q: read("q"),
    category: read("category"),
    brand: allBrands.find((brand) => brandKey(brand) === brandKey(read("brand"))) ?? read("brand"),
    condition: read("condition"),
    min: read("min"),
    max: read("max"),
    sort: read("sort") || "newest",
  };
}

// ช่องว่างหรือค่าที่ไม่ใช่ตัวเลข = ไม่จำกัด
const toPrice = (text: string, fallback: number) => {
  const n = Number(text);
  return text !== "" && Number.isFinite(n) && n >= 0 ? n : fallback;
};

export function filterProducts(items: ProductWithSeller[], f: Filters): ProductWithSeller[] {
  const q = f.q.toLowerCase();
  const min = toPrice(f.min, 0);
  const max = toPrice(f.max, Infinity);

  const result = items.filter(
    (p) =>
      (!q || `${p.title} ${p.brand} ${p.seller.displayName}`.toLowerCase().includes(q)) &&
      (!f.category || p.category === f.category) &&
      (!f.brand ||
        (f.brand === "__other__"
          ? !catalogueBrandNames.has(brandKey(p.brand))
          : p.brand.trim().toLocaleLowerCase() === brandKey(f.brand))) &&
      (!f.condition || p.condition === f.condition) &&
      p.priceThb >= min &&
      p.priceThb <= max,
  );

  return result.sort((a, b) => {
    if (f.sort === "price_asc") return a.priceThb - b.priceThb;
    if (f.sort === "price_desc") return b.priceThb - a.priceThb;
    return b.listedAt.localeCompare(a.listedAt);
  });
}
