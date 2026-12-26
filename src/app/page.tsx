import Link from "next/link";
import { CategoryIcon, ProductArt } from "@/components/ProductArt";
import { ProductCard } from "@/components/ProductCard";
import { getCategories, getLatestProducts } from "@/lib/repository";
import { supabase } from "@/lib/supabase";
import { brandGroups } from "@/lib/brands";

export const revalidate = 60;

export default async function HomePage() {
  const [categories, latest, visits] = await Promise.all([
    getCategories(),
    getLatestProducts(8),
    supabase ? supabase.rpc("get_site_visit_count") : Promise.resolve({ data: null }),
  ]);
  const featured = latest[0];

  return (
    <main className="bg-[#fbfbfa] text-[#171717]">
      <section className="mx-auto grid max-w-[1440px] gap-8 px-4 pb-14 pt-8 sm:px-8 md:grid-cols-2 md:items-center md:gap-12 md:px-12 md:pb-20 md:pt-12">
        <div className="order-2 md:order-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#777]">The new way to re-love</p>
          <h1 className="mt-5 max-w-[650px] text-[clamp(3.7rem,8vw,7.8rem)] font-semibold leading-[.82] tracking-[-0.085em]">GOOD<br/>THINGS<br/><span className="text-[#a7c900]">LIVE ON.</span></h1>
          <p className="mt-7 max-w-sm text-sm leading-7 text-[#666] sm:text-base">ของชิ้นโปรดไม่จำเป็นต้องเป็นของใหม่ ค้นพบไอเท็มที่ใช่ ในราคาที่เป็นไปได้ และส่งต่อเรื่องราวดี ๆ ให้ไปต่อ</p>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <Link href="/products" className="inline-flex min-h-12 items-center gap-6 bg-[#171717] px-6 text-xs font-semibold tracking-[0.12em] text-white transition hover:bg-[#a7c900] hover:text-black">EXPLORE THE EDIT <span>↗</span></Link>
            <Link href="/sell" className="text-xs font-semibold tracking-[0.12em] underline underline-offset-4 transition hover:text-[#7e9800]">SELL YOUR PIECE</Link>
          </div>
          <div className="mt-12 flex items-center gap-6 border-t border-black/10 pt-4 text-[10px] uppercase tracking-[0.16em] text-[#888]">
            <span>Curated pre-loved</span><span>Thailand</span>
            {typeof visits.data === "number" && <span>{visits.data.toLocaleString("th-TH")} visits</span>}
          </div>
        </div>
        <div className="order-1 md:order-2">
          {featured ? (
            <Link href={`/products/${featured.id}`} className="group block">
              <div className="relative aspect-[4/5] overflow-hidden bg-[#f0f0ed]">
                {featured.imageUrl ? <img src={featured.imageUrl} alt={featured.title} className="h-full w-full object-contain p-5 transition duration-700 group-hover:scale-[1.025] sm:p-10"/> : <div className="h-full w-full p-12"><ProductArt category={featured.category} label={featured.title}/></div>}
                <span className="absolute left-4 top-4 bg-white/90 px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.16em]">Featured find</span>
                <span className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-lg transition group-hover:bg-[#d6ff3f]">↗</span>
              </div>
              <div className="mt-3 flex items-start justify-between gap-4 text-xs">
                <div><p className="font-semibold uppercase tracking-[0.14em]">{featured.brand}</p><p className="mt-1 text-[#777]">{featured.title}</p></div>
                <span className="font-semibold">{featured.priceThb.toLocaleString("th-TH")} ฿</span>
              </div>
            </Link>
          ) : <div className="flex aspect-[4/5] items-center justify-center bg-[#f0f0ed] p-12"><ProductArt category="bags" label="แฟชั่น"/></div>}
        </div>
      </section>

      <section className="border-y border-black/10 bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-5 sm:px-8 md:flex-row md:items-center md:justify-between md:px-12">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#888]">Find what feels like you</p>
          <form action="/products" method="get" className="flex w-full max-w-xl border-b border-black/25 focus-within:border-black">
            <label htmlFor="home-search" className="sr-only">ค้นหาสินค้า แบรนด์ หรือผู้ขาย</label>
            <input id="home-search" type="search" name="q" placeholder="Search pieces, brands, people..." className="min-w-0 flex-1 bg-transparent px-1 py-3 text-sm outline-none placeholder:text-[#999]"/>
            <button type="submit" aria-label="ค้นหา" className="px-3 text-lg">↗</button>
          </form>
        </div>
      </section>

      <section aria-labelledby="categories" className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 md:px-12 md:py-20">
        <div className="flex items-end justify-between gap-4"><div><p className="text-[10px] uppercase tracking-[0.24em] text-[#888]">Browse your way</p><h2 id="categories" className="mt-2 text-3xl font-semibold tracking-[-0.06em] sm:text-5xl">Shop by category</h2></div><Link href="/products" className="text-[10px] font-semibold uppercase tracking-[0.14em] underline underline-offset-4">View all ↗</Link></div>
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {categories.map((category) => <Link key={category.slug} href={`/category/${category.slug}`} className="group flex items-center gap-3 border-b border-black/10 pb-4 transition hover:border-[#a7c900]">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#f0f0ed] text-[#555] transition group-hover:bg-[#eaf3c5]"><CategoryIcon category={category.slug} label={category.nameTh} className="h-7 w-7"/></span>
            <span className="min-w-0"><span className="block text-sm font-medium leading-tight">{category.nameTh}</span><span className="mt-1 block text-[9px] uppercase tracking-[0.12em] text-[#999]">{category.nameEn}</span></span>
          </Link>)}
        </div>
      </section>

      <section aria-labelledby="new-arrivals" className="bg-[#f1f1ee]">
        <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 md:px-12 md:py-20">
          <div className="flex items-end justify-between gap-4"><div><p className="text-[10px] uppercase tracking-[0.24em] text-[#888]">Just landed</p><h2 id="new-arrivals" className="mt-2 text-3xl font-semibold tracking-[-0.06em] sm:text-5xl">The latest finds</h2></div><Link href="/products" className="text-[10px] font-semibold uppercase tracking-[0.14em] underline underline-offset-4">Shop all ↗</Link></div>
          {latest.length ? <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">{latest.map((product) => <ProductCard key={product.id} product={product}/>)}</div> : <p className="mt-8 border-y border-black/10 py-14 text-center text-sm text-[#777]">ยังไม่มีสินค้าในขณะนี้</p>}
        </div>
      </section>

      <section aria-labelledby="brand-directory" className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 md:px-12 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-[10px] uppercase tracking-[0.24em] text-[#888]">Labels worth knowing</p><h2 id="brand-directory" className="mt-2 text-3xl font-semibold tracking-[-0.06em] sm:text-5xl">Brand index</h2><p className="mt-2 text-sm text-[#777]">จากเมซงระดับตำนานถึงดีไซเนอร์รุ่นใหม่</p></div><Link href="/brands" className="text-[10px] font-semibold uppercase tracking-[0.14em] underline underline-offset-4">Explore brands ↗</Link></div>
        <div className="mt-8 grid gap-6 border-t border-black/10 pt-6 sm:grid-cols-2 lg:grid-cols-3">{brandGroups.slice(0,6).map((group)=><div key={group.label}><h3 className="text-sm font-semibold">{group.label}</h3><div className="mt-3 flex flex-wrap gap-x-3 gap-y-2">{group.brands.slice(0,5).map((brand)=><Link key={brand} href={`/products?brand=${encodeURIComponent(brand)}`} className="text-xs text-[#777] transition hover:text-black hover:underline">{brand}</Link>)}</div></div>)}</div>
      </section>

      <section className="bg-[#171717] text-white">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-4 py-12 sm:px-8 md:flex-row md:items-end md:justify-between md:px-12 md:py-16">
          <div><p className="text-[10px] uppercase tracking-[0.24em] text-white/50">Good things go around</p><h2 className="mt-3 text-4xl font-semibold leading-[.95] tracking-[-0.06em] sm:text-6xl">LOVE IT.<br/><span className="text-[#d6ff3f]">PASS IT ON.</span></h2></div>
          <div className="max-w-md"><p className="text-sm leading-7 text-white/65">ซื้อชิ้นที่ใช่ ส่งต่อชิ้นที่รัก LUXE MARKET พื้นที่สำหรับแฟชั่นมือสองที่มีเรื่องราวและเจ้าของคนต่อไป</p><Link href="/sell" className="mt-6 inline-flex min-h-11 items-center gap-5 border border-white/40 px-5 text-xs font-semibold uppercase tracking-[0.12em] transition hover:border-[#d6ff3f] hover:text-[#d6ff3f]">Start selling ↗</Link></div>
        </div>
      </section>
    </main>
  );
}
