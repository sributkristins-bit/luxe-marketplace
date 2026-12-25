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
  { href: "/wishlist", label: "WISHLIST" },
  { href: "/saved-searches", label: "SAVED" },
  { href: "/notifications", label: "ALERTS" },
  { href: "/login", label: "ACCOUNT" },
];

export async function Header() {
  const { supabase, userId, accountRole, isAdmin } = await getAdminContext();
  let unreadCount = 0;

  if (supabase && userId) {
    const { count } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("is_read", false);
    unreadCount = count ?? 0;
  }

  const visibleLinks = [...links];
  if (accountRole === "seller") {
    visibleLinks.splice(6, 0, { href: "/sell/dashboard", label: "SELLER STUDIO" });
  }
  if (isAdmin) visibleLinks.push({ href: "/admin", label: "ADMIN" });

  return (
    <header className="border-b-2 border-black bg-[#faf9f6] text-black">
      <div className="flex items-center justify-between gap-3 bg-[#d6ff3f] px-4 py-2 text-[9px] font-black tracking-[0.2em] sm:px-6 sm:text-[10px]">
        <span>PRE-LOVED IS THE NEW LUXE ✳</span>
        <span className="hidden sm:inline">FIND IT. LOVE IT. PASS IT ON. ↗</span>
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-3 sm:gap-4 sm:px-6 sm:py-4 lg:px-8">
        <Link href="/" className="whitespace-nowrap text-[1.15rem] font-black tracking-[-0.08em] sm:text-2xl">
          LUXE<span className="text-[#8aa51e]">.</span>MARKET
        </Link>
        <nav aria-label="เมนูหลัก" className="hidden flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-bold tracking-[0.1em] xl:flex">
          {visibleLinks.map((link) => (
            <Link key={link.href} href={link.href} className="inline-flex items-center gap-1.5 transition hover:text-[#8aa51e]">
              {link.label}
              {link.href === "/notifications" && unreadCount > 0 && (
                <span aria-label={`${unreadCount} รายการยังไม่อ่าน`} className="inline-flex min-w-4 items-center justify-center rounded-full bg-[#d6ff3f] px-1.5 py-0.5 text-[9px] leading-none text-black">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <details className="relative z-50 shrink-0 xl:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center border-2 border-black px-3 py-2 text-xs font-black">MENU +</summary>
          <nav aria-label="เมนูมือถือ" className="absolute right-0 z-50 mt-2 flex max-h-[min(72dvh,34rem)] w-[min(18rem,calc(100vw-1.5rem))] flex-col overflow-y-auto overscroll-contain border-2 border-black bg-[#faf9f6] p-2 text-xs font-bold shadow-xl">
            {visibleLinks.map((link) => (
              <Link key={link.href} href={link.href} className="flex min-h-11 items-center justify-between gap-3 px-3 py-3 transition hover:bg-[#d6ff3f]">
                <span>{link.label}</span>
                {link.href === "/notifications" && unreadCount > 0 && (
                  <span aria-label={`${unreadCount} รายการยังไม่อ่าน`} className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#d6ff3f] px-2 py-1 text-[10px] leading-none text-black">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
