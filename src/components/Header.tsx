import Link from "next/link";
import { getAdminContext } from "@/lib/admin";

const links = [
  { href: "/products", label: "SHOP" },
  { href: "/brands", label: "BRANDS" },
  { href: "/category/bags", label: "BAGS" },
  { href: "/category/shoes", label: "SHOES" },
  { href: "/sell", label: "SELL" },
  { href: "/chat", label: "CHAT" },
  { href: "/transactions", label: "ORDERS" },
  { href: "/wishlist", label: "SAVED" },
  { href: "/notifications", label: "ALERTS" },
  { href: "/login", label: "ACCOUNT" },
];

export async function Header() {
  const { supabase, userId, accountRole, isAdmin } = await getAdminContext();
  let unreadCount = 0;
  if (supabase && userId) {
    const { count } = await supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("is_read", false);
    unreadCount = count ?? 0;
  }
  const visibleLinks = [...links];
  if (accountRole === "seller") visibleLinks.splice(5, 0, { href: "/sell/dashboard", label: "STUDIO" });
  if (isAdmin) visibleLinks.push({ href: "/admin", label: "ADMIN" });

  return (
    <header className="relative z-40 border-b border-black/10 bg-[#fbfbfa] text-[#171717]">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-5 px-4 py-4 sm:px-8 md:px-12">
        <Link href="/" className="shrink-0 text-[1.2rem] font-semibold tracking-[-0.09em] sm:text-[1.55rem]">LUXE<span className="text-[#a7c900]">.</span>MARKET</Link>
        <nav aria-label="เมนูหลัก" className="hidden items-center gap-5 lg:flex xl:gap-7">
          {visibleLinks.map((link) => <Link key={link.href} href={link.href} className="inline-flex items-center gap-1.5 text-[9px] font-semibold tracking-[0.14em] text-[#555] transition hover:text-black">
            {link.label}
            {link.href === "/notifications" && unreadCount > 0 && <span aria-label={`${unreadCount} รายการยังไม่อ่าน`} className="inline-flex min-w-4 items-center justify-center rounded-full bg-[#d6ff3f] px-1.5 py-0.5 text-[9px] text-black">{unreadCount > 99 ? "99+" : unreadCount}</span>}
          </Link>)}
        </nav>
        <details className="relative shrink-0 lg:hidden">
          <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 text-[10px] font-semibold tracking-[0.14em]">MENU <span className="text-lg">+</span></summary>
          <nav aria-label="เมนูมือถือ" className="absolute right-0 top-full z-50 mt-3 flex max-h-[min(72dvh,34rem)] w-[min(18rem,calc(100vw-2rem))] flex-col overflow-y-auto border border-black/10 bg-[#fbfbfa] p-2 text-xs shadow-xl">
            {visibleLinks.map((link) => <Link key={link.href} href={link.href} className="flex min-h-11 items-center justify-between border-b border-black/5 px-3 py-3 font-medium tracking-wide transition hover:bg-[#f0f0ed]"><span>{link.label}</span>{link.href === "/notifications" && unreadCount > 0 && <span className="rounded-full bg-[#d6ff3f] px-2 py-1 text-[10px]">{unreadCount > 99 ? "99+" : unreadCount}</span>}</Link>)}
          </nav>
        </details>
      </div>
    </header>
  );
}
