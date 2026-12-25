import Link from "next/link";
import { ProductArt } from "@/components/ProductArt";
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
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-8 md:grid-cols-[1.05fr_0.95fr] md:gap-12 md:py-14">
        <div className="banner relative isolate flex min-h-[390px] flex-col justify-between overflow-hidden p-7 text-ivory md:min-h-[510px] md:p-12">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 top-20 -z-10 h-72 w-72 rounded-full border border-ivory/15 md:h-96 md:w-96" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-8 top-36 -z-10 h-52 w-52 rounded-full border border-ivory/10 md:h-72 md:w-72" />
          <div className="flex items-center justify-between text-[10px] tracking-[0.28em] text-ivory/70">
            <span className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-full border border-ivory/35 font-display text-sm tracking-normal">L.</span> LUXE MARKET</span>
            <span>THAILAND · EST. 2026</span>
          </div>
          <div className="relative max-w-xl py-12">
            <p className="inline-flex items-center gap-2 border border-ivory/25 px-3 py-2 text-[9px] tracking-[0.25em] text-ivory/75"><span className="h-1.5 w-1.5 rounded-full bg-[#c6a875]" /> THE PRE-LOVED EDIT / 001</p>
            <h1 className="mt-6 font-display text-5xl leading-[1.02] tracking-tight md:text-7xl">คุณค่าที่ดี<br /><span className="text-[#d2b98e] italic">ควรได้ไปต่อ</span></h1>
            <p className="mt-6 max-w-md text-sm leading-8 text-ivory/75 md:text-base">ค้นพบชิ้นโปรดที่มีเรื่องราว และส่งต่อแฟชั่นชิ้นพิเศษให้ได้ไปต่ออีกครั้ง</p>
            <div className="mt-8 flex flex-wrap gap-3 text-sm">
              <Link href="/products" className="group inline-flex items-center gap-3 bg-ivory px-6 py-3 text-ink transition hover:bg-[#d2b98e]">เลือกชมสินค้า <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">↗</span></Link>
              <Link href="/sell" className="inline-flex items-center gap-3 border border-ivory/40 px-6 py-3 text-ivory transition hover:border-ivory hover:bg-ivory/10">ส่งต่อไอเท็มของคุณ <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
          <div className="flex items-end justify-between border-t border-ivory/20 pt-4 text-[9px] tracking-[0.2em] text-ivory/55">
            <span>BUY LESS, CHOOSE WELL</span>
            <span className="hidden sm:inline">A NEW LIFE FOR ICONIC PIECES</span>
            {typeof visits.data === "number" && <span>{visits.data.toLocaleString("th-TH")} VISITS</span>}
          </div>
        </div>

        <div className="min-w-0">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-[10px] tracking-[0.24em] text-muted">THE LATEST FIND</p>
            <span className="text-[10px] tracking-[0.18em] text-muted">01 / CURATED</span>
          </div>
          {featured ? (
            <Link href={`/products/${featured.id}`} className="group block">
              <div className="zoom relative aspect-[4/5] bg-offwhite p-8 md:p-12">
                {featured.imageUrl ? <img src={featured.imageUrl} alt={featured.title} className="h-full w-full object-contain transition duration-700 group-hover:scale-[1.03]" /> : <ProductArt category={featured.category} label={featured.title} />}
                <span className="absolute bottom-4 left-4 bg-ivory/90 px-3 py-2 text-[10px] tracking-[0.16em]">JUST LISTED</span>
              </div>
              <div className="mt-4 flex items-start justify-between gap-4">
                <div><p className="font-display text-2xl">{featured.brand}</p><p className="mt-1 text-sm text-muted">{featured.title}</p></div>
                <span className="pt-1 text-sm">{featured.priceThb.toLocaleString("th-TH")} ฿</span>
              </div>
            </Link>
          ) : (
            <div className="flex aspect-[4/5] items-center justify-center bg-offwhite p-12 text-charcoal"><ProductArt category="bags" label="ภาพประกอบสินค้าแฟชั่น" /></div>
          )}
        </div>
      </section>

      <section className="border-y border-line bg-white/35">
        <div className="mx-auto max-w-6xl px-4 py-5">
          <form action="/products" method="get" className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="home-search" className="sr-only">ค้นหาสินค้า แบรนด์ หรือผู้ขาย</label>
            <input id="home-search" type="search" name="q" placeholder="ค้นหาแบรนด์ รุ่น หรือชื่อสินค้า..." className="min-w-0 flex-1 border border-line bg-ivory px-4 py-3 text-sm outline-none focus:border-ink" />
            <button type="submit" className="bg-ink px-8 py-3 text-sm text-ivory transition hover:bg-charcoal">ค้นหา <span aria-hidden="true">↗</span></button>
          </form>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-muted">
            <span className="mr-1 tracking-wide">POPULAR BRANDS</span>
            {brandGroups.slice(0, 1).flatMap((group) => group.brands.slice(0, 4)).map((brand) => <Link key={brand} href={`/products?brand=${encodeURIComponent(brand)}`} className="border border-line px-3 py-1.5 transition hover:border-ink hover:bg-white">{brand}</Link>)}
          </div>
        </div>
      </section>

      <section aria-labelledby="categories" className="mx-auto max-w-6xl px-4 py-14 md:py-20">
        <div className="flex items-end justify-between gap-4">
          <div><p className="text-[10px] tracking-[0.24em] text-muted">DISCOVER YOUR NEXT PIECE</p><h2 id="categories" className="mt-2 font-display text-3xl md:text-4xl">เลือกชมตามหมวดหมู่</h2></div>
          <Link href="/products" className="text-xs underline underline-offset-8">สินค้าทั้งหมด ↗</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-px bg-line sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((category, index) => (
            <Link key={category.slug} href={`/category/${category.slug}`} className="group relative flex min-h-36 flex-col justify-between bg-ivory p-5 transition duration-300 hover:bg-[#e9e3d8] md:min-h-44 md:p-6">
              <div className="flex items-center justify-between"><span className="text-[10px] tracking-[0.2em] text-muted">0{index + 1}</span><span aria-hidden="true" className="text-muted transition-transform group-hover:-translate-y-1 group-hover:translate-x-1">↗</span></div>
              <span><span className="block font-display text-2xl transition-transform group-hover:translate-x-1 md:text-3xl">{category.nameEn}</span><span className="mt-1 block text-xs text-muted">{category.nameTh}</span></span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="new-arrivals" className="border-y border-line bg-white/30">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <div className="flex items-end justify-between gap-4">
            <div><p className="text-[10px] tracking-[0.24em] text-muted">FRESHLY LISTED</p><h2 id="new-arrivals" className="mt-2 font-display text-3xl md:text-4xl">ชิ้นใหม่ที่น่าค้นหา</h2></div>
            <Link href="/products" className="text-xs underline underline-offset-8">ดูทั้งหมด ↗</Link>
          </div>
          {latest.length ? (
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
              {latest.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          ) : (
            <p className="mt-8 border-y border-line py-14 text-center text-sm text-muted">ยังไม่มีสินค้าที่ลงประกาศในขณะนี้ กลับมาเยี่ยมชมอีกครั้งเร็ว ๆ นี้</p>
          )}
        </div>
      </section>

      <section aria-labelledby="brand-directory" className="mx-auto max-w-6xl px-4 py-14 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-[10px] tracking-[0.24em] text-muted">THE BRAND DIRECTORY</p><h2 id="brand-directory" className="mt-2 font-display text-3xl md:text-4xl">สำรวจโลกของแบรนด์</h2><p className="mt-2 text-sm text-muted">จากเมซงระดับตำนาน สู่ดีไซเนอร์ร่วมสมัยและแบรนด์ไทย</p></div>
          <Link href="/brands" className="border border-ink px-5 py-3 text-xs transition hover:bg-offwhite">ทุกแบรนด์ ↗</Link>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {brandGroups.slice(0, 6).map((group) => (
            <div key={group.label} className="border border-line p-5">
              <h3 className="font-display text-xl">{group.label}</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {group.brands.slice(0, 4).map((brand) => <Link key={brand} href={`/products?brand=${encodeURIComponent(brand)}`} className="border border-line px-3 py-2 text-xs transition hover:border-ink hover:bg-white">{brand}</Link>)}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="market-values" className="bg-ink text-ivory">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <p className="text-[10px] tracking-[0.24em] text-ivory/55">A MORE THOUGHTFUL MARKETPLACE</p>
          <h2 id="market-values" className="mt-3 max-w-2xl font-display text-3xl leading-tight md:text-5xl">ซื้อขายอย่างเข้าใจ<br />เริ่มต้นจากข้อมูลที่ชัดเจน</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {[
              ["01", "รายละเอียดสินค้า", "พื้นที่สำหรับแสดงข้อมูลแบรนด์ รุ่น ราคา และสภาพสินค้าอย่างตรงไปตรงมา"],
              ["02", "ตัวตนผู้ขาย", "แสดงข้อมูลผู้ขายตามสถานะที่ระบบตรวจสอบและอนุญาตให้เปิดเผย"],
              ["03", "การติดต่อซื้อขาย", "ใช้ช่องทางและขั้นตอนที่เว็บไซต์เปิดให้บริการจริง โดยไม่กล่าวอ้างการคุ้มครองที่ยังไม่มี"],
            ].map(([number, title, description]) => (
              <div key={number} className="border-t border-ivory/25 pt-5">
                <span className="text-xs tracking-[0.2em] text-ivory/50">{number}</span>
                <h3 className="mt-4 font-display text-2xl">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-ivory/65">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
