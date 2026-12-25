import type { Db, Listing } from "./store";
import { scoreOf } from "./store";

export interface Filters { q: string; category: string; brand: string; size: string; price: string; meetup: boolean; fullSet: boolean; trusted: boolean; savedOnly: boolean }
export const noFilters: Filters = { q: "", category: "", brand: "", size: "", price: "", meetup: false, fullSet: false, trusted: false, savedOnly: false };
export const priceRanges: Record<string, { label: string; min: number; max: number }> = {
  a: { label: "ไม่เกิน ฿10,000", min: 0, max: 10000 },
  b: { label: "฿10,000-50,000", min: 10000, max: 50000 },
  c: { label: "฿50,000 ขึ้นไป", min: 50000, max: Infinity },
};

export function applyFilters(db: Db, live: Listing[], f: Filters): Listing[] {
  const range = priceRanges[f.price];
  const q = f.q.trim().toLowerCase();
  return live.filter((l: Listing) =>
    (!f.category || l.category === f.category) && (!f.brand || l.brand === f.brand) && (!f.size || l.size === f.size)
    && (!range || (l.price >= range.min && l.price <= range.max))
    && `${l.brand} ${l.title} ${l.province} ${l.district} ${l.shipping.join(" ")}`.toLowerCase().includes(q)
    && (!f.meetup || l.shipping.some((s) => s.startsWith("นัดรับ") && /BTS|MRT/i.test(s)))
    && (!f.fullSet || l.fullSet) && (!f.trusted || scoreOf(db, l) >= 80)
    && (!f.savedOnly || db.saved.includes(l.id)));
}
