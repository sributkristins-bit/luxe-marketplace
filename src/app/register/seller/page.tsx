import Link from "next/link";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";
import { registerWithEmail, startSocialRegistration } from "../actions";

const field = "mt-1 w-full border border-line bg-white px-4 py-3 text-base text-ink";
export default async function SellerRegistration({ searchParams }: { searchParams: Promise<{ message?: string }> }) {
  const { message } = await searchParams;
  const supabase = await createAuthClient();
  if (supabase) {
    const { data: auth } = await supabase.auth.getClaims();
    const userId = auth?.claims?.sub as string | undefined;
    if (userId) {
      const [{ data: profile }, { data: seller }] = await Promise.all([
        supabase.from("user_profiles").select("account_role").eq("user_id", userId).maybeSingle(),
        supabase.from("sellers").select("id").eq("id", userId).maybeSingle(),
      ]);
      if (seller && ["seller", "admin"].includes(profile?.account_role ?? "")) {
        redirect("/sell");
      }
    }
  }
  return <section className="mx-auto w-full max-w-xl px-3 py-8 sm:px-4 sm:py-16">
    <Link href="/register/buyer" className="text-xs underline underline-offset-4">สมัครเป็นผู้ซื้อแทน</Link>
    <p className="mt-8 text-xs tracking-[0.25em] text-muted">LUXE MARKET / SELLER</p>
    <h1 className="mt-3 font-display text-3xl sm:text-5xl">ลงทะเบียนผู้ขาย</h1>
    <p className="mt-3 text-sm leading-7 text-muted">สร้างหน้าร้านเพื่อแสดงสินค้าและข้อมูลร้านค้า ผู้ซื้อจะเห็นเฉพาะข้อมูลร้านที่คุณเลือกเผยแพร่</p>
    {message && <p role="status" className="mt-5 border border-line p-3 text-sm">{message === "check_email" ? "กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชี" : message === "config" ? "ระบบสมาชิกยังไม่ได้ตั้งค่า Supabase" : "สมัครไม่สำเร็จ กรุณาตรวจสอบข้อมูลหรือการตั้งค่าผู้ให้บริการ"}</p>}
    <form action={registerWithEmail} className="mt-6 grid min-w-0 gap-4 bg-offwhite p-4 sm:mt-8 sm:p-7">
      <input type="hidden" name="role" value="seller"/>
      <label className="text-sm">ชื่อร้านค้า<input name="shopName" required minLength={2} maxLength={50} className={field}/></label>
      <label className="text-sm">ชื่อผู้ติดต่อ<input name="displayName" required maxLength={80} className={field}/></label>
      <label className="text-sm">จังหวัด<input name="province" required minLength={2} maxLength={50} className={field}/></label>
      <label className="text-sm">เบอร์โทรศัพท์ (ไม่แสดงสาธารณะ)<input name="phone" type="tel" autoComplete="tel" className={field}/></label>
      <label className="text-sm">อีเมล<input name="email" type="email" required autoComplete="email" className={field}/></label>
      <label className="text-sm">รหัสผ่าน (อย่างน้อย 8 ตัว)<input name="password" type="password" minLength={8} required autoComplete="new-password" className={field}/></label>
      <button className="min-h-12 bg-ink px-5 py-3 text-sm text-ivory">ลงทะเบียนผู้ขาย</button>
    </form>
    <p className="my-5 text-center text-xs text-muted">หรือสมัครด้วย Social Media</p>
    <form action={startSocialRegistration} className="grid gap-3">
      <input type="hidden" name="role" value="seller"/>
      <label className="text-sm">ชื่อร้านค้า<input name="shopName" required minLength={2} maxLength={50} className={field}/></label>
      <label className="text-sm">จังหวัด<input name="province" required minLength={2} maxLength={50} className={field}/></label>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {["google","facebook","line"].map(provider => <button key={provider} name="provider" value={provider} className="w-full border border-line px-3 py-3 text-sm capitalize">{provider === "google" ? "Google" : provider === "facebook" ? "Facebook" : "LINE"}</button>)}
      </div>
    </form>
    <p className="mt-8 text-center text-sm text-muted">มีบัญชีแล้ว? <Link href="/login" className="underline">เข้าสู่ระบบ</Link></p>
  </section>;
}
