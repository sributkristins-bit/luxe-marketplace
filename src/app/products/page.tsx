import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { CategoryIcon } from "@/components/ProductArt";
import { filterProducts, parseFilters, sortOptions, type SearchParams } from "@/lib/filter";
import { conditionLabel } from "@/lib/format";
import { allBrands, brandGroups } from "@/lib/brands";
import { getAllProducts, getCategories } from "@/lib/repository";
import { saveSearch } from "@/app/saved-searches/actions";

const field = "mt-1 w-full min-w-0 border border-black/15 bg-white px-3 py-3 text-base text-[#171717] outline-none transition focus:border-black";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const filters = parseFilters(params);
  const message = Array.isArray(params.message) ? params.message[0] : params.message;
  const [all, categories] = await Promise.all([getAllProducts(), getCategories()]);
  const results = filterProducts(all, filters);
  const inventoryBrands = Array.from(new Set(all.map((product) => product.brand).filter(Boolean))).sort();
  const customBrands = inventoryBrands.filter((brand) => !allBrands.includes(brand));

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-9 sm:px-8 md:px-12 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-[10px] uppercase tracking-[0.22em] text-[#888]">Explore the collection</p><h1 className="mt-2 text-4xl font-semibold tracking-[-0.07em] sm:text-6xl">Shop all</h1></div><p className="text-xs text-[#888]">{results.length} pieces</p></div>

      <nav aria-label="เลือกหมวดหมู่สินค้า" className="mt-8 flex flex-wrap gap-x-5 gap-y-3 border-y border-black/10 py-4">
        <Link
          href="/products"
          aria-current={!filters.category ? "page" : undefined}
          className={`border-b-2 pb-2 text-[10px] font-semibold tracking-wide transition ${!filters.category ? "border-[#a7c900] text-black" : "border-transparent text-[#888] hover:text-black"}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></svg>
          ทั้งหมด
        </Link>
        {categories.map((category) => (
          <Link
            key={category.slug}
            href={`/products?category=${encodeURIComponent(category.slug)}`}
            aria-current={filters.category === category.slug ? "page" : undefined}
            className={`border-b-2 pb-2 text-[10px] font-medium transition ${filters.category === category.slug ? "border-[#a7c900] text-black" : "border-transparent text-[#888] hover:text-black"}`}
          >
            <CategoryIcon category={category.slug} label="" className="h-7 w-7" />
            <span className="text-center leading-tight">{category.nameTh}</span>
          </Link>
        ))}
      </nav>

      {/* ฟอร์มแบบ GET: ตัวกรองอยู่ใน URL จึงแชร์ลิงก์ได้ */}
      <form key={JSON.stringify(filters)} action="/products" className="mt-7 grid grid-cols-1 gap-3 border-y border-black/10 bg-white/60 py-5 text-xs text-[#777] sm:grid-cols-2 sm:gap-4 sm:px-4 sm:py-6 md:grid-cols-4">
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

      {message === "search_invalid" && <p role="status" className="mt-4 border border-line p-3 text-sm">ช่วงราคาหรือเงื่อนไขการค้นหาไม่ถูกต้อง</p>}
      {message === "search_failed" && <p role="status" className="mt-4 border border-line p-3 text-sm">บันทึกการค้นหาไม่สำเร็จ กรุณาลองใหม่</p>}
      {message === "search_other_brand" && <p role="status" className="mt-4 border border-line p-3 text-sm">บันทึกตัวกรอง “แบรนด์อื่น ๆ” ไม่ได้ กรุณาเลือกแบรนด์ที่ต้องการโดยตรง</p>}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted">พบ {results.length} รายการ</p>
        <Link href="/saved-searches" className="text-xs underline underline-offset-4">การค้นหาที่บันทึกไว้ ↗</Link>
      </div>
      <form action={saveSearch} className="mt-4 flex flex-wrap items-center gap-2 border-y border-black/10 bg-transparent py-3">
        <input type="hidden" name="q" value={filters.q} />
        <input type="hidden" name="category" value={filters.category} />
        <input type="hidden" name="brand" value={filters.brand} />
        <input type="hidden" name="condition" value={filters.condition} />
        <input type="hidden" name="min" value={filters.min} />
        <input type="hidden" name="max" value={filters.max} />
        <p className="mr-auto text-xs text-muted">เก็บตัวกรองนี้ไว้ และรับแจ้งเตือนเมื่อมีสินค้าใหม่ตรงกัน</p>
        <button type="submit" className="min-h-10 bg-ink px-4 py-2 text-xs text-ivory">บันทึกการค้นหา ♡</button>
      </form>

      {results.length === 0 ? (
        <p className="py-16 text-center">ไม่พบสินค้าตามเงื่อนไข ลองล้างตัวกรอง หรือตรวจว่าราคาต่ำสุดไม่เกินราคาสูงสุด</p>
      ) : (
        <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
          {results.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </section>
  );
}
