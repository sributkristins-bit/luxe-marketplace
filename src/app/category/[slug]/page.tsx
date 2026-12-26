import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { CategoryIcon } from "@/components/ProductArt";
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
    <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 md:px-12 md:py-14">
      <p className="text-[10px] uppercase tracking-[0.22em] text-[#888]">{category.nameEn.toUpperCase()}</p>
      <div className="mt-3 flex items-center gap-4">
        <CategoryIcon category={category.slug} label={category.nameTh} className="h-10 w-10 text-[#777]" />
        <h1 className="text-4xl font-semibold tracking-[-0.07em] sm:text-6xl">{category.nameTh}</h1>
      </div>

      <nav aria-label="หมวดหมู่" className="mt-8 flex flex-wrap gap-x-5 gap-y-3 border-y border-black/10 py-4">
        {categories.map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`} aria-current={c.slug === slug ? "page" : undefined}
            className={`border-b-2 pb-2 text-[10px] transition ${c.slug === slug ? "border-[#a7c900] font-semibold text-black" : "border-transparent text-[#888] hover:text-black"}`}>
            <CategoryIcon category={c.slug} label="" className="h-7 w-7" />
            <span>{c.nameTh}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-b border-black/10 py-4 text-xs">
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
        <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
          {results.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </section>
  );
}
