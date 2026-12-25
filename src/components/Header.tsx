import Link from "next/link";
import { getAdminContext } from "@/lib/admin";

const links = [
  { href: "/products", label: "SHOP ALL" },
  { href: "/brands", label: "BRANDS" },
  { href: "/category/bags", label: "BAGS" },
  { href: "/category/shoes", label: "SHOES" },
  { href: "/category/watches", label: "WATCHES" },
  { href: "/sell", label: "SELL WITH US" },
  { href: "/chat", label: "CHAT" },
  { href: "/transactions", label: "ORDERS" },
  { href: "/login", label: "ACCOUNT" },
  { href: "/wishlist", label: "WISHLIST" },
  { href: "/notifications", label: "ALERTS" },
];

export async function Header() {
  const { isAdmin } = await getAdminContext();
  const visibleLinks = isAdmin ? [...links, { href: "/admin", label: "ADMIN" }] : links;

  return (
    <header className="border-b-2 border-black bg-[#faf9f6] text-black">
      <div className="flex items-center justify-between gap-3 bg-[#d6ff3f] px-4 py-2 text-[9px] font-black tracking-[0.2em] sm:px-6 sm:text-[10px]"><span>PRE-LOVED IS THE NEW LUXE ✳</span><span className="hidden sm:inline">FIND IT. LOVE IT. PASS IT ON. ↗</span></div>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-3 sm:gap-4 sm:px-6 sm:py-4 lg:px-8">
        <Link href="/" className="whitespace-nowrap text-[1.15rem] font-black tracking-[-0.08em] sm:text-2xl">LUXE<span className="text-[#8aa51e]">.</span>MARKET</Link>
        <nav aria-label="เมนูหลัก" className="hidden flex-wrap items-center gap-x-5 gap-y-2 text-[10px] font-bold tracking-[0.12em] xl:flex">
          {visibleLinks.map((link) => <Link key={link.href} href={link.href} className="transition hover:text-[#8aa51e]">{link.label}</Link>)}
        </nav>
        <details className="relative z-50 shrink-0 xl:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center border-2 border-black px-3 py-2 text-xs font-black">MENU +</summary>
          <nav aria-label="เมนูมือถือ" className="absolute right-0 z-50 mt-2 flex max-h-[min(72dvh,34rem)] w-[min(18rem,calc(100vw-1.5rem))] flex-col overflow-y-auto overscroll-contain border-2 border-black bg-[#faf9f6] p-2 text-xs font-bold shadow-xl">
            {visibleLinks.map((link) => <Link key={link.href} href={link.href} className="flex min-h-11 items-center px-3 py-3 transition hover:bg-[#d6ff3f]">{link.label} ↗</Link>)}
          </nav>
        </details>
      </div>
    </header>
  );
}
