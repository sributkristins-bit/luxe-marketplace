// ตัวเชื่อม Supabase (ใช้ฝั่งเซิร์ฟเวอร์ อ่านข้อมูลสาธารณะเท่านั้น)
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (Boolean(url) !== Boolean(key)) {
  throw new Error("ตั้งค่า .env.local ไม่ครบ: ต้องมีทั้ง URL และ publishable key");
}

/** เป็น null เมื่อยังไม่ได้ตั้งค่า เว็บจะใช้ Mock แทน */
export const supabase = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
