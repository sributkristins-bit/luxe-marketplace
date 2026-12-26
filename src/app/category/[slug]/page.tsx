import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryIcon } from "@/components/ProductArt";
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
    <section className="mx-auto max-w-6xl px-4 py-10 sm:py-12">
      <p className="text-[10px] font-semibold tracking-[0.28em] text-muted">{category.nameEn.toUpperCase()}</p>
      <div className="mt-3 flex items-center gap-3 sm:gap-4">
        <span className="flex h-9 w-9 items-center justify-center text-ink sm:h-11 sm:w-11"><CategoryIcon category={category.slug} label={category.nameTh} className="h-full w-full" /></span>
        <h1 className="font-display text-4xl sm:text-5xl">{category.nameTh}</h1>
      </div>

      <nav aria-label="หมวดหมู่สินค้า" className="mt-7 -mx-4 overflow-x-auto border-y border-line px-4 sm:mx-0 sm:px-0">
        <div className="flex min-w-max items-center gap-0 py-3">
          {categories.map((c, index) => (
            <Link key={c.slug} href={`/category/${c.slug}`} aria-current={c.slug === slug ? "page" : undefined}
              className={`relative whitespace-nowrap px-4 py-2 text-xs transition-colors sm:px-5 sm:text-sm ${c.slug === slug ? "font-semibold text-ink" : "text-muted hover:text-ink"}`}>
              {c.nameTh}
              {c.slug === slug && <span className="absolute inset-x-4 bottom-0 h-[2px] bg-lime sm:inset-x-5" />}
              {index < categories.length - 1 && <span aria-hidden="true" className="absolute right-0 top-1/2 h-3 w-px -translate-y-1/2 bg-line" />}
            </Link>
          ))}
        </div>
      </nav>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4 text-xs sm:text-sm">
        <nav aria-label="เรียงตาม" className="flex flex-wrap items-center gap-4 sm:gap-6">
          {Object.entries(sortOptions).map(([value, label]) => (
            <Link key={value} href={`/category/${slug}?sort=${value}`}
              className={filters.sort === value ? "font-semibold text-ink underline underline-offset-8" : "text-muted hover:text-ink"}>
              {label}
            </Link>
          ))}
        </nav>
        <Link href={`/products?category=${slug}`} className="font-medium text-ink underline underline-offset-4">ตัวกรองเพิ่มเติม ↗</Link>
      </div>

      <p className="mt-6 text-xs text-muted">{results.length} รายการ</p>
      {results.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted">ยังไม่มีสินค้าในหมวดนี้</p>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-y-10 lg:grid-cols-4">
          {results.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </section>
  );
}
