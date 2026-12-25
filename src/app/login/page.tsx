import { signIn, signOut, signUp } from "./actions";
import Link from "next/link";
import { startSocialLogin } from "@/app/register/actions";
import { createAuthClient } from "@/lib/auth";

const messages: Record<string, string> = {
  config: "ยังไม่ได้ตั้งค่า Supabase ใน .env.local",
  login_failed: "เข้าสู่ระบบไม่สำเร็จ ตรวจอีเมลและรหัสผ่านอีกครั้ง",
  signup_failed: "สมัครไม่สำเร็จ อีเมลนี้อาจสมัครแล้ว หรือรูปแบบไม่ถูกต้อง",
  short_password: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร",
  check_email: "ระบบยังต้องยืนยันอีเมลก่อนเข้าสู่ระบบ",
  signed_out: "ออกจากระบบแล้ว",
};

const field = "mt-1 w-full border border-line bg-ivory px-3 py-3 text-base text-ink";
const button = "mt-6 w-full cursor-pointer bg-ink px-8 py-4 text-sm text-ivory hover:bg-charcoal";

function AccountForm({ title, action, submit, newPassword }: {
  title: string;
  action: (form: FormData) => Promise<void>;
  submit: string;
  newPassword?: boolean;
}) {
  return (
    <form action={action} className="bg-offwhite p-8 text-sm">
      <h2 className="font-display text-3xl">{title}</h2>
      <label className="mt-6 block">
        อีเมล
        <input type="email" name="email" required autoComplete="email" className={field} />
      </label>
      <label className="mt-4 block">
        รหัสผ่าน{newPassword ? " (อย่างน้อย 8 ตัว)" : ""}
        <input type="password" name="password" required minLength={newPassword ? 8 : undefined}
          autoComplete={newPassword ? "new-password" : "current-password"} className={field} />
      </label>
      <button type="submit" className={button}>{submit}</button>
    </form>
  );
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ message?: string }> }) {
  const { message } = await searchParams;
  const supabase = await createAuthClient();
  const { data } = supabase ? await supabase.auth.getClaims() : { data: null };
  const email = data?.claims?.email as string | undefined;

  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-display text-4xl">บัญชีของฉัน</h1>
      {!supabase && <p className="mt-4">{messages.config}</p>}
      {message && messages[message] && <p role="status" className="mt-4 border border-ink px-4 py-3 text-sm">{messages[message]}</p>}

      {email ? (
        <form action={signOut} className="mt-8 bg-offwhite p-8">
          <p className="text-sm text-muted">เข้าสู่ระบบด้วย</p>
          <p className="mt-1 break-all font-display text-2xl">{email}</p>
          <button type="submit" className={button}>ออกจากระบบ</button>
        </form>
      ) : (
        <>
          <p className="mt-3 text-sm text-muted">เว็บต้นแบบ ใช้รหัสผ่านที่ไม่ซ้ำกับบริการอื่น ยังไม่มีระบบลืมรหัสผ่าน</p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <AccountForm title="เข้าสู่ระบบ" action={signIn} submit="เข้าสู่ระบบ" />
            <AccountForm title="สมัครสมาชิก" action={signUp} submit="สร้างบัญชี" newPassword />
          </div>
          <div className="mt-6">
            <p className="text-center text-xs text-muted">เข้าสู่ระบบด้วย Social Media</p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {["google","facebook","line"].map(provider => <form action={startSocialLogin} key={provider}><button name="provider" value={provider} className="w-full border border-line px-3 py-3 text-sm">{provider === "google" ? "Google" : provider === "facebook" ? "Facebook" : "LINE"}</button></form>)}
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-5 text-sm"><Link className="underline underline-offset-4" href="/register/buyer">สมัครผู้ซื้อ</Link><Link className="underline underline-offset-4" href="/register/seller">สมัครผู้ขาย</Link></div>
        </>
      )}
    </section>
  );
}
