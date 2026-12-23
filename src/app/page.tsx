import Link from "next/link";
import { ProductArt } from "@/components/ProductArt";
import { ProductCard } from "@/components/ProductCard";
import { getCategories, getLatestProducts } from "@/lib/repository";

// ดึงข้อมูลใหม่อย่างมากทุก 60 วินาที
export const revalidate = 60;

export default async function HomePage() {
  const [categories, latest] = await Promise.all([getCategories(), getLatestProducts(4)]);

  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:py-20">
        <div>
          <p className="text-xs tracking-[0.3em] text-muted">PRE-OWNED, CONSIDERED</p>
          <h1 className="mt-5 font-display text-4xl leading-tight md:text-6xl">ของดีมีค่า<br />ส่งต่อได้อย่างมั่นใจ</h1>
          <p className="mt-6 max-w-md leading-8 text-charcoal">ตลาดซื้อขายสินค้าแบรนด์เนมมือสองสำหรับคนไทย ที่ให้ความสำคัญกับข้อมูลสภาพสินค้าและตัวตนผู้ขาย</p>
          <div className="mt-9 flex flex-wrap gap-3 text-sm">
            <Link href="/products" className="bg-ink px-8 py-4 text-ivory hover:bg-charcoal">เลือกชมสินค้า</Link>
            <Link href="/sell" className="border border-ink px-8 py-4 hover:bg-offwhite">ลงขายสินค้า</Link>
          </div>
        </div>
        <div className="aspect-[4/5] bg-offwhite p-12 text-charcoal">
          <ProductArt category="bags" label="ภาพวาดกระเป๋าถือ" />
        </div>
      </section>

      <section aria-labelledby="cat" className="border-y border-line">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 id="cat" className="font-display text-3xl">หมวดหมู่</h2>
          <ul className="mt-6 grid grid-cols-2 gap-px bg-line sm:grid-cols-5">
            {categories.map((c) => (
              <li key={c.slug} className="bg-ivory last:col-span-2 sm:last:col-span-1">
                <Link href={`/category/${c.slug}`} className="block px-4 py-8 text-center hover:bg-offwhite">
                  <span className="block font-display text-2xl">{c.nameEn}</span>
                  <span className="text-xs text-muted">{c.nameTh}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="new" className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex items-end justify-between gap-4">
          <h2 id="new" className="font-display text-3xl">มาใหม่</h2>
          <Link href="/products" className="text-sm underline underline-offset-8">ดูทั้งหมด</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
          {latest.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section aria-labelledby="trust" className="bg-ink text-ivory">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 id="trust" className="font-display text-3xl">ความไว้วางใจที่เราตั้งใจสร้าง</h2>
          <p className="mt-2 text-sm text-stone">แผนงาน ยังไม่เปิดให้บริการ</p>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {[
              ["ยืนยันผู้ขาย", "ตรวจสอบตัวตนก่อนติดป้ายยืนยัน"],
              ["สภาพสินค้าชัดเจน", "ระบุระดับสภาพและตำหนิพร้อมรูปถ่าย"],
              ["ตรวจความแท้", "กำหนดขั้นตอนตรวจสอบก่อนเปิดขายจริง"],
            ].map(([title, text]) => (
              <div key={title} className="border-t border-charcoal pt-5">
                <h3 className="font-display text-2xl">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-stone">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
