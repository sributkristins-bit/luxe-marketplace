import Link from "next/link";
import { createAuthClient } from "@/lib/auth";
import { updatePassword } from "./actions";

const field = "mt-1 w-full border border-line bg-white px-4 py-3 text-base text-ink";

export const dynamic = "force-dynamic";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const { message } = await searchParams;
  const supabase = await createAuthClient();
  const authResult = supabase ? await supabase.auth.getUser() : null;
  const user = authResult?.data.user ?? null;

  return (
    <section className="mx-auto max-w-xl px-4 py-14 sm:py-20">
      <p className="text-xs tracking-[0.25em] text-muted">LUXE MARKET / ACCOUNT</p>
      <h1 className="mt-3 font-display text-4xl">กำหนดรหัสผ่านของคุณ</h1>

      {!user ? (
        <>
          <p className="mt-4 text-sm leading-7 text-muted">
            ลิงก์ตั้งรหัสผ่านไม่ถูกต้องหรือหมดอายุ กรุณาขอลิงก์ใหม่จากหน้ารีเซ็ตรหัสผ่าน
          </p>
          <Link href="/forgot-password" className="mt-7 inline-block bg-ink px-6 py-3 text-sm text-ivory">
            ขอลิงก์ตั้งรหัสผ่านใหม่
          </Link>
        </>
      ) : (
        <>
          <p className="mt-4 text-sm leading-7 text-muted">
            ตั้งรหัสผ่านใหม่อย่างน้อย 8 ตัวอักษร และอย่าใช้รหัสเดียวกับบริการอื่น
          </p>

          {message === "short_password" && <p role="alert" className="mt-5 text-sm">รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร</p>}
          {message === "password_mismatch" && <p role="alert" className="mt-5 text-sm">รหัสผ่านทั้งสองช่องไม่ตรงกัน</p>}
          {message === "failed" && <p role="alert" className="mt-5 text-sm">ตั้งรหัสผ่านไม่สำเร็จ กรุณาขอลิงก์ใหม่</p>}
          {message === "expired" && <p role="alert" className="mt-5 text-sm">เซสชันหมดอายุ กรุณาขอลิงก์ใหม่</p>}

          <form action={updatePassword} className="mt-7 grid gap-4 border border-line bg-offwhite p-5 sm:p-7">
            <label className="text-sm">
              รหัสผ่านใหม่
              <input name="password" type="password" required minLength={8} autoComplete="new-password" className={field} />
            </label>
            <label className="text-sm">
              ยืนยันรหัสผ่านใหม่
              <input name="confirmPassword" type="password" required minLength={8} autoComplete="new-password" className={field} />
            </label>
            <button className="min-h-12 bg-ink px-5 py-3 text-sm text-ivory">
              บันทึกรหัสผ่านใหม่
            </button>
          </form>
        </>
      )}
    </section>
  );
}
