"use client";

// หน้าเดียว: ตลาดอยู่ด้านหลัง ทุกอย่างเปิดเป็น Drawer / Sheet / Modal
import Link from "next/link";
import { useEffect, useState, type ChangeEvent } from "react";
import { Admin } from "./Admin";
import { Banner } from "./Banner";
import { BuyerForm } from "./BuyerForm";
import { Chat } from "./Chat";
import { Detail } from "./Detail";
import { FilterPanel } from "./FilterPanel";
import { applyFilters, noFilters, type Filters } from "./filters";
import { KycForm } from "./KycForm";
import { Market } from "./Market";
import { Mine } from "./Mine";
import { Orders } from "./Orders";
import { SellForm } from "./SellForm";
import { Sheet } from "./Sheet";
import { Stage } from "./Stage";
import { Vault } from "./Vault";
import { autoRelease, baht, load, myScore, save, scoreParts, tier, type Db, type Listing } from "./store";
import { card, primary, secondary } from "./ui";

const tabs = [["profile", "โปรไฟล์ & KYC"], ["orders", "คำสั่งซื้อ & Escrow"], ["mine", "ประกาศของฉัน"], ["vault", "Vault"], ["admin", "Demo Admin"]];

export function DemoApp() {
  const [db, setDb] = useState<Db | null>(null);
  const [sheet, setSheet] = useState("");
  const [tab, setTab] = useState("profile");
  const [itemId, setItemId] = useState("");
  const [notice, setNotice] = useState("");
  const [filters, setFilters] = useState<Filters>(noFilters);
  useEffect(() => setDb(load()), []);
  if (!db) return <p className="py-24 text-center">กำลังโหลด...</p>;

  const update = (next: Db) => {
    const value = autoRelease(next);
    const ok = save(value);
    if (ok) setDb(value);
    setNotice(ok ? "" : "บันทึกไม่ได้ พื้นที่เบราว์เซอร์เต็มหรือถูกปิดไว้");
    return ok;
  };
  const account = (name: string) => { setTab(name); setSheet("account"); };
  const open = (id: string) => { setItemId(id); setSheet("item"); };
  const chat = (id: string) => { setItemId(id); setSheet("chat"); };
  const close = () => setSheet("");

  const live = db.listings.filter((l: Listing) => l.status === "approved" && !db.banned.includes(l.seller)
    && !db.orders.some((o) => o.listingId === l.id && o.status !== "refunded"));
  const featured = live[0];
  const item = db.listings.find((l: Listing) => l.id === itemId);
  const shown = applyFilters(db, live, filters);
  const toggleSave = (id: string) => update({ ...db, saved: db.saved.includes(id) ? db.saved.filter((x: string) => x !== id) : [...db.saved, id] });
  const toCatalog = () => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  const bar: [string, () => void][] = [
    ["สำรวจ", () => { setFilters(noFilters); window.scrollTo({ top: 0, behavior: "smooth" }); }],
    ["ค้นหา/กรอง", () => setSheet("filter")],
    ["+ ลงขาย", () => setSheet("sell")],
    [`บันทึกไว้ (${db.saved.length})`, () => account("vault")],
    ["บัญชี", () => account("profile")],
  ];
  const alert = notice && <p role="alert" className="mb-3 border border-alert p-3 text-sm text-alert">{notice}</p>;

  return (
    <div className="demo-root pb-24 md:pb-8">
      <div className="sticky top-0 z-30 border-b border-line bg-ivory">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <Link href="/" className="font-display text-xl tracking-[0.3em]">MAISON</Link>
          <input type="search" aria-label="ค้นหา" placeholder="ค้นแบรนด์ รุ่น หรือ BTS/MRT" value={filters.q}
            onChange={(e: ChangeEvent<HTMLInputElement>) => { setFilters({ ...filters, q: e.target.value }); }}
            onKeyDown={(e: { key: string }) => { if (e.key === "Enter") toCatalog(); }}
            className="order-last w-full min-w-0 border border-line bg-white px-3 py-2 text-base md:order-none md:w-auto md:flex-1" />
          <button type="button" className={`${primary} ml-auto hidden md:block`} onClick={() => setSheet("sell")}>ลงขาย</button>
          <button type="button" className={`${secondary} ml-auto md:ml-0`} onClick={() => account("profile")}>บัญชี{db.alerts.length > 0 ? ` (${db.alerts.length})` : ""}</button>
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-4 pt-4">
        <p className="text-xs text-warning">โหมดทดลอง (Mock): ข้อมูลอยู่ในเบราว์เซอร์นี้เท่านั้น ห้ามใส่ข้อมูลส่วนตัวจริง</p>
        {!sheet && alert}
        <div className="mt-3 grid items-center gap-6 md:grid-cols-[3fr_2fr]">
          <Banner slides={db.banners} />
          {featured && !sheet && <Stage key={featured.id} photos={featured.photos} title={featured.title} tag={`${featured.brand} · ${baht(featured.price)}`} />}
        </div>
        <div id="catalog" className="mt-8 flex scroll-mt-28 flex-wrap items-center gap-2 border-t border-line pt-4">
          <button type="button" className={secondary} onClick={() => setSheet("filter")}>ตัวกรอง</button>
          {JSON.stringify(filters) !== JSON.stringify(noFilters) && <button type="button" className="cursor-pointer px-2 text-sm underline" onClick={() => setFilters(noFilters)}>ล้างตัวกรอง</button>}
        </div>
        <div className="mt-4"><Market db={db} shown={shown} toggleSave={toggleSave} open={open} /></div>
      </section>

      <nav aria-label="เมนูล่าง" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] text-[11px] md:hidden">
        {bar.map(([label, run]) => <button key={label} type="button" onClick={run} className="min-h-14 cursor-pointer px-1">{label}</button>)}
      </nav>

      {sheet === "filter" && (
        <Sheet title="ตัวกรอง" kind="bottom" onClose={close}>
          <FilterPanel live={live} value={filters} change={setFilters} done={() => { close(); toCatalog(); }} count={shown.length} />
        </Sheet>
      )}
      {sheet === "item" && item && (
        <Sheet title={`${item.brand} · ${item.title}`} kind="modal" onClose={close}>
          {alert}
          <Detail key={item.id} db={db} item={item} update={update} ordered={() => account("orders")} register={() => account("profile")} chat={() => setSheet("chat")} />
        </Sheet>
      )}
      {sheet === "chat" && item && (
        <Sheet title={`แชท: ${item.brand}`} kind="drawer" onClose={close}>
          {alert}
          <Chat db={db} item={item} update={update} />
        </Sheet>
      )}
      {sheet === "sell" && (
        <Sheet title="ลงขาย" kind="drawer" onClose={close}>
          {alert}
          <SellForm db={db} update={update} done={() => account("mine")} verify={() => account("profile")} />
        </Sheet>
      )}
      {sheet === "account" && (
        <Sheet title="บัญชีของฉัน" kind="drawer" onClose={close}>
          {alert}
          <nav aria-label="แท็บบัญชี" className="flex gap-2 overflow-x-auto">
            {tabs.map(([key, label]) => (
              <button key={key} type="button" aria-current={tab === key} onClick={() => setTab(key)} className={`shrink-0 cursor-pointer border px-3 text-sm ${tab === key ? "border-ink bg-ink text-ivory" : "border-line"}`}>{label}</button>
            ))}
          </nav>
          <div key={tab} className="fade-in mt-4 space-y-4">
            {tab === "profile" && (
              <>
                <div className={card}>
                  <p>เครดิตสกอร์ผู้ขาย <b>{myScore(db)}/100</b> · {tier(myScore(db))}</p>
                  {scoreParts(db).map((p) => <label key={p.label} className="mt-2 block text-muted">{p.label} {p.value}/{p.max}<meter min={0} max={p.max} value={p.value} className="w-full" /></label>)}
                </div>
                <h3 className="font-display text-2xl">ผู้ซื้อ</h3>
                <BuyerForm db={db} update={update} />
                <h3 className="font-display text-2xl">ผู้ขาย</h3>
                <KycForm db={db} update={update} />
              </>
            )}
            {tab === "orders" && <Orders db={db} update={update} open={open} chat={chat} />}
            {tab === "mine" && <Mine db={db} update={update} chat={chat} />}
            {tab === "vault" && <Vault db={db} update={update} open={open} />}
            {tab === "admin" && <Admin db={db} update={update} />}
          </div>
        </Sheet>
      )}
    </div>
  );
}
