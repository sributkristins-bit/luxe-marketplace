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
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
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
          className="absolute right-0 z-50 mt-2 flex max-h-[min(72dvh,34rem)] w-[min(18rem,calc(100vw-1.5rem))] flex-col overflow-y-auto overscroll-contain border-2 border-black bg-[#faf9f6] p-2 text-xs font-bold shadow-xl"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center justify-between gap-3 px-3 py-3 transition hover:bg-[#d6ff3f] focus-visible:bg-[#d6ff3f] focus-visible:outline-none"
            >
              <span>{link.label}</span>
              {link.href === "/notifications" && unreadCount > 0 && (
                <span aria-label={`${unreadCount} รายการยังไม่อ่าน`} className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#d6ff3f] px-2 py-1 text-[10px] leading-none text-black">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
