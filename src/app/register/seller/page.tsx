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
    {message && <p role="status" className="mt-5 border border-line p-3 text-sm">{({
      check_email: "ระบบส่งอีเมลยืนยันแล้ว กรุณาเปิดอีเมลเพื่อยืนยันบัญชีก่อนเข้าสู่ระบบ",
      config: "ระบบสมาชิกยังไม่ได้ตั้งค่า Supabase กรุณาติดต่อผู้ดูแล",
      invalid: "กรุณาตรวจสอบชื่อร้าน จังหวัด อีเมล และรหัสผ่านอีกครั้ง",
      failed: "สมัครไม่สำเร็จ อีเมลนี้อาจมีบัญชีอยู่แล้ว หรือข้อมูลไม่ถูกต้อง",
      profile_failed: "สร้างบัญชีแล้ว แต่สร้างข้อมูลผู้ขายไม่สำเร็จ กรุณาติดต่อผู้ดูแล",
      provider: "เชื่อมต่อ Google ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
      oauth_failed: "ยืนยันบัญชี Google ไม่สำเร็จ กรุณาเริ่มสมัครใหม่",
      seller_required: "บัญชีนี้ยังไม่ได้ลงทะเบียนเป็นผู้ขาย",
    } as Record<string, string>)[message] ?? "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง"}</p>}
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
    <div className="mt-5 border border-line p-4 sm:p-5">
      <p className="text-center text-xs text-muted">หรือสมัครด้วยบัญชี Google</p>
      <form action={startSocialRegistration} className="mt-3 grid gap-3">
        <input type="hidden" name="role" value="seller"/>
        <label className="text-sm">ชื่อร้านค้า<input name="shopName" required minLength={2} maxLength={50} className={field}/></label>
        <label className="text-sm">จังหวัด<input name="province" required minLength={2} maxLength={50} className={field}/></label>
        <button name="provider" value="google" className="min-h-12 w-full border border-line bg-white px-4 py-3 text-sm text-ink">Continue with Google</button>
      </form>
    </div>
    <p className="mt-8 text-center text-sm text-muted">มีบัญชีแล้ว? <Link href="/login" className="underline">เข้าสู่ระบบ</Link></p>
  </section>;
}
