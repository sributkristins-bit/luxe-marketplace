import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { filterProducts, parseFilters, sortOptions, type SearchParams } from "@/lib/filter";
import { getAllProducts, getCategories } from "@/lib/repository";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParams>;
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const [all, categories] = await Promise.all([getAllProducts(), getCategories()]);
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const filters = parseFilters(await searchParams);
  const results = filterProducts(all, { ...filters, category: slug });

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 pt-7 sm:pt-10">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.24em] text-muted">{category.nameEn.toUpperCase()}</p>
          <h1 className="mt-1 font-display text-3xl leading-tight sm:text-4xl">{category.nameTh}</h1>
        </div>
        <p className="pb-1 text-xs text-muted">{results.length} รายการ</p>
      </div>

      <div className="mt-7 border-y border-line py-3">
        <div className="mb-2 flex items-center justify-between gap-3">
          <p className="text-[10px] font-semibold tracking-[0.16em] text-muted">เลือกหมวดสินค้า</p>
          <Link href="/products" className="shrink-0 text-[11px] font-medium text-ink underline underline-offset-4">ดูสินค้าทั้งหมด ↗</Link>
        </div>
        <nav aria-label="หมวดหมู่สินค้า" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div className="flex w-max min-w-full items-center gap-x-5 sm:gap-x-7">
            {categories.map((c) => (
              <Link key={c.slug} href={`/category/${c.slug}`} aria-current={c.slug === slug ? "page" : undefined}
                className={`relative whitespace-nowrap py-2 text-xs transition-colors sm:text-sm ${c.slug === slug ? "font-semibold text-ink" : "text-muted hover:text-ink"}`}>
                {c.nameTh}
                {c.slug === slug && <span className="absolute inset-x-0 -bottom-[13px] h-[2px] bg-lime" />}
              </Link>
            ))}
          </div>
        </nav>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <nav aria-label="เรียงตาม" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm">
          {Object.entries(sortOptions).map(([value, label]) => (
            <Link key={value} href={`/category/${slug}?sort=${value}`}
              aria-current={filters.sort === value ? "true" : undefined}
              className={filters.sort === value ? "font-semibold text-ink underline underline-offset-8" : "text-muted hover:text-ink"}>
              {label}
            </Link>
          ))}
        </nav>
        <Link href={`/products?category=${slug}`} className="text-xs font-medium text-ink underline underline-offset-4 sm:text-sm">ตัวกรองและค้นหาเพิ่มเติม ↗</Link>
      </div>

      {results.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted">ยังไม่มีสินค้าในหมวดนี้ ลองเลือกหมวดอื่นหรือดูสินค้าทั้งหมด</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-y-10 lg:grid-cols-4">
          {results.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </section>
  );
}
