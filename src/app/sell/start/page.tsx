import Link from "next/link";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";
import { applyForSeller } from "./actions";

const field = "mt-1 w-full border border-line bg-white px-4 py-3 text-base text-ink";

const messages: Record<string, string> = {
  invalid: "กรุณากรอกข้อมูลให้ครบ ตรวจสอบเบอร์โทรศัพท์ และยืนยันความถูกต้องก่อนดำเนินการ",
  failed: "เปิดสิทธิ์ผู้ขายไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
};

export default async function StartSellingPage({ searchParams }: { searchParams: Promise<{ message?: string }> }) {
  const { message } = await searchParams;
  const supabase = await createAuthClient();
  const { data: auth } = supabase ? await supabase.auth.getClaims() : { data: null };
  const userId = auth?.claims?.sub as string | undefined;

  if (!supabase || !userId) {
    return (
      <section className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-xs font-bold tracking-[0.25em] text-muted">LUXE MARKET / SELLER</p>
        <h1 className="mt-4 font-display text-4xl sm:text-5xl">เริ่มขายกับเรา</h1>
        <p className="mt-4 text-sm leading-7 text-muted">ใช้บัญชี LUXE MARKET บัญชีเดียวสำหรับทั้งการซื้อและการขาย เข้าสู่ระบบหรือสมัครสมาชิกก่อน แล้วจึงเปิดสิทธิ์ผู้ขายได้</p>
        <Link href="/login?next=/sell/start" className="mt-8 inline-flex min-h-12 items-center bg-ink px-7 py-3 text-sm text-ivory">เข้าสู่ระบบ / สมัครสมาชิก</Link>
      </section>
    );
  }

  const [{ data: profile }, { data: seller }] = await Promise.all([
    supabase.from("user_profiles").select("account_role,display_name,phone").eq("user_id", userId).maybeSingle(),
    supabase.from("sellers").select("id").eq("id", userId).maybeSingle(),
  ]);

  if (profile?.account_role === "admin") redirect("/admin");
  if (profile?.account_role === "seller" && seller) redirect("/sell");

  return (
    <section className="mx-auto w-full max-w-2xl px-3 py-10 sm:px-5 sm:py-16">
      <Link href="/products" className="text-xs underline underline-offset-4">กลับไปเลือกชมสินค้า</Link>
      <p className="mt-8 text-[10px] font-black tracking-[0.25em] text-[#71851f]">ONE ACCOUNT. TWO WAYS TO ENJOY LUXE.</p>
      <h1 className="mt-3 font-display text-4xl sm:text-5xl">เปิดโหมดผู้ขาย</h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted">ไม่ต้องสมัครบัญชีใหม่ กรอกข้อมูลร้านและยืนยันข้อมูลผู้ติดต่ออีกครั้ง ระบบจะเปิด Seller Studio ให้บัญชีเดิมของคุณ</p>
      {message && messages[message] && <p role="status" className="mt-5 border border-line p-3 text-sm">{messages[message]}</p>}
      <div className="mt-7 grid gap-3 sm:grid-cols-3">
        <div className="border border-line p-4"><p className="text-xs text-muted">01</p><p className="mt-2 text-sm font-semibold">ใช้บัญชีเดิม</p><p className="mt-1 text-xs leading-6 text-muted">ไม่ต้องสมัครซ้ำ</p></div>
        <div className="border border-line p-4"><p className="text-xs text-muted">02</p><p className="mt-2 text-sm font-semibold">ยืนยันข้อมูลร้าน</p><p className="mt-1 text-xs leading-6 text-muted">ระบุข้อมูลติดต่อที่ใช้งานได้</p></div>
        <div className="border border-line p-4"><p className="text-xs text-muted">03</p><p className="mt-2 text-sm font-semibold">เริ่มลงขาย</p><p className="mt-1 text-xs leading-6 text-muted">จัดการสินค้าใน Seller Studio</p></div>
      </div>
      <form action={applyForSeller} className="mt-7 grid gap-4 bg-offwhite p-4 sm:p-7">
        <label className="text-sm">ชื่อร้านค้า<input name="shopName" required minLength={2} maxLength={50} className={field} placeholder="ชื่อที่ต้องการแสดงบนหน้าร้าน" /></label>
        <label className="text-sm">ชื่อ-นามสกุลผู้ติดต่อ<input name="displayName" required minLength={2} maxLength={80} defaultValue={profile?.display_name ?? ""} className={field} /></label>
        <label className="text-sm">จังหวัดที่ติดต่อได้<input name="province" required minLength={2} maxLength={50} className={field} /></label>
        <label className="text-sm">เบอร์โทรศัพท์<input name="phone" type="tel" required minLength={8} maxLength={30} defaultValue={profile?.phone ?? ""} autoComplete="tel" className={field} /></label>
        <label className="flex items-start gap-3 text-xs leading-6 text-muted"><input type="checkbox" name="confirmInformation" required className="mt-1" /><span>ข้าพเจ้ายืนยันว่าข้อมูลผู้ติดต่อและข้อมูลร้านค้าที่ให้ไว้เป็นความจริง และยินยอมให้ LUXE MARKET ใช้ข้อมูลนี้เพื่อการดูแลบัญชีผู้ขาย</span></label>
        <button className="min-h-12 bg-ink px-6 py-3 text-sm text-ivory">ยืนยันข้อมูลและเปิดบัญชีผู้ขาย</button>
      </form>
      <p className="mt-4 text-xs leading-6 text-muted">ขั้นตอนนี้เป็นการยืนยันข้อมูลบัญชีและข้อมูลติดต่อ ยังไม่ใช่การตรวจเอกสารยืนยันตัวบุคคลหรือการรับรองความแท้ของสินค้า สถานะผู้ขายที่ผ่านการตรวจสอบจะแสดงแยกต่างหาก</p>
    </section>
  );
}
