import Link from "next/link";
import { createListing } from "./actions";
import { BrandSelect } from "@/components/BrandSelect";
import { ImageInput } from "@/components/ImageInput";
import { ConditionGuide } from "@/components/ConditionGuide";
import { SellerDashboardLink } from "@/components/SellerDashboardLink";
import { createAuthClient } from "@/lib/auth";
import { availabilityLabel, conditionLabel, formatThb } from "@/lib/format";
import { getCategories } from "@/lib/repository";

const messages: Record<string, string> = {
  submitted: "บันทึกประกาศแล้ว ดูสถานะได้ในรายการสินค้าของฉัน",
  seller_enabled: "เปิดสิทธิ์ผู้ขายเรียบร้อยแล้ว เริ่มลงสินค้าได้เลย",
  invalid: "ข้อมูลไม่ครบหรือไม่ถูกต้อง ตรวจอีกครั้ง",
  image: "รูปต้องเป็น JPG, PNG หรือ WEBP และไม่เกิน 5 MB",
  image_limit: "ภาพรายละเอียดรวมได้ไม่เกิน 4 ภาพต่อสินค้า",
  upload: "อัปโหลดรูปไม่สำเร็จ",
  limit: "คุณมีสินค้ารออนุมัติครบ 10 ชิ้นแล้ว",
  failed: "บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง",
  saved: "บันทึกแล้ว",
  edited: "บันทึกการแก้ไขแล้ว สินค้าจะรอตรวจสอบก่อนแสดงอีกครั้ง",
};

const statusLabel: Record<string, string> = {
  pending: "รอตรวจสอบ",
  active: "ขึ้นเว็บแล้ว",
  hidden: "ถูกซ่อน",
  sold: "ขายแล้ว",
};

const statusDetails: Record<string, { description: string; style: string }> = {
  pending: { description: "ประกาศอยู่ระหว่างรอตรวจสอบ", style: "bg-amber-100 text-amber-900" },
  active: { description: "ประกาศแสดงในหน้ารายการสินค้าแล้ว", style: "bg-[#d6ff3f] text-black" },
  hidden: { description: "ประกาศยังไม่แสดงในหน้ารายการสินค้า", style: "bg-black/10 text-ink" },
  sold: { description: "รายการนี้ขายแล้ว", style: "bg-black text-white" },
};

const field = "mt-1 w-full min-w-0 border border-line bg-ivory px-3 py-3 text-base text-ink";

export default async function SellPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const { message } = await searchParams;
  const supabase = await createAuthClient();
  const { data: auth } = supabase ? await supabase.auth.getClaims() : { data: null };
  const userId = auth?.claims?.sub as string | undefined;

  if (!supabase || !userId) {
    return (
      <section className="mx-auto max-w-xl px-4 py-32 text-center">
        <h1 className="font-display text-3xl sm:text-4xl">ลงขายสินค้า</h1>
        <p className="mt-4 text-muted">กรุณาเข้าสู่ระบบก่อนลงขาย</p>
        <Link href="/login?next=/sell/start" className="mt-8 inline-block bg-ink px-8 py-4 text-sm text-ivory">
          เข้าสู่ระบบ / สมัครสมาชิก
        </Link>
      </section>
    );
  }

  const [categories, profileResult, sellerResult, mine] = await Promise.all([
    getCategories(),
    supabase.from("user_profiles").select("account_role").eq("user_id", userId).maybeSingle(),
    supabase.from("sellers").select("id, display_name").eq("id", userId).maybeSingle(),
    supabase
      .from("products")
      .select("id, title, brand, price_thb, status, availability")
      .eq("seller_id", userId)
      .order("listed_at", { ascending: false }),
  ]);

  if (profileResult.error || sellerResult.error || mine.error) {
    throw new Error("อ่านข้อมูลผู้ขายไม่สำเร็จ กรุณาตรวจสอบ Migration ของ LUXE MARKET");
  }

  if (!["seller", "admin"].includes(profileResult.data?.account_role ?? "") || !sellerResult.data) {
    return (
      <section className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-4xl">เปิดร้านค้ากับ LUXE MARKET</h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          การลงขายสินค้าและจัดการหน้าร้านสงวนไว้สำหรับบัญชีผู้ขาย
        </p>
        <Link href="/sell/start" className="mt-7 inline-block bg-ink px-6 py-3 text-sm text-ivory">
          เปิดสิทธิ์ผู้ขาย
        </Link>
      </section>
    );
  }

  const items: {
    id: string;
    title: string;
    brand: string;
    price_thb: number;
    status: string;
    availability: string;
  }[] = mine.data ?? [];

  return (
    <section className="mx-auto w-full max-w-2xl px-3 py-8 sm:px-4 sm:py-12">
      <h1 className="font-display text-4xl">ลงขายสินค้า</h1>
      {message && messages[message] && (
        <p role="status" className="mt-4 border border-ink px-4 py-3 text-sm">
          {messages[message]}
        </p>
      )}

      <form action={createListing} className="mt-6 grid min-w-0 gap-4 bg-offwhite p-4 text-sm sm:mt-8 sm:p-6 sm:grid-cols-2">
        <label className="sm:col-span-2">
          ชื่อสินค้า
          <input name="title" required minLength={3} maxLength={120} className={field} />
        </label>
        <div className="sm:col-span-2">
          แบรนด์
          <BrandSelect className={field} />
        </div>
        <label>
          ราคา (บาท)
          <input type="number" name="price" required min={1} max={100000000} step={1} className={field} />
        </label>
        <label>
          หมวดหมู่
          <select name="category" required className={field}>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>{category.nameTh}</option>
            ))}
          </select>
        </label>
        <label>
          สภาพ
          <select name="condition" required className={field}>
            {Object.entries(conditionLabel).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="sm:col-span-2">
          รายละเอียดสภาพและตำหนิ (ไม่บังคับ)
          <textarea name="conditionNotes" rows={4} maxLength={1000} className={field} placeholder="ระบุร่องรอยการใช้งาน ตำหนิ การซ่อมแซม หรืออุปกรณ์ที่ได้รับ" />
        </label>
        <div className="sm:col-span-2"><ConditionGuide /></div>
        <label className="sm:col-span-2">
          รูปสินค้าหลัก (JPG, PNG, WEBP ไม่เกิน 5 MB)
          <ImageInput className={field} />
        </label>
        <label className="sm:col-span-2">
          รูปเพิ่มเติม / รูปตำหนิ (ไม่บังคับ สูงสุด 4 ภาพ ภาพละไม่เกิน 5 MB)
          <input type="file" name="detailImages" accept="image/jpeg,image/png,image/webp" multiple className={field} />
        </label>
        <p className="text-xs text-muted sm:col-span-2">
          ใช้รูปที่คุณถ่ายเอง อย่าให้เห็นบัตรประชาชน ที่อยู่ หรือข้อมูลส่วนตัว
        </p>
        <button type="submit" className="cursor-pointer bg-ink px-8 py-4 text-ivory hover:bg-charcoal sm:col-span-2">
          ลงขายสินค้า
        </button>
      </form>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl sm:text-3xl">สินค้าของฉัน ({items.length})</h2>
        <div className="flex flex-wrap gap-2"><SellerDashboardLink /><Link href="/sell/store" className="border border-ink px-4 py-3 text-sm">
          จัดการหน้าร้านค้า
        </Link></div>
      </div>

      <ul className="mt-4 divide-y divide-line border-y border-line text-sm">
        {items.map((item) => (
          <li key={item.id} className="py-4">
            <div className="flex flex-col justify-between gap-2 xs:flex-row sm:flex-row">
              <span>
                {item.brand} · {item.title}
                <br />
                {formatThb(item.price_thb)}
              </span>
              <span className="flex flex-wrap items-start gap-2 sm:shrink-0 sm:flex-col sm:items-end">
                <span className={`inline-block px-3 py-1 text-xs font-semibold ${statusDetails[item.status]?.style ?? "bg-black/10 text-ink"}`}>
                  {statusLabel[item.status] ?? item.status}
                </span>
                <span className="text-xs text-muted">
                  {availabilityLabel[item.availability as keyof typeof availabilityLabel] ?? item.availability}
                </span>
              </span>
            </div>
            {statusDetails[item.status] && <p className="mt-2 text-xs text-muted">{statusDetails[item.status].description}</p>}
            <div className="mt-3">
              <Link href={`/sell/${item.id}`} className="underline underline-offset-8">
                แก้ไขข้อมูลสินค้า
              </Link>
            </div>
          </li>
        ))}
        {items.length === 0 && <li className="py-4 text-muted">ยังไม่มีสินค้า</li>}
      </ul>
      <p className="mt-4 text-xs leading-6 text-muted">
        สถานะการจองและขายจะเปลี่ยนโดยระบบยืนยันซื้อขายเท่านั้น ผู้ขายไม่สามารถเปลี่ยนสินค้าเป็นขายแล้วเองได้
      </p>
    </section>
  );
}
