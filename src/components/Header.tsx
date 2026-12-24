import Link from "next/link";

const links = [
  { href: "/products", label: "เลือกชม" },
  { href: "/category/bags", label: "กระเป๋า" },
  { href: "/category/shoes", label: "รองเท้า" },
  { href: "/category/watches", label: "นาฬิกา" },
  { href: "/sell", label: "ลงขาย" },
  { href: "/chat", label: "แชท" },
  { href: "/login", label: "บัญชี" },
  { href: "/demo", label: "ทดลอง" },
];

export function Header() {
  return (
    <header className="border-b border-line">
      <p className="bg-ink px-4 py-2 text-center text-xs text-ivory">เว็บไซต์ต้นแบบ อยู่ระหว่างทดสอบ</p>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <Link href="/" className="font-display text-2xl tracking-[0.3em]">MAISON</Link>
        <nav aria-label="เมนูหลัก" className="hidden gap-8 text-sm md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="underline-offset-8 hover:underline">{l.label}</Link>
          ))}
        </nav>
        <details className="relative md:hidden">
          <summary className="cursor-pointer list-none text-sm">เมนู</summary>
          <nav aria-label="เมนูมือถือ" className="absolute right-0 z-10 mt-3 flex w-48 flex-col border border-line bg-ivory p-2 text-sm">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="px-3 py-3">{l.label}</Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
