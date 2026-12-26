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
    getLatestProducts(12),
    supabase ? supabase.rpc("get_site_visit_count") : Promise.resolve({ data: null }),
  ]);
  const featured = latest[0];

  return (
    <>
      <section className="relative overflow-hidden bg-[#171717] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-24 h-[34rem] w-[34rem] rounded-full border border-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-8 h-[27rem] w-[27rem] rounded-full border border-white/10" />
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.05fr_.95fr] md:gap-10 md:py-16 lg:px-8">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 bg-[#d6ff3f] px-3 py-2 text-[10px] font-bold tracking-[0.18em] text-black"><span className="h-2 w-2 rounded-full bg-black" /> SECOND-HAND. FIRST-CHOICE.</div>
            <p className="mt-8 text-xs font-semibold tracking-[0.3em] text-white/55">YOUR NEXT ICONIC FIND STARTS HERE</p>
            <h1 className="mt-4 max-w-2xl text-[3.6rem] font-black leading-[.88] tracking-[-0.075em] sm:text-7xl lg:text-[6.7rem]">GOOD<br />TASTE.<br /><span className="text-[#d6ff3f]">NEW</span> STORY.</h1>
            <p className="mt-7 max-w-md text-sm leading-7 text-white/65 sm:text-base">ของดีไม่จำเป็นต้องใหม่แกะกล่อง ค้นหาไอเท็มที่ใช่ แล้วทำให้เรื่องราวของมันไปต่อในแบบคุณ</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="group inline-flex items-center gap-5 bg-[#d6ff3f] px-6 py-4 text-sm font-bold text-black transition hover:bg-white">SHOP THE DROP <span className="text-lg transition-transform group-hover:translate-x-1">↗</span></Link>
              <Link href="/sell" className="inline-flex items-center gap-3 border border-white/35 px-6 py-4 text-sm font-semibold text-white transition hover:border-[#d6ff3f] hover:text-[#d6ff3f]">SELL YOUR PIECE ↗</Link>
            </div>
            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-2 border-t border-white/15 pt-5 text-[10px] font-semibold tracking-[0.2em] text-white/45">
              <span>PRE-LOVED, RE-LOVED</span><span>STYLE HAS NO EXPIRY DATE</span>
              {typeof visits.data === "number" && <span>{visits.data.toLocaleString("th-TH")} VISITS</span>}
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -right-2 -top-4 z-10 rotate-6 bg-[#d6ff3f] px-4 py-3 text-xs font-black tracking-widest text-black sm:-right-4 sm:top-2">THE GOOD STUFF ↘</div>
            {featured ? (
              <Link href={`/products/${featured.id}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-[#292929] p-7 sm:p-10 md:aspect-[5/4] lg:max-h-[32rem]">
                  {featured.imageUrl ? <img src={featured.imageUrl} alt={featured.title} className="h-full w-full object-contain transition duration-500 group-hover:scale-105" /> : <ProductArt category={featured.category} label={featured.title} className="text-white" />}
                  <span className="absolute bottom-4 left-4 bg-white px-3 py-2 text-[10px] font-bold tracking-widest text-black">JUST DROPPED / 001</span>
                </div>
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div><p className="text-xs font-bold tracking-[0.2em] text-[#d6ff3f]">{featured.brand}</p><p className="mt-1 text-sm text-white/70">{featured.title}</p></div>
                  <span className="text-sm font-bold">{featured.priceThb.toLocaleString("th-TH")} ฿</span>
                </div>
              </Link>
            ) : (
              <div className="flex aspect-[4/5] items-center justify-center bg-[#292929] p-12 md:aspect-[5/4] lg:max-h-[32rem]"><ProductArt category="bags" label="ภาพประกอบสินค้าแฟชั่น" className="text-white" /></div>
            )}
            <span aria-hidden="true" className="absolute -bottom-8 -left-5 hidden rotate-[-90deg] text-[10px] font-bold tracking-[0.35em] text-white/35 md:block">LUXE MARKET / THAILAND</span>
          </div>
        </div>
      </section>

      <div className="overflow-hidden border-b-4 border-black bg-[#d6ff3f] py-3 text-black">
        <div className="flex min-w-max items-center gap-8 px-4 text-xs font-black tracking-[0.2em] sm:gap-12 sm:text-sm"><span>PRE-LOVED IS THE NEW LUXE ✳</span><span>FIND YOUR FOREVER PIECE ↗</span><span>GOOD STYLE. BETTER STORIES ✳</span><span>PRE-LOVED IS THE NEW LUXE ✳</span></div>
      </div>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <div className="grid gap-5 md:grid-cols-[.8fr_1.2fr] md:items-end">
          <div><p className="text-[10px] font-bold tracking-[0.25em] text-muted">FIND YOUR NEXT OBSESSION</p><h2 className="mt-3 text-4xl font-black leading-[.95] tracking-[-0.06em] sm:text-5xl">THE<br /><span className="text-[#8aa51e]">EDIT.</span></h2></div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <form action="/products" method="get" className="flex min-w-0 flex-1">
              <label htmlFor="home-search" className="sr-only">ค้นหาสินค้า แบรนด์ หรือผู้ขาย</label>
              <input id="home-search" type="search" name="q" placeholder="Search your next find..." className="min-w-0 flex-1 border-2 border-black bg-white px-4 py-4 text-sm outline-none placeholder:text-muted focus:border-[#8aa51e]" />
              <button type="submit" className="bg-black px-5 py-4 text-sm font-bold text-white transition hover:bg-[#d6ff3f] hover:text-black">SEARCH ↗</button>
            </form>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px]"><span className="mr-1 font-bold tracking-widest text-muted">TRENDING:</span>{brandGroups.slice(0, 1).flatMap((group) => group.brands.slice(0, 4)).map((brand) => <Link key={brand} href={`/products?brand=${encodeURIComponent(brand)}`} className="border border-black/20 px-3 py-2 font-semibold transition hover:border-black hover:bg-[#d6ff3f]">{brand}</Link>)}</div>
      </section>

      <section aria-labelledby="new-arrivals" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
        <div className="flex items-end justify-between gap-4"><div><p className="text-[10px] font-bold tracking-[0.25em] text-muted">FRESH FINDS ONLY</p><h2 id="new-arrivals" className="mt-3 text-3xl font-black tracking-[-0.06em] sm:text-5xl">JUST DROPPED<span className="text-[#8aa51e]">.</span></h2></div><Link href="/products" className="text-xs font-bold underline decoration-2 underline-offset-4">VIEW ALL ↗</Link></div>
        {latest.length ? <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">{latest.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <p className="mt-8 border-y border-line py-14 text-center text-sm text-muted">ยังไม่มีสินค้าที่ลงประกาศในขณะนี้ กลับมาเยี่ยมชมอีกครั้งเร็ว ๆ นี้</p>}
      </section>

      <section aria-labelledby="categories" className="bg-[#f0efe9]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <div className="flex items-end justify-between gap-4"><div><p className="text-[10px] font-bold tracking-[0.25em] text-muted">PICK YOUR PLAYGROUND</p><h2 id="categories" className="mt-3 text-3xl font-black tracking-[-0.06em] sm:text-5xl">SHOP BY CATEGORY<span className="text-[#8aa51e]">.</span></h2></div><Link href="/products" className="text-xs font-bold underline decoration-2 underline-offset-4">ALL ITEMS ↗</Link></div>
          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
            {categories.map((category, index) => (
              <Link key={category.slug} href={`/category/${category.slug}`} className={`group flex min-h-28 flex-col justify-between p-2.5 transition duration-300 hover:-translate-y-1 sm:min-h-32 sm:p-3 ${index % 3 === 1 ? "bg-[#d6ff3f] text-black" : "bg-[#202020] text-white hover:bg-black"}`}>
                <div className="flex items-center justify-between"><span className="text-[9px] font-bold tracking-widest opacity-55">{String(index + 1).padStart(2, "0")} / CATEGORY</span><span className="text-xl transition-transform group-hover:translate-x-1 group-hover:-translate-y-1">↗</span></div>
                <div className={`flex h-11 w-11 items-center justify-center sm:h-12 sm:w-12 ${index % 3 === 1 ? "text-black" : "text-white"}`}><CategoryIcon category={category.slug} label={category.nameTh} className="h-full w-full" /></div>
                <div><span className="block text-lg font-black leading-none tracking-[-0.06em] sm:text-xl">{category.nameEn}</span><span className="mt-1.5 block text-[11px] opacity-65">{category.nameTh}</span></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="brand-directory" className="border-y-2 border-black bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-16 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-[10px] font-bold tracking-[0.25em] text-muted">KNOW THE LABELS</p><h2 id="brand-directory" className="mt-3 text-3xl font-black tracking-[-0.06em] sm:text-5xl">BRAND INDEX<span className="text-[#8aa51e]">.</span></h2><p className="mt-2 text-sm text-muted">เมซงระดับตำนาน ดีไซเนอร์ร่วมสมัย และแบรนด์ที่คุณหลงรัก</p></div><Link href="/brands" className="bg-black px-5 py-3 text-xs font-bold text-white transition hover:bg-[#d6ff3f] hover:text-black">EXPLORE ALL ↗</Link></div>
          <div className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{brandGroups.slice(0, 6).map((group) => <div key={group.label} className="border border-black/15 p-5 transition hover:border-black hover:bg-[#f0efe9]"><h3 className="text-xl font-black tracking-tight">{group.label}</h3><div className="mt-4 flex flex-wrap gap-2">{group.brands.slice(0, 4).map((brand) => <Link key={brand} href={`/products?brand=${encodeURIComponent(brand)}`} className="border border-black/15 px-3 py-2 text-xs transition hover:border-black hover:bg-[#d6ff3f]">{brand}</Link>)}</div></div>)}</div>
        </div>
      </section>

      <section aria-labelledby="market-values" className="bg-[#d6ff3f] text-black">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <p className="text-[10px] font-black tracking-[0.25em]">THE MARKET, YOUR RULES</p>
          <h2 id="market-values" className="mt-4 max-w-3xl text-4xl font-black leading-[.95] tracking-[-0.07em] sm:text-6xl">GOOD FINDS.<br />CLEAR DETAILS.<br />BETTER CHOICES.</h2>
          <p className="mt-5 max-w-2xl text-sm leading-7">พื้นที่ซื้อขายแฟชั่นมือสองที่ออกแบบให้ทั้งผู้ซื้อและผู้ขายเข้าใจข้อมูลสินค้า ติดต่อกันได้สะดวก และตัดสินใจบนรายละเอียดที่ชัดเจน</p>
          <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-12">
            <div>
              <div className="flex items-end justify-between gap-3 border-b-2 border-black pb-4"><div><p className="text-[10px] font-black tracking-[0.22em]">FOR THE BUYER</p><h3 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">FIND YOUR NEXT PIECE.</h3></div><Link href="/products" className="shrink-0 text-xs font-black underline underline-offset-4">SHOP NOW ↗</Link></div>
              <div className="mt-2 grid gap-0">
                {[["01","DISCOVER","เลือกชมสินค้าจากหมวดหมู่ แบรนด์ หรือค้นหาด้วยคำที่ต้องการ"],["02","CHECK THE DETAILS","อ่านราคา สภาพสินค้า รายละเอียด และตรวจดูภาพตำหนิที่ผู้ขายลงไว้"],["03","KNOW THE SELLER","อ่านข้อมูลหน้าร้านและข้อมูลผู้ขายที่ระบบเปิดเผย เพื่อประกอบการตัดสินใจ"],["04","ASK & CONNECT","สอบถามข้อมูลเพิ่มเติมผ่านแชท และติดตามรายการที่สนใจหรือคำสั่งซื้อในบัญชีของคุณ"]].map(([number,title,description])=><div key={number} className="border-b border-black/70 py-4"><span className="text-xs font-bold">{number} /</span><h4 className="mt-2 text-lg font-black">{title}</h4><p className="mt-1 text-sm leading-7">{description}</p></div>)}
              </div>
            </div>
            <div>
              <div className="flex items-end justify-between gap-3 border-b-2 border-black pb-4"><div><p className="text-[10px] font-black tracking-[0.22em]">FOR THE SELLER</p><h3 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">GIVE IT A NEW STORY.</h3></div><Link href="/register/seller" className="shrink-0 text-xs font-black underline underline-offset-4">START SELLING ↗</Link></div>
              <div className="mt-2 grid gap-0">
                {[["01","CREATE YOUR STORE","สมัครบัญชีผู้ขาย พร้อมกรอกข้อมูลร้านค้าและข้อมูลติดต่อที่จำเป็น"],["02","LIST YOUR ITEM","เพิ่มแบรนด์ รุ่น ราคา สภาพสินค้า และภาพถ่ายจริง รวมถึงภาพตำหนิ"],["03","MANAGE YOUR LISTINGS","ติดตามสถานะและแก้ไขรายละเอียดประกาศสินค้าผ่านหน้าจัดการร้าน"],["04","CONNECT WITH BUYERS","ตอบคำถามผ่านแชท และติดตามรายการซื้อขายจากบัญชีผู้ขาย"]].map(([number,title,description])=><div key={number} className="border-b border-black/70 py-4"><span className="text-xs font-bold">{number} /</span><h4 className="mt-2 text-lg font-black">{title}</h4><p className="mt-1 text-sm leading-7">{description}</p></div>)}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
