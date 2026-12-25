import Link from "next/link";
import { registerWithEmail, startSocialRegistration } from "../actions";

const field = "mt-1 w-full border border-line bg-white px-4 py-3 text-base text-ink";
export default async function BuyerRegistration({ searchParams }: { searchParams: Promise<{ message?: string }> }) {
  const { message } = await searchParams;
  return <section className="mx-auto max-w-xl px-4 py-12 sm:py-16">
    <Link href="/register/seller" className="text-xs underline underline-offset-4">ต้องการเปิดร้านค้า? สมัครผู้ขาย</Link>
    <p className="mt-8 text-xs tracking-[0.25em] text-muted">LUXE MARKET / BUYER</p>
    <h1 className="mt-3 font-display text-4xl sm:text-5xl">สร้างบัญชีผู้ซื้อ</h1>
    <p className="mt-3 text-sm leading-7 text-muted">สมัครเพื่อบันทึกสินค้า ติดต่อร้านค้า และติดตามรายการที่สนใจ</p>
    {message && <p role="status" className="mt-5 border border-line p-3 text-sm">{message === "check_email" ? "กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชี" : message === "config" ? "ระบบสมาชิกยังไม่ได้ตั้งค่า Supabase" : "สมัครไม่สำเร็จ กรุณาตรวจสอบข้อมูลหรือการตั้งค่าผู้ให้บริการ"}</p>}
    <form action={registerWithEmail} className="mt-8 grid gap-4 bg-offwhite p-5 sm:p-7">
      <input type="hidden" name="role" value="buyer"/>
      <label className="text-sm">ชื่อที่แสดง<input name="displayName" maxLength={80} className={field}/></label>
      <label className="text-sm">อีเมล<input name="email" type="email" required autoComplete="email" className={field}/></label>
      <label className="text-sm">รหัสผ่าน (อย่างน้อย 8 ตัว)<input name="password" type="password" minLength={8} required autoComplete="new-password" className={field}/></label>
      <button className="min-h-12 bg-ink px-5 py-3 text-sm text-ivory">สมัครสมาชิกผู้ซื้อ</button>
    </form>
    <div className="my-6 flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-line"/>หรือสมัครด้วย<span className="h-px flex-1 bg-line"/></div>
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      {["google","facebook","line"].map(provider => <form action={startSocialRegistration} key={provider}><input type="hidden" name="role" value="buyer"/><input type="hidden" name="provider" value={provider}/><button className="w-full border border-line px-3 py-3 text-sm capitalize">{provider === "google" ? "Google" : provider === "facebook" ? "Facebook" : "LINE"}</button></form>)}
    </div>
    <p className="mt-8 text-center text-sm text-muted">มีบัญชีแล้ว? <Link href="/login" className="underline">เข้าสู่ระบบ</Link></p>
  </section>;
}
