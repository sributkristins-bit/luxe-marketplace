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
    <section className="mx-auto max-w-6xl px-4 py-12">
      <p className="text-xs tracking-[0.3em] text-muted">{category.nameEn.toUpperCase()}</p>
      <div className="mt-3 flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#faf8f1] p-1.5 text-[#171615]"><CategoryIcon category={category.slug} label={category.nameTh} className="h-full w-full" /></span>
        <h1 className="font-display text-5xl">{category.nameTh}</h1>
      </div>

      <nav aria-label="หมวดหมู่" className="mt-8 flex flex-wrap gap-2 text-sm">
        {categories.map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`} aria-current={c.slug === slug ? "page" : undefined}
            className={`inline-flex items-center gap-2 border px-2 py-2 ${c.slug === slug ? "border-ink bg-ink text-ivory" : "border-line"}`}>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#faf8f1] p-1 text-[#171615]"><CategoryIcon category={c.slug} label={c.nameTh} className="h-full w-full" /></span>
            <span>{c.nameTh}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4 text-sm">
        <nav aria-label="เรียงตาม" className="flex flex-wrap gap-4">
          {Object.entries(sortOptions).map(([value, label]) => (
            <Link key={value} href={`/category/${slug}?sort=${value}`}
              className={filters.sort === value ? "underline underline-offset-8" : "text-muted"}>
              {label}
            </Link>
          ))}
        </nav>
        <Link href={`/products?category=${slug}`} className="underline underline-offset-8">ตัวกรองเพิ่มเติม</Link>
      </div>

      <p className="mt-6 text-sm text-muted">{results.length} รายการ</p>
      {results.length === 0 ? (
        <p className="py-16 text-center">ยังไม่มีสินค้าในหมวดนี้</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
          {results.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </section>
  );
}
