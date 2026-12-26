"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type MenuLink = { href: string; label: string };

export function MobileMenu({ links, unreadCount = 0 }: { links: MenuLink[]; unreadCount?: number }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const closeWhenOutside = (event: Event) => {
      const target = event.target;
      if (target instanceof Node && !menuRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    // Capture-phase handlers run before child components can stop propagation.
    document.addEventListener("pointerdown", closeWhenOutside, true);
    document.addEventListener("click", closeWhenOutside, true);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", closeWhenOutside, true);
      document.removeEventListener("click", closeWhenOutside, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const groups = [
    { title: "DISCOVER", links: links.filter((link) => ["/products", "/brands", "/category/bags", "/category/shoes", "/category/watches"].includes(link.href)) },
    { title: "SELL", links: links.filter((link) => ["/sell", "/sell/dashboard"].includes(link.href)) },
    { title: "YOUR ACCOUNT", links: links.filter((link) => ["/chat", "/transactions", "/wishlist", "/saved-searches", "/notifications", "/login", "/admin"].includes(link.href)) },
  ];
  const groupedHrefs = new Set(groups.flatMap((group) => group.links.map((link) => link.href)));
  const otherLinks = links.filter((link) => !groupedHrefs.has(link.href));
  if (otherLinks.length) groups[2].links.push(...otherLinks);

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="ปิดเมนู"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 cursor-default bg-black/20 xl:hidden"
        />
      )}
      <div ref={menuRef} className="relative z-50 shrink-0 xl:hidden">
        <button
          type="button"
          aria-label={open ? "ปิดเมนู" : "เปิดเมนู"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen((current) => !current)}
          className="flex min-h-11 items-center border-2 border-black px-3 py-2 text-xs font-black transition hover:bg-[#d6ff3f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          {open ? "CLOSE ×" : "MENU +"}
        </button>
        {open && (
          <nav
            id="mobile-navigation"
            aria-label="เมนูมือถือ"
            className="absolute right-0 z-50 mt-2 max-h-[min(76dvh,38rem)] w-[min(21rem,calc(100vw-1.5rem))] overflow-y-auto overscroll-contain border-2 border-black bg-[#faf9f6] p-4 shadow-xl sm:p-5"
          >
            {groups.filter((group) => group.links.length > 0).map((group, index) => (
              <section key={group.title} className={index === 0 ? "" : "mt-4 border-t border-black/15 pt-4"}>
                <h2 className="mb-2 text-[9px] font-semibold tracking-[0.2em] text-black/45">{group.title}</h2>
                <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                  {group.links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="flex min-h-10 items-center justify-between gap-2 px-2 py-2 text-[11px] font-bold transition hover:bg-[#d6ff3f] focus-visible:bg-[#d6ff3f] focus-visible:outline-none"
                    >
                      <span>{link.label}</span>
                      {link.href === "/notifications" && unreadCount > 0 && (
                        <span aria-label={`${unreadCount} รายการยังไม่อ่าน`} className="inline-flex min-w-5 items-center justify-center bg-[#d6ff3f] px-1.5 py-1 text-[9px] leading-none text-black">
                          {unreadCount > 99 ? "99+" : unreadCount}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </nav>
        )}
      </div>
    </>
  );
}
