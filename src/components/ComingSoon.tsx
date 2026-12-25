import Link from "next/link";

export function ComingSoon({ title }: { title: string }) {
  return (
    <section className="mx-auto max-w-xl px-4 py-32 text-center">
      <h1 className="font-display text-4xl">{title}</h1>
      <p className="mt-4 text-muted">หน้านี้ยังไม่ได้พัฒนา (Mock) จะทำในขั้นถัดไป</p>
      <Link href="/" className="mt-8 inline-block border border-ink px-8 py-3 text-sm">กลับหน้าแรก</Link>
    </section>
  );
}
