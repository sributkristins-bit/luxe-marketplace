// ตัวเชื่อม Supabase สำหรับการเข้าสู่ระบบ (เก็บ session ใน cookie)
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/** คืนค่า null เมื่อยังไม่ได้ตั้งค่า .env.local */
export async function createAuthClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;

  const store = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list: { name: string; value: string; options: object }[]) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // หน้า Server Component เขียน cookie ไม่ได้ ให้ src/proxy.ts ต่ออายุแทน
        }
      },
    },
  });
}
