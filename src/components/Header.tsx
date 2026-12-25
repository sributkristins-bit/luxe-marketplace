import Link from "next/link";

const links = [
  { href: "/products", label: "เลือกชมสินค้า" },
  { href: "/brands", label: "เลือกชมแบรนด์" },
  { href: "/category/bags", label: "กระเป๋า" },
  { href: "/category/shoes", label: "รองเท้า" },
  { href: "/category/watches", label: "นาฬิกา" },
  { href: "/sell", label: "ลงขาย" },
  { href: "/chat", label: "แชท" },
  { href: "/transactions", label: "ซื้อขาย" },
  { href: "/login", label: "บัญชี" },
  { href: "/demo", label: "ทดลอง" },
];

export function Header() {
  return (
    <header className="border-b border-line">
      <p className="bg-ink px-4 py-2 text-center text-xs text-ivory">เว็บไซต์ต้นแบบ อยู่ระหว่างทดสอบ</p>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:py-5">
        <Link href="/" className="whitespace-nowrap font-display text-lg tracking-[0.16em] sm:text-2xl sm:tracking-[0.3em]">LUXE MARKET</Link>
        <nav aria-label="เมนูหลัก" className="hidden flex-wrap gap-x-4 gap-y-2 text-xs xl:gap-x-5 xl:text-sm lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="underline-offset-8 hover:underline">{l.label}</Link>
          ))}
        </nav>
        <details className="relative lg:hidden">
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
