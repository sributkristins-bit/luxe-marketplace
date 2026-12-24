import Link from "next/link";
import { createListing, setAvailability } from "./actions";
import { BrandSelect } from "@/components/BrandSelect";
import { ImageInput } from "@/components/ImageInput";
import { createAuthClient } from "@/lib/auth";
import { availabilityLabel, conditionLabel, formatThb } from "@/lib/format";
import { getCategories } from "@/lib/repository";

const messages: Record<string, string> = {
  submitted: "ส่งสินค้าแล้ว รอผู้ดูแลอนุมัติก่อนขึ้นเว็บ",
  invalid: "ข้อมูลไม่ครบหรือไม่ถูกต้อง ตรวจอีกครั้ง",
  image: "รูปต้องเป็น JPG, PNG หรือ WEBP และไม่เกิน 5 MB",
  upload: "อัปโหลดรูปไม่สำเร็จ",
  limit: "คุณมีสินค้ารออนุมัติครบ 10 ชิ้นแล้ว",
  failed: "บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง",
  saved: "บันทึกแล้ว",
  edited: "บันทึกการแก้ไขแล้ว สินค้ากลับไปรออนุมัติก่อนขึ้นเว็บอีกครั้ง",
};
const statusLabel: Record<string, string> = { pending: "รออนุมัติ", active: "ขึ้นเว็บแล้ว", hidden: "ถูกซ่อน", sold: "ขายแล้ว" };
const field = "mt-1 w-full min-w-0 border border-line bg-ivory px-3 py-3 text-base text-ink";

export default async function SellPage({ searchParams }: { searchParams: Promise<{ message?: string }> }) {
  const { message } = await searchParams;
  const supabase = await createAuthClient();
  const { data: auth } = supabase ? await supabase.auth.getClaims() : { data: null };
  const userId = auth?.claims?.sub;

  if (!supabase || !userId) {
    return (
      <section className="mx-auto max-w-xl px-4 py-32 text-center">
        <h1 className="font-display text-4xl">ลงขายสินค้า</h1>
        <p className="mt-4 text-muted">กรุณาเข้าสู่ระบบก่อนลงขาย</p>
        <Link href="/login" className="mt-8 inline-block bg-ink px-8 py-4 text-sm text-ivory">เข้าสู่ระบบ / สมัครสมาชิก</Link>
      </section>
    );
  }

  const [categories, seller, mine] = await Promise.all([
    getCategories(),
    supabase.from("sellers").select("id, display_name").eq("id", userId).maybeSingle(),
    supabase.from("products").select("id, title, brand, price_thb, status, availability").eq("seller_id", userId).order("listed_at", { ascending: false }),
  ]);
  if (seller.error || mine.error) throw new Error("อ่านข้อมูลผู้ขายไม่สำเร็จ ตรวจว่ารัน step4c.sql และ step5.sql แล้ว");
  const items: { id: string; title: string; brand: string; price_thb: number; status: string; availability: string }[] = mine.data ?? [];

  return (
    <section className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-display text-4xl">ลงขายสินค้า</h1>
      {message && messages[message] && <p role="status" className="mt-4 border border-ink px-4 py-3 text-sm">{messages[message]}</p>}

      <form action={createListing} className="mt-8 grid gap-4 bg-offwhite p-6 text-sm sm:grid-cols-2">
        {!seller.data && (
          <>
            <label>ชื่อร้านหรือชื่อที่แสดง
              <input name="shop" required minLength={2} maxLength={50} className={field} />
            </label>
            <label>จังหวัด
              <input name="province" required minLength={2} maxLength={50} className={field} />
            </label>
          </>
        )}
        <label className="sm:col-span-2">ชื่อสินค้า
          <input name="title" required minLength={3} maxLength={120} className={field} />
        </label>
        <div className="sm:col-span-2">แบรนด์
          <BrandSelect className={field} />
        </div>
        <label>ราคา (บาท)
          <input type="number" name="price" required min={1} max={100000000} step={1} className={field} />
        </label>
        <label>หมวดหมู่
          <select name="category" required className={field}>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.nameTh}</option>)}
          </select>
        </label>
        <label>สภาพ
          <select name="condition" required className={field}>
            {Object.entries(conditionLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="sm:col-span-2">รูปสินค้า (JPG, PNG, WEBP ไม่เกิน 5 MB)
          <ImageInput className={field} />
        </label>
        <p className="text-xs text-muted sm:col-span-2">ใช้รูปที่คุณถ่ายเอง อย่าให้เห็นบัตรประชาชน ที่อยู่ หรือข้อมูลส่วนตัว</p>
        <button type="submit" className="cursor-pointer bg-ink px-8 py-4 text-ivory hover:bg-charcoal sm:col-span-2">ส่งให้ตรวจสอบ</button>
      </form>

      <h2 className="mt-12 font-display text-3xl">สินค้าของฉัน ({items.length})</h2>
      <ul className="mt-4 divide-y divide-line border-y border-line text-sm">
        {items.map((item) => (
          <li key={item.id} className="py-4">
            <div className="flex justify-between gap-4">
              <span>{item.brand} · {item.title}<br />{formatThb(item.price_thb)}</span>
              <span className="shrink-0 text-muted">{statusLabel[item.status] ?? item.status}</span>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <form action={setAvailability.bind(null, item.id)} className="flex gap-2">
                <select name="availability" defaultValue={item.availability} aria-label={`สถานะของ ${item.title}`} className="border border-line bg-ivory px-3 py-2">
                  {Object.entries(availabilityLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
                <button type="submit" className="cursor-pointer border border-ink px-4 py-2">บันทึกสถานะ</button>
              </form>
              <Link href={`/sell/${item.id}`} className="underline underline-offset-8">แก้ไขข้อมูล</Link>
            </div>
          </li>
        ))}
        {items.length === 0 && <li className="py-4 text-muted">ยังไม่มีสินค้า</li>}
      </ul>
    </section>
  );
}
