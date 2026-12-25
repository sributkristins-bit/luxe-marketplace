import Link from "next/link";
import { resendSignupConfirmation } from "./actions";

const field = "mt-1 w-full border border-line bg-white px-4 py-3 text-base text-ink";

export default async function ResendConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const { message } = await searchParams;

  return (
    <section className="mx-auto w-full max-w-xl px-3 py-8 sm:px-4 sm:py-20">
      <p className="text-xs tracking-[0.25em] text-muted">LUXE MARKET / ACCOUNT</p>
      <h1 className="mt-3 font-display text-3xl sm:text-4xl">ยืนยันอีเมลอีกครั้ง</h1>
      <p className="mt-4 text-sm leading-7 text-muted">
        กรอกอีเมลที่ใช้สมัคร ระบบจะส่งลิงก์ยืนยันบัญชีให้ใหม่ หากบัญชียังรอยืนยันอยู่
      </p>

      {message === "sent" && (
        <p role="status" className="mt-5 border border-line bg-offwhite p-4 text-sm leading-6">
          ส่งคำขอแล้ว กรุณาตรวจสอบกล่องจดหมายและโฟลเดอร์จดหมายขยะ แล้วกดลิงก์ยืนยันในอีเมล
        </p>
      )}
      {message === "cooldown" && (
        <p role="alert" className="mt-5 border border-line bg-offwhite p-4 text-sm leading-6">
          ระบบเพิ่งรับคำขอส่งอีเมลไปไม่นาน จึงพักการส่งชั่วคราวเพื่อความปลอดภัย กรุณารออย่างน้อย 1 นาที
          แล้วค่อยโหลดหน้านี้ใหม่และลองอีกครั้ง ไม่จำเป็นต้องตั้งค่า SMTP ซ้ำ
        </p>
      )}
      {message === "rate_limited" && (
        <p role="alert" className="mt-5 border border-line bg-offwhite p-4 text-sm leading-6">
          ขณะนี้ระบบส่งอีเมลเกินขีดจำกัดที่ผู้ให้บริการกำหนด กรุณาหยุดกดส่งซ้ำและรอให้ข้อจำกัดคลายก่อน
          หากยังเกิดซ้ำ ผู้ดูแลต้องตรวจสอบการตั้งค่า SMTP และบันทึกการส่งอีเมล
        </p>
      )}
      {message === "not_authorized" && (
        <p role="alert" className="mt-5 border border-line bg-offwhite p-4 text-sm leading-6">
          ผู้ให้บริการอีเมลเริ่มต้นอนุญาตให้ส่งเฉพาะอีเมลของสมาชิกในองค์กร Supabase เท่านั้น
          ต้องตั้งค่า SMTP ของโปรเจกต์เพื่อส่งไปยังอีเมลทั่วไป
        </p>
      )}
      {message === "failed" && (
        <p role="alert" className="mt-5 border border-line bg-offwhite p-4 text-sm leading-6">
          ส่งอีเมลไม่สำเร็จ กรุณาตรวจสอบการตั้งค่าอีเมลของระบบ
        </p>
      )}
      {message === "invalid" && <p role="alert" className="mt-5 text-sm">กรุณากรอกอีเมลให้ถูกต้อง</p>}
      {message === "config" && <p role="alert" className="mt-5 text-sm">ระบบสมาชิกยังไม่ได้ตั้งค่า กรุณาติดต่อผู้ดูแล</p>}

      {message !== "rate_limited" && message !== "cooldown" && (
        <form action={resendSignupConfirmation} className="mt-7 grid min-w-0 gap-4 border border-line bg-offwhite p-4 sm:p-7">
          <label className="text-sm">
            อีเมล
            <input name="email" type="email" required autoComplete="email" className={field} />
          </label>
          <button className="min-h-12 bg-ink px-5 py-3 text-sm text-ivory">
            ส่งอีเมลยืนยันอีกครั้ง
          </button>
        </form>
      )}

      <p className="mt-7 text-sm text-muted">
        ยืนยันอีเมลแล้วแต่จำรหัสผ่านไม่ได้?{" "}
        <Link href="/forgot-password" className="underline underline-offset-4">ตั้งรหัสผ่านใหม่</Link>
      </p>
      <p className="mt-3 text-sm"><Link href="/login" className="underline underline-offset-4">กลับไปหน้าเข้าสู่ระบบ</Link></p>
    </section>
  );
}
