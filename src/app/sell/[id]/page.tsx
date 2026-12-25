import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { updateListing } from "../actions";
import { BrandSelect } from "@/components/BrandSelect";
import { ImageInput } from "@/components/ImageInput";
import { ConditionGuide } from "@/components/ConditionGuide";
import { createAuthClient } from "@/lib/auth";
import { conditionLabel } from "@/lib/format";
import { getCategories } from "@/lib/repository";

const messages: Record<string, string> = {
  invalid: "ข้อมูลไม่ครบหรือไม่ถูกต้อง ตรวจอีกครั้ง",
  image: "รูปต้องเป็น JPG, PNG หรือ WEBP และไม่เกิน 5 MB",
  image_limit: "ภาพรายละเอียดรวมได้ไม่เกิน 4 ภาพต่อสินค้า",
  upload: "อัปโหลดรูปไม่สำเร็จ (อัปโหลดได้สูงสุด 30 รูปต่อบัญชี)",
  failed: "บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง",
};
const field = "mt-1 w-full min-w-0 border border-line bg-ivory px-3 py-3 text-base text-ink";

export default async function EditPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ message?: string }>;
}) {
  const { id } = await params;
  const { message } = await searchParams;
  const supabase = await createAuthClient();
  const { data: auth } = supabase ? await supabase.auth.getClaims() : { data: null };
  const userId = auth?.claims?.sub;
  if (!supabase || !userId) redirect("/login");

  const [categories, { data: item }] = await Promise.all([
    getCategories(),
    supabase.from("products").select("title, brand, price_thb, category_slug, condition, condition_notes, additional_image_paths").eq("id", id).eq("seller_id", userId).maybeSingle(),
  ]);
  if (!item) notFound();

  return (
    <section className="mx-auto max-w-2xl px-4 py-12">
      <Link href="/sell" className="text-sm underline underline-offset-8">กลับ</Link>
      <h1 className="mt-6 font-display text-4xl">แก้ไขสินค้า</h1>
      {message && messages[message] && <p role="status" className="mt-4 border border-ink px-4 py-3 text-sm">{messages[message]}</p>}
      <p className="mt-4 text-sm text-muted">เมื่อแก้ข้อมูลหรือรูป สินค้าจะถูกซ่อนจากเว็บจนกว่าผู้ดูแลจะอนุมัติอีกครั้ง</p>

      <form action={updateListing.bind(null, id)} className="mt-8 grid gap-4 bg-offwhite p-6 text-sm sm:grid-cols-2">
        <label className="sm:col-span-2">ชื่อสินค้า
          <input name="title" required minLength={3} maxLength={120} defaultValue={item.title} className={field} />
        </label>
        <div className="sm:col-span-2">แบรนด์
          <BrandSelect className={field} defaultValue={item.brand} />
        </div>
        <label>ราคา (บาท)
          <input type="number" name="price" required min={1} max={100000000} step={1} defaultValue={item.price_thb} className={field} />
        </label>
        <label>หมวดหมู่
          <select name="category" required defaultValue={item.category_slug} className={field}>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.nameTh}</option>)}
          </select>
        </label>
        <label>สภาพ
          <select name="condition" required defaultValue={item.condition} className={field}>
            {Object.entries(conditionLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="sm:col-span-2">รายละเอียดสภาพและตำหนิ (ไม่บังคับ)
          <textarea name="conditionNotes" rows={4} maxLength={1000} defaultValue={item.condition_notes ?? ""} className={field} placeholder="ระบุร่องรอยการใช้งาน ตำหนิ การซ่อมแซม หรืออุปกรณ์ที่ได้รับ" />
        </label>
        <div className="sm:col-span-2"><ConditionGuide /></div>
        {Array.isArray(item.additional_image_paths) && item.additional_image_paths.length > 0 && (
          <div className="sm:col-span-2">
            <p className="text-xs text-muted">ภาพรายละเอียดปัจจุบัน ({item.additional_image_paths.length}/4)</p>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {item.additional_image_paths.map((path: string) => <img key={path} src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/product-images/${path}`} alt="ภาพรายละเอียดสินค้า" className="aspect-square w-full bg-white object-contain" />)}
            </div>
          </div>
        )}
        <label className="sm:col-span-2">เพิ่มภาพรายละเอียด / ตำหนิ (เพิ่มได้ไม่เกิน 4 ภาพรวม)
          <input type="file" name="detailImages" accept="image/jpeg,image/png,image/webp" multiple className={field} />
        </label>
        <label className="sm:col-span-2">เปลี่ยนรูปหลัก (ไม่เลือก = ใช้รูปเดิม)
          <ImageInput className={field} required={false} />
        </label>
        <button type="submit" className="cursor-pointer bg-ink px-8 py-4 text-ivory hover:bg-charcoal sm:col-span-2">บันทึกการแก้ไข</button>
      </form>
    </section>
  );
}
