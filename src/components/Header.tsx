import Link from "next/link";
import { getAdminContext } from "@/lib/admin";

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
];

export async function Header() {
  const { isAdmin } = await getAdminContext();
  const visibleLinks = isAdmin ? [...links, { href: "/admin", label: "แอดมิน" }] : links;

  return (
    <header className="border-b border-line">
      <p className="bg-ink px-4 py-2 text-center text-[10px] tracking-[0.2em] text-ivory">CURATED PRE-OWNED · THOUGHTFULLY PASSED ON</p>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:py-5">
        <Link href="/" className="whitespace-nowrap font-display text-lg tracking-[0.16em] sm:text-2xl sm:tracking-[0.3em]">LUXE MARKET</Link>
        <nav aria-label="เมนูหลัก" className="hidden flex-wrap gap-x-4 gap-y-2 text-xs xl:gap-x-5 xl:text-sm lg:flex">
          {visibleLinks.map((link) => <Link key={link.href} href={link.href} className="underline-offset-8 hover:underline">{link.label}</Link>)}
        </nav>
        <details className="relative lg:hidden">
          <summary className="cursor-pointer list-none text-sm">เมนู</summary>
          <nav aria-label="เมนูมือถือ" className="absolute right-0 z-10 mt-3 flex w-48 flex-col border border-line bg-ivory p-2 text-sm">
            {visibleLinks.map((link) => <Link key={link.href} href={link.href} className="px-3 py-3">{link.label}</Link>)}
          </nav>
        </details>
      </div>
    </header>
  );
}
