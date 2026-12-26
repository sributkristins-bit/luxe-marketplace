import { signIn, signOut, signUp } from "./actions";
import { startSocialLogin } from "@/app/register/actions";
import Link from "next/link";
import { createAuthClient } from "@/lib/auth";

const messages: Record<string, string> = {
  wishlist_login: "เข้าสู่ระบบก่อนเพื่อบันทึกสินค้าที่ชอบ",
  config: "ยังไม่ได้ตั้งค่า Supabase ใน .env.local",
  login_failed: "เข้าสู่ระบบไม่สำเร็จ ตรวจอีเมลและรหัสผ่านอีกครั้ง",
  signup_failed: "สมัครไม่สำเร็จ อีเมลนี้อาจสมัครแล้ว หรือรูปแบบไม่ถูกต้อง",
  short_password: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร",
  check_email: "ระบบส่งคำขอยืนยันอีเมลแล้ว กรุณาตรวจสอบกล่องจดหมาย",
  profile_failed: "เข้าสู่ระบบได้ แต่สร้างข้อมูลสมาชิกไม่สำเร็จ กรุณาติดต่อผู้ดูแล",
  signed_out: "ออกจากระบบแล้ว",
  password_updated: "ตั้งรหัสผ่านใหม่แล้ว กรุณาเข้าสู่ระบบ",
  admin_login: "กรุณาเข้าสู่ระบบด้วยบัญชีผู้ดูแล",
  oauth_failed: "เข้าสู่ระบบด้วย Google ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
  provider: "ไม่สามารถเชื่อมต่อ Google ได้ กรุณาตรวจสอบการตั้งค่าหรือทดลองใหม่",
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
    <form action={action} className="min-w-0 bg-offwhite p-4 text-sm sm:p-8">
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
  const userId = data?.claims?.sub as string | undefined;

  let accountRole: string | null = null;
  if (supabase && userId) {
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("account_role")
      .eq("user_id", userId)
      .maybeSingle();
    accountRole = profile?.account_role ?? null;
  }

  return (
    <section className="mx-auto w-full max-w-3xl px-3 py-8 sm:px-4 sm:py-16">
      <h1 className="font-display text-3xl sm:text-4xl">บัญชีของฉัน</h1>
      {!supabase && <p className="mt-4">{messages.config}</p>}
      {message && messages[message] && <p role="status" className="mt-4 border border-ink px-4 py-3 text-sm">{messages[message]}</p>}

      {email ? (
        <div className="mt-6 bg-offwhite p-4 sm:mt-8 sm:p-8">
          <p className="text-sm text-muted">เข้าสู่ระบบด้วย</p>
          <p className="mt-1 break-all font-display text-2xl">{email}</p>
          {accountRole === "admin" && (
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/admin" className="inline-block bg-ink px-6 py-3 text-sm text-ivory">
                เปิดแผงควบคุม Admin
              </Link>
              <Link href="/sell" className="inline-block border border-ink px-6 py-3 text-sm text-ink">
                เปิด Seller Studio
              </Link>
            </div>
          )}
          {accountRole === "seller" && (
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/sell" className="inline-block bg-ink px-6 py-3 text-sm text-ivory">
                จัดการสินค้า / Seller Studio
              </Link>
              <Link href="/sell/dashboard" className="inline-block border border-ink px-6 py-3 text-sm text-ink">
                ดูแดชบอร์ดผู้ขาย
              </Link>
              <Link href="/sell/store" className="inline-block border border-line px-6 py-3 text-sm text-ink">
                ตั้งค่าหน้าร้าน
              </Link>
            </div>
          )}
          {accountRole === "buyer" && (
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/products" className="inline-block bg-ink px-6 py-3 text-sm text-ivory">
                เลือกชมสินค้า
              </Link>
              <Link href="/register/seller" className="inline-block border border-ink px-6 py-3 text-sm text-ink">
                สมัครเป็นผู้ขาย
              </Link>
            </div>
          )}
          <form action={signOut}>
            <button type="submit" className={button}>ออกจากระบบ</button>
          </form>
        </div>
      ) : (
        <>
          <p className="mt-3 text-sm text-muted">
            เข้าสู่ระบบหรือสร้างบัญชีเพื่อเลือกซื้อสินค้า ติดต่อร้านค้า และจัดการรายการของคุณ
          </p>
          <div className="mt-6 grid min-w-0 gap-4 sm:mt-8 sm:gap-6 md:grid-cols-2">
            <AccountForm title="เข้าสู่ระบบ" action={signIn} submit="เข้าสู่ระบบ" />
            <AccountForm title="สมัครสมาชิก" action={signUp} submit="สร้างบัญชี" newPassword />
          </div>
          <form action={startSocialLogin} className="mt-5">
            <button name="provider" value="google" className="min-h-12 w-full border border-line bg-white px-4 py-3 text-sm text-ink">Continue with Google</button>
          </form>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm">
            <Link href="/forgot-password" className="underline underline-offset-4">ลืมรหัสผ่าน / ตั้งรหัสใหม่</Link>
            <Link href="/resend-confirmation" className="underline underline-offset-4">ยังไม่ได้ยืนยันอีเมล? ส่งอีกครั้ง</Link>
          </div>
          <div className="mt-6 flex flex-wrap gap-5 text-sm"><Link className="underline underline-offset-4" href="/register/buyer">สมัครผู้ซื้อ</Link><Link className="underline underline-offset-4" href="/register/seller">สมัครผู้ขาย</Link></div>

          <section className="mt-12 border-t border-line pt-8 sm:mt-16 sm:pt-10">
            <p className="text-[10px] font-black tracking-[0.25em] text-[#71851f]">SELL WITH LUXE MARKET</p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl">อยากนำสินค้าแบรนด์เนมมาขาย?</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
              LUXE MARKET เป็นพื้นที่ให้ผู้ขายลงประกาศสินค้าแบรนด์เนมมือสอง พร้อมข้อมูลและภาพประกอบ
              เพื่อให้ผู้ซื้อเลือกชมและติดต่อซื้อสินค้าได้ในที่เดียว
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <article className="border border-line p-4 sm:p-5">
                <p className="text-xs font-bold tracking-widest text-muted">01 / CREATE YOUR STORE</p>
                <h3 className="mt-2 font-display text-2xl">สมัครเป็นผู้ขาย</h3>
                <p className="mt-2 text-sm leading-7 text-muted">ลงทะเบียนด้วยอีเมล ระบุชื่อร้าน ชื่อผู้ติดต่อ และจังหวัด เพื่อสร้างบัญชีผู้ขาย</p>
              </article>
              <article className="border border-line p-4 sm:p-5">
                <p className="text-xs font-bold tracking-widest text-muted">02 / LIST YOUR ITEM</p>
                <h3 className="mt-2 font-display text-2xl">ลงรายละเอียดสินค้า</h3>
                <p className="mt-2 text-sm leading-7 text-muted">เพิ่มชื่อสินค้า แบรนด์ หมวดหมู่ ราคา สภาพสินค้า และรูปถ่ายจริง รวมถึงภาพตำหนิได้</p>
              </article>
              <article className="border border-line p-4 sm:p-5">
                <p className="text-xs font-bold tracking-widest text-muted">03 / MANAGE LISTINGS</p>
                <h3 className="mt-2 font-display text-2xl">จัดการหน้าร้าน</h3>
                <p className="mt-2 text-sm leading-7 text-muted">ติดตามสถานะสินค้า แก้ไขรายละเอียด และดูผลตอบรับ เช่น ยอดเข้าชม การคลิก และรายการที่ถูกบันทึก</p>
              </article>
              <article className="border border-line p-4 sm:p-5">
                <p className="text-xs font-bold tracking-widest text-muted">04 / CONNECT WITH BUYERS</p>
                <h3 className="mt-2 font-display text-2xl">พูดคุยและติดตามคำสั่งซื้อ</h3>
                <p className="mt-2 text-sm leading-7 text-muted">ใช้ระบบแชทและหน้ารายการคำสั่งซื้อเพื่อติดตามการซื้อขายในบัญชีของคุณ</p>
              </article>
            </div>
            <div className="mt-5 border-l-2 border-[#d6ff3f] bg-offwhite p-4 sm:p-5">
              <h3 className="text-sm font-bold">ก่อนลงขาย ควรเตรียมอะไร?</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-7 text-muted">
                <li>ภาพสินค้าจริงที่เห็นรายละเอียดชัดเจน</li>
                <li>ข้อมูลแบรนด์ รุ่น ราคา และสภาพตามความเป็นจริง</li>
                <li>แจ้งตำหนิ ร่องรอยการใช้งาน หรือการซ่อมแซมอย่างตรงไปตรงมา</li>
              </ul>
            </div>
            <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              <Link href="/register/seller" className="inline-flex min-h-12 items-center justify-center bg-ink px-6 py-3 text-sm text-ivory hover:bg-charcoal">เริ่มสมัครเป็นผู้ขาย ↗</Link>
              <Link href="/sell" className="text-sm underline underline-offset-4">ดูหน้าลงขายสินค้า</Link>
            </div>
            <p className="mt-4 text-xs leading-6 text-muted">
              หมายเหตุ: สถานะสินค้าและขั้นตอนการซื้อขายให้ยึดตามข้อมูลที่แสดงในระบบของแต่ละรายการ
              กรุณาตรวจสอบรายละเอียดและเงื่อนไขก่อนยืนยันการซื้อขาย
            </p>
          </section>
        </>
      )}
    </section>
  );
}
