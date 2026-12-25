import Link from "next/link";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";
import { updateStorefront } from "../actions";

const field = "mt-1 w-full border border-line bg-white px-4 py-3 text-base text-ink";
const messages: Record<string,string> = {
  config: "ยังไม่ได้ตั้งค่า Supabase", invalid: "กรุณาตรวจสอบชื่อร้าน จังหวัด และ URL ร้านค้า",
  image: "รูปต้องเป็น JPG, PNG หรือ WEBP และไม่เกิน 5 MB", upload: "อัปโหลดรูปไม่สำเร็จ",
  saved: "บันทึกหน้าร้านแล้ว", slug_taken: "URL นี้มีผู้ใช้แล้ว กรุณาเลือกชื่ออื่น", failed: "บันทึกไม่สำเร็จ",
};
export default async function EditStorePage({ searchParams }: { searchParams: Promise<{ message?: string }> }) {
  const { message } = await searchParams;
  const supabase = await createAuthClient();
  const { data: auth } = supabase ? await supabase.auth.getClaims() : { data: null };
  const userId = auth?.claims?.sub as string | undefined;
  if (!supabase || !userId) redirect("/login");
  const { data: seller } = await supabase.from("sellers").select("display_name,province,bio,store_slug,avatar_path,banner_path").eq("id", userId).maybeSingle();
  if (!seller) return <section className="mx-auto max-w-xl px-4 py-20"><h1 className="font-display text-3xl">ยังไม่มีหน้าร้านค้า</h1><p className="mt-3 text-sm text-muted">กรุณาลงทะเบียนเป็นผู้ขายก่อน</p><Link href="/register/seller" className="mt-5 inline-block underline">ลงทะเบียนผู้ขาย</Link></section>;
  return <section className="mx-auto w-full max-w-2xl px-3 py-8 sm:px-4 sm:py-12">
    <Link href="/sell" className="text-sm underline underline-offset-4">กลับไปจัดการสินค้า</Link>
    <h1 className="mt-5 font-display text-3xl sm:text-4xl">แก้ไขหน้าร้านค้า</h1>
    {message && messages[message] && <p role="status" className="mt-4 border border-line p-3 text-sm">{messages[message]}</p>}
    <form action={updateStorefront} className="mt-6 grid min-w-0 gap-4 bg-offwhite p-4 sm:mt-8 sm:gap-5 sm:p-8">
      <label className="text-sm">ชื่อร้าน<input name="name" required minLength={2} maxLength={50} defaultValue={seller.display_name} className={field}/></label>
      <label className="text-sm">URL ร้านค้า (ภาษาอังกฤษ ตัวเลข และขีดกลาง)<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={seller.store_slug ?? ""} placeholder="my-luxury-store" className={field}/></label>
      <label className="text-sm">จังหวัด<input name="province" required minLength={2} maxLength={50} defaultValue={seller.province} className={field}/></label>
      <label className="text-sm">คำแนะนำร้านค้า<textarea name="bio" rows={4} maxLength={500} defaultValue={seller.bio ?? ""} className={field}/></label>
      <label className="text-sm">รูปโปรไฟล์ร้าน (JPG, PNG, WEBP ไม่เกิน 5 MB)<input name="avatar" type="file" accept="image/jpeg,image/png,image/webp" className={field}/></label>
      <label className="text-sm">ภาพแบนเนอร์ร้าน (JPG, PNG, WEBP ไม่เกิน 5 MB)<input name="banner" type="file" accept="image/jpeg,image/png,image/webp" className={field}/></label>
      <button className="min-h-12 bg-ink px-5 py-3 text-sm text-ivory">บันทึกหน้าร้าน</button>
    </form>
    {seller.store_slug && <Link href={`/store/${seller.store_slug}`} className="mt-6 inline-block text-sm underline underline-offset-4">ดูหน้าร้านของฉัน</Link>}
  </section>;
}
