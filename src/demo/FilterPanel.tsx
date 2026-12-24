"use client";

import type { Filters } from "./filters";
import { noFilters, priceRanges } from "./filters";
import type { Listing } from "./store";
import { primary, secondary } from "./ui";

function Chip({ on, label, toggle }: { on: boolean; label: string; toggle: () => void }) {
  return <button type="button" aria-pressed={on} onClick={toggle} className={`shrink-0 cursor-pointer rounded-full border px-4 text-sm ${on ? "border-ink bg-ink text-ivory" : "border-line bg-ivory"}`}>{label}</button>;
}

export function FilterPanel({ live, value, change, done, count }: { live: Listing[]; value: Filters; change: (next: Filters) => void; done: () => void; count: number }) {
  const brands = Array.from(new Set(live.map((l: Listing) => l.brand))).sort() as string[];
  const sizes = Array.from(new Set(live.flatMap((l: Listing) => (l.size ? [l.size] : [])))).sort() as string[];
  const row = (title: string, key: "category" | "brand" | "size" | "price", options: [string, string][]) => options.length > 0 && (
    <div>
      <p className="mb-2 text-sm text-muted">{title}</p>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {options.map(([v, label]) => <Chip key={v} label={label} on={value[key] === v} toggle={() => change({ ...value, [key]: value[key] === v ? "" : v })} />)}
      </div>
    </div>
  );
  const flag = (key: "meetup" | "fullSet" | "trusted", label: string) => <Chip label={label} on={value[key]} toggle={() => change({ ...value, [key]: !value[key] })} />;

  return (
    <div className="space-y-4">
      {row("หมวด", "category", [["bags", "กระเป๋า"], ["shoes", "รองเท้า"]])}
      {row("แบรนด์", "brand", brands.map((b): [string, string] => [b, b]))}
      {row("ไซส์", "size", sizes.map((s): [string, string] => [s, s]))}
      {row("ราคา", "price", Object.entries(priceRanges).map(([k, r]): [string, string] => [k, r.label]))}
      <div className="flex flex-wrap gap-2">{flag("meetup", "นัดรับ BTS/MRT")}{flag("fullSet", "Full Set")}{flag("trusted", "ผู้ขายเครดิต 80+")}</div>
      <div className="flex flex-wrap gap-3 border-t border-line pt-4">
        <button type="button" className={primary} onClick={done}>ดู {count} รายการ</button>
        <button type="button" className={secondary} onClick={() => change(noFilters)}>ล้างตัวกรอง</button>
      </div>
    </div>
  );
}
