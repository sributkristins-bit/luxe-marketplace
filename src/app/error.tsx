"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="mx-auto max-w-xl px-4 py-32 text-center">
      <h1 className="font-display text-4xl">เกิดข้อผิดพลาด</h1>
      <p className="mt-4 text-sm text-muted">โหลดหน้านี้ไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่</p>
      <button type="button" onClick={reset} className="mt-8 cursor-pointer bg-ink px-8 py-4 text-sm text-ivory">ลองใหม่</button>
    </section>
  );
}
