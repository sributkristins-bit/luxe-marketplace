import Link from "next/link";
import { sendPasswordReset } from "./actions";

const field = "mt-1 w-full border border-line bg-white px-4 py-3 text-base text-ink";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const { message } = await searchParams;

  return (
    <section className="mx-auto w-full max-w-xl px-3 py-8 sm:px-4 sm:py-20">
      <p className="text-xs tracking-[0.25em] text-muted">LUXE MARKET / ACCOUNT</p>
      <h1 className="mt-3 font-display text-3xl sm:text-4xl">ตั้งรหัสผ่านใหม่</h1>
      <p className="mt-4 text-sm leading-7 text-muted">
        กรอกอีเมลของบัญชี ระบบจะส่งลิงก์ส่วนตัวให้คุณกำหนดรหัสผ่านใหม่ด้วยตัวเอง
      </p>

      {message === "sent" && (
        <p role="status" className="mt-5 border border-line bg-offwhite p-4 text-sm leading-6">
          ส่งคำขอแล้ว กรุณาตรวจสอบกล่องจดหมายและโฟลเดอร์จดหมายขยะ
        </p>
      )}
      {message === "rate_limited" && (
        <p role="alert" className="mt-5 border border-line bg-offwhite p-4 text-sm leading-6">
          โควต้าส่งอีเมลของ Supabase สำหรับโปรเจกต์นี้เต็มแล้ว ระบบจำกัดจำนวนอีเมลรวมต่อชั่วโมง
          กรุณารอให้โควต้ารอบถัดไป หรือให้เจ้าของโปรเจกต์ตั้งค่า SMTP ของตนเอง
        </p>
      )}
      {message === "failed" && (
        <p role="alert" className="mt-5 border border-line bg-offwhite p-4 text-sm leading-6">
          ส่งลิงก์ไม่สำเร็จ กรุณาตรวจสอบการตั้งค่าอีเมลของระบบ
        </p>
      )}
      {message === "invalid" && <p role="alert" className="mt-5 text-sm">กรุณากรอกอีเมลให้ถูกต้อง</p>}
      {message === "config" && <p role="alert" className="mt-5 text-sm">ระบบสมาชิกยังไม่ได้ตั้งค่า กรุณาติดต่อผู้ดูแล</p>}

      {message !== "rate_limited" && (
        <form action={sendPasswordReset} className="mt-7 grid min-w-0 gap-4 border border-line bg-offwhite p-4 sm:p-7">
          <label className="text-sm">
            อีเมล
            <input name="email" type="email" required autoComplete="email" className={field} />
          </label>
          <button className="min-h-12 bg-ink px-5 py-3 text-sm text-ivory">
            ส่งลิงก์ตั้งรหัสผ่านใหม่
          </button>
        </form>
      )}

      <p className="mt-7 text-sm text-muted">
        ยังไม่ได้ยืนยันอีเมล?{" "}
        <Link href="/resend-confirmation" className="underline underline-offset-4">ส่งอีเมลยืนยันอีกครั้ง</Link>
      </p>
      <p className="mt-3 text-sm"><Link href="/login" className="underline underline-offset-4">กลับไปหน้าเข้าสู่ระบบ</Link></p>
    </section>
  );
}
