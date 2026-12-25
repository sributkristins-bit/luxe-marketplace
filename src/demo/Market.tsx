"use client";

import { type PointerEvent as ReactPointerEvent } from "react";
import { baht, scoreOf, type Db, type Listing } from "./store";

// การ์ดเอียงเบา ๆ ตามเมาส์
const tilt = (e: ReactPointerEvent<HTMLButtonElement>) => {
  if (e.pointerType !== "mouse") return;
  const box = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width - 0.5;
  const y = (e.clientY - box.top) / box.height - 0.5;
  e.currentTarget.style.transform = `perspective(700px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-3px)`;
};
const flat = (e: ReactPointerEvent<HTMLButtonElement>) => { e.currentTarget.style.transform = ""; };

export function Market({ db, shown, open, toggleSave }: { db: Db; shown: Listing[]; open: (id: string) => void; toggleSave: (id: string) => void }) {
  if (!shown.length) return <p role="status" className="py-16 text-center text-muted">ไม่พบสินค้า ลองล้างตัวกรอง</p>;
  return (
    <>
      <p role="status" className="text-sm text-muted">{shown.length} รายการ</p>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((l: Listing) => {
          // การ์ดโชว์แค่ รูป ชื่อ ราคา และป้ายไม่เกิน 2 ป้าย
          const badges = [scoreOf(db, l) >= 80 ? "Verified" : "", l.fullSet ? "Full Set" : ""].filter(Boolean);
          const saved = db.saved.includes(l.id);
          return (
            <li key={l.id} className="reveal relative">
              <button type="button" onClick={() => open(l.id)} onPointerMove={tilt} onPointerLeave={flat} className="tilt block w-full cursor-pointer text-left">
                <span className="block bg-offwhite p-3"><img src={l.photos[0]?.src} alt={l.title} className="aspect-[4/5] w-full object-contain" /></span>
                <span className="mt-3 block font-display text-xl">{l.brand}</span>
                <span className="block truncate text-sm text-muted">{l.title}</span>
                <span className="mt-1 block text-sm font-medium">{baht(l.price)}</span>
                <span className="mt-2 flex min-h-5 gap-2 text-[11px]">
                  {badges.map((b) => <span key={b} className={`border px-2 ${b === "Verified" ? "border-verified text-verified" : "border-line text-muted"}`}>{b}</span>)}
                </span>
              </button>
              <button type="button" aria-pressed={saved} aria-label={`บันทึก ${l.brand} ${l.title}`} onClick={() => toggleSave(l.id)} className="absolute right-2 top-2 w-11 cursor-pointer rounded-full bg-ivory/90 text-lg">{saved ? "♥" : "♡"}</button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
