import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl px-4 py-32 text-center">
      <h1 className="font-display text-4xl">ไม่พบหน้าที่ต้องการ</h1>
      <p className="mt-4 text-muted">สินค้า หมวดหมู่ หรือผู้ขายนี้อาจไม่มีอยู่</p>
      <Link href="/products" className="mt-8 inline-block border border-ink px-8 py-3 text-sm">เลือกชมสินค้า</Link>
    </section>
  );
}
