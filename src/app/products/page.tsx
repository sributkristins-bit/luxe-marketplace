import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { filterProducts, parseFilters, sortOptions, type SearchParams } from "@/lib/filter";
import { conditionLabel } from "@/lib/format";
import { allBrands, brandGroups } from "@/lib/brands";
import { getAllProducts, getCategories } from "@/lib/repository";

const field = "mt-1 w-full min-w-0 border border-line bg-ivory px-3 py-3 text-base text-ink";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const filters = parseFilters(await searchParams);
  const [all, categories] = await Promise.all([getAllProducts(), getCategories()]);
  const results = filterProducts(all, filters);
  const inventoryBrands = Array.from(new Set(all.map((product) => product.brand).filter(Boolean))).sort();
  const customBrands = inventoryBrands.filter((brand) => !allBrands.includes(brand));

  return (
    <section className="mx-auto w-full max-w-6xl px-3 py-8 sm:px-6 sm:py-12">
      <h1 className="font-display text-3xl sm:text-4xl">สินค้าทั้งหมด</h1>

      {/* ฟอร์มแบบ GET: ตัวกรองอยู่ใน URL จึงแชร์ลิงก์ได้ */}
      <form key={JSON.stringify(filters)} action="/products" className="mt-6 grid grid-cols-1 gap-3 border-y border-line py-5 text-xs text-muted sm:grid-cols-2 sm:gap-4 sm:py-6 md:grid-cols-4">
        <label className="col-span-2">
          ค้นหา
          <input type="search" name="q" defaultValue={filters.q} placeholder="ชื่อสินค้า แบรนด์ หรือผู้ขาย" className={field} />
        </label>
        <label>
          หมวดหมู่
          <select name="category" defaultValue={filters.category} className={field}>
            <option value="">ทั้งหมด</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.nameTh}</option>)}
          </select>
        </label>
        <label>
          แบรนด์
          <select name="brand" defaultValue={filters.brand} className={field}>
            <option value="">ทุกแบรนด์</option>
            <option value="__other__">แบรนด์อื่น ๆ (นอกแค็ตตาล็อก)</option>
            {brandGroups.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.brands.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
              </optgroup>
            ))}
            {(customBrands.length > 0 || (filters.brand && !allBrands.includes(filters.brand))) && (
              <optgroup label="แบรนด์อื่น ๆ ที่มีสินค้าในระบบ">
                {customBrands.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
                {filters.brand && !allBrands.includes(filters.brand) && !customBrands.includes(filters.brand) && (
                  <option value={filters.brand}>{filters.brand}</option>
                )}
              </optgroup>
            )}
          </select>
        </label>
        <label>
          สภาพ
          <select name="condition" defaultValue={filters.condition} className={field}>
            <option value="">ทั้งหมด</option>
            {Object.entries(conditionLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label>
          ราคาต่ำสุด (บาท)
          <input type="number" name="min" min="0" defaultValue={filters.min} className={field} />
        </label>
        <label>
          ราคาสูงสุด (บาท)
          <input type="number" name="max" min="0" defaultValue={filters.max} className={field} />
        </label>
        <label>
          เรียงตาม
          <select name="sort" defaultValue={filters.sort} className={field}>
            {Object.entries(sortOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <div className="col-span-2 flex items-center gap-6 text-sm md:col-span-4">
          <button type="submit" className="cursor-pointer bg-ink px-8 py-3 text-ivory hover:bg-charcoal">ค้นหา / กรอง</button>
          <Link href="/products" className="text-ink underline underline-offset-8">ล้างตัวกรอง</Link>
        </div>
      </form>

      <p role="status" className="mt-6 text-sm text-muted">พบ {results.length} รายการ</p>

      {results.length === 0 ? (
        <p className="py-16 text-center">ไม่พบสินค้าตามเงื่อนไข ลองล้างตัวกรอง หรือตรวจว่าราคาต่ำสุดไม่เกินราคาสูงสุด</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
          {results.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </section>
  );
}
