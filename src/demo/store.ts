// ข้อมูลโหมดทดลองทั้งหมด อยู่ในเบราว์เซอร์นี้เท่านั้น ไม่ส่งขึ้นเซิร์ฟเวอร์
import { art } from "./art";

export type Review = "pending" | "approved" | "rejected";
export type Category = "bags" | "shoes";
export type View = "front" | "side" | "back" | "detail";
export type OrderStatus = "awaiting_payment" | "held" | "shipped" | "center" | "delivered" | "released" | "disputed" | "refunded";

export interface Photo { label: string; src: string; view: View }
export interface Buyer { name: string; contact: string; channel: string; full: boolean; fullStatus?: Review }
export interface Kyc { name: string; idLast4: string; phone: string; bank: string; accountLast4: string; contact: string; idImage: string; selfie: string; status: Review }
export interface Listing {
  id: string; category: Category; score?: number; size?: string; brand: string; title: string; price: number; minOffer: number;
  year: string; serial: string; grade: string; defects: string; province: string; district: string; shipping: string[];
  fullSet: boolean; check: boolean; photos: Photo[]; seller: string; status: Review; certId?: string;
  provenance: { at: number; event: string }[];
}
export interface Order {
  id: string; listingId: string; title: string; price: number; shipping: string; viaCenter: boolean; status: OrderStatus;
  feeRate: number; selling: boolean; paidAt?: number; shippedAt?: number; deliveredAt?: number; stars?: number;
  checks: number[]; relisted?: boolean; disputeReason?: string;
}
export interface Offer { id: string; listingId: string; title: string; amount: number; counter?: number; status: "pending" | "countered" | "accepted" | "declined" | "used"; at: number }
export interface Message { id: string; listingId: string; from: "buyer" | "seller"; text: string; image?: string; at: number }
export interface Report { id: string; listingId: string; title: string; reason: string }
export interface Banner { id: string; title: string; subtitle: string }
export interface Db {
  buyer: Buyer | null; kyc: Kyc | null; listings: Listing[]; orders: Order[]; offers: Offer[]; messages: Message[];
  reports: Report[]; banned: string[]; saved: string[]; follows: string[]; alerts: { id: string; listingId: string; text: string }[];
  banners: Banner[]; audit: { at: number; text: string }[]; scoreAdjust: number;
}

export const grades = ["Like New", "Very Good", "Good", "Fair"];
export const HOUR = 3600000;
/** ยอดตั้งแต่นี้ หรือเลือกนัดรับ ผู้ซื้อต้องยืนยันตัวตนเต็มรูปแบบ */
export const FULL_KYC_FROM = 50000;
export const baht = (n: number) => `฿${n.toLocaleString("en-US")}`;
export const uid = () => Math.random().toString(36).slice(2, 10);
export const when = (at: number) => new Date(at).toLocaleString("th-TH", { dateStyle: "short", timeStyle: "short" });

export const slotsFor: Record<Category, { label: string; view: View }[]> = {
  bags: [
    { label: "ด้านหน้า-หลัง คู่ป้ายชื่อผู้ขายและวันที่", view: "front" },
    { label: "ด้านข้าง ก้น และมุมทั้ง 4", view: "side" },
    { label: "หัวซิปและรางซิป", view: "detail" },
    { label: "ขอบยาแนวและฝีเข็ม", view: "detail" },
    { label: "สาย ตะขอ และอะไหล่", view: "detail" },
    { label: "แท็กใน / Date Code / Serial / Microchip", view: "detail" },
    { label: "อุปกรณ์ Full Set", view: "detail" },
  ],
  shoes: [
    { label: "ทั้งคู่ด้านหน้า-ข้าง คู่ป้ายชื่อผู้ขายและวันที่", view: "front" },
    { label: "พื้นล่าง Outsole และส้น", view: "back" },
    { label: "พื้นใน Insole Stamp", view: "detail" },
    { label: "ป้ายไซส์ / รหัส", view: "detail" },
    { label: "ตะเข็บ / โลโก้ / อะไหล่", view: "side" },
    { label: "อุปกรณ์ที่มาด้วย", view: "detail" },
  ],
};

const views: View[] = ["front", "side", "back", "detail"];
type Seed = [string, Category, string, string, number, string, string, boolean, number, string];
const seeds: Seed[] = [
  ["s1", "bags", "Hermès", "กระเป๋าถือหนังวัว", 320000, "กรุงเทพฯ", "สาทร", true, 95, "#8a4b24"],
  ["s2", "bags", "Chanel", "กระเป๋าสะพายหนังคาเวียร์", 185000, "กรุงเทพฯ", "วัฒนา", true, 92, "#1c1b1a"],
  ["s3", "bags", "Gucci", "กระเป๋าสะพายผ้าแคนวาส", 32000, "นนทบุรี", "ปากเกร็ด", false, 72, "#5b4a35"],
  ["s4", "bags", "Balenciaga", "กระเป๋าหนังยับทรงนุ่ม", 41000, "กรุงเทพฯ", "ราชเทวี", true, 83, "#2f3437"],
  ["s5", "bags", "Acne Studios", "กระเป๋าสะพายข้าง", 16900, "เชียงใหม่", "เมือง", false, 66, "#9b8b78"],
  ["s6", "bags", "Vivienne Westwood", "กระเป๋าถือใบเล็ก", 9800, "กรุงเทพฯ", "จตุจักร", true, 74, "#7a1f24"],
  ["s7", "bags", "BOYY", "กระเป๋าหนังหัวเข็มขัด", 24500, "กรุงเทพฯ", "ปทุมวัน", true, 88, "#43362a"],
  ["s8", "bags", "Pipatchara", "กระเป๋าถักมือ", 7900, "กรุงเทพฯ", "พญาไท", true, 86, "#1f4d3a"],
  ["s9", "shoes", "Roger Vivier", "รองเท้าหัวเข็มขัด", 16500, "กรุงเทพฯ", "คลองเตย", true, 90, "#171615"],
  ["s10", "shoes", "Christian Louboutin", "รองเท้าส้นเข็ม", 21000, "ชลบุรี", "ศรีราชา", false, 68, "#8a2424"],
  ["s11", "shoes", "Miu Miu", "รองเท้าบัลเลต์", 18500, "กรุงเทพฯ", "บางรัก", true, 81, "#c9a9a0"],
  ["s12", "shoes", "Golden Goose", "สนีกเกอร์หนัง", 9800, "ภูเก็ต", "เมือง", false, 55, "#9b978d"],
];

export const emptyDb = (): Db => ({
  buyer: null, kyc: null, orders: [], offers: [], messages: [], reports: [], banned: [], saved: [], follows: [], alerts: [], audit: [], scoreAdjust: 0,
  banners: [
    { id: "b1", title: "Curated Thai Icons: BOYY & Friends", subtitle: "รวมแบรนด์ไทยที่คัดมาแล้ว" },
    { id: "b2", title: "Escrow Protection", subtitle: "พักเงินจนกว่าคุณจะตรวจรับ (ระบบจำลอง)" },
    { id: "b3", title: "Archival Footwear Vault", subtitle: "รองเท้าคู่พิเศษที่หาได้ยาก" },
  ],
  listings: seeds.map(([id, category, brand, title, price, province, district, fullSet, score, color]): Listing => ({
    id, category, brand, title, price, province, district, fullSet, score, minOffer: Math.round(price * 0.85), size: category === "shoes" ? "EU 37" : undefined,
    year: "2023", serial: "ตัวอย่าง", grade: "Very Good", defects: "รอยใช้งานเล็กน้อย (ตัวอย่าง)", shipping: ["ขนส่งเอกชน ค่าส่ง ฿100", "นัดรับ: สถานี BTS 12.00-18.00"],
    check: true, photos: views.map((v) => art(category, v, color)), seller: `ร้านตัวอย่าง ${brand}`, status: "approved", certId: `MSN-${id.toUpperCase()}-DEMO`,
    provenance: [{ at: Date.UTC(2026, 0, 15), event: "ข้อมูลตัวอย่าง: เจ้าของคนที่ 1 ลงประกาศ" }],
  })),
});

const KEY = "maison-demo-v3";
export function load(): Db {
  try {
    const saved = window.localStorage.getItem(KEY);
    return autoRelease(saved ? { ...emptyDb(), ...(JSON.parse(saved) as Db) } : emptyDb());
  } catch {
    return emptyDb();
  }
}
export function save(db: Db): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(db));
    return true;
  } catch {
    return false;
  }
}

export const log = (db: Db, text: string): Db => ({ ...db, audit: [{ at: Date.now(), text }, ...db.audit].slice(0, 100) });
/** ครบ 48 ชม. หลังรับของโดยไม่เปิดข้อพิพาท = โอนให้ผู้ขาย */
export function autoRelease(db: Db): Db {
  const due = db.orders.filter((o) => o.status === "delivered" && o.deliveredAt && Date.now() - o.deliveredAt >= 48 * HOUR);
  if (!due.length) return db;
  return log({ ...db, orders: db.orders.map((o): Order => (due.includes(o) ? { ...o, status: "released" } : o)) }, `โอนเงินอัตโนมัติ ${due.length} รายการ (ครบ 48 ชม.)`);
}

export const isMine = (db: Db, l: Listing) => Boolean(db.kyc) && l.seller === db.kyc?.name;

/** เครดิตสกอร์ 4 แกน: KYC 30, ส่งตรงเวลา 25, รีวิว 25, ไร้ข้อพิพาท 20 */
export function scoreParts(db: Db) {
  const sales = db.orders.filter((o) => o.selling);
  const shipped = sales.filter((o) => o.paidAt && o.shippedAt);
  const onTime = shipped.filter((o) => (o.shippedAt as number) - (o.paidAt as number) <= 72 * HOUR);
  const rated = sales.filter((o) => o.stars);
  const approved = db.kyc?.status === "approved";
  return [
    { label: "ยืนยันตัวตน", max: 30, value: approved ? 30 : 0 },
    { label: "ส่งตรงเวลา (ภายใน 72 ชม.)", max: 25, value: shipped.length ? Math.round((25 * onTime.length) / shipped.length) : 0 },
    { label: "คะแนนรีวิว", max: 25, value: rated.length ? Math.round((5 * rated.reduce((sum, o) => sum + (o.stars ?? 0), 0)) / rated.length) : 0 },
    { label: "ไร้ข้อพิพาท", max: 20, value: sales.some((o) => o.status === "disputed" || o.status === "refunded") ? 0 : 20 },
  ];
}
export function myScore(db: Db): number {
  if (db.kyc && db.banned.includes(db.kyc.name)) return 0;
  const total = scoreParts(db).reduce((sum, p) => sum + p.value, 0) + db.scoreAdjust;
  return Math.max(0, Math.min(100, total));
}
export const scoreOf = (db: Db, l: Listing) => (db.banned.includes(l.seller) ? 0 : l.score ?? myScore(db));
export const tier = (score: number) => (score >= 80 ? "ยอดเยี่ยม" : score >= 60 ? "ดี" : score >= 40 ? "ทั่วไป" : "เฝ้าระวัง");
export const feeTier = (score: number) => (score >= 90 ? { name: "Diamond", rate: 0.03 } : score >= 70 ? { name: "Gold", rate: 0.05 } : { name: "Silver", rate: 0.07 });

/** ลดราคาแล้วแจ้งเตือนคนที่บันทึกหรือติดตามแบรนด์ */
export function changePrice(db: Db, id: string, price: number): Db {
  const item = db.listings.find((l) => l.id === id);
  if (!item || !Number.isInteger(price) || price <= 0 || price === item.price) return db;
  const watched = price < item.price && (db.saved.includes(id) || db.follows.includes(item.brand));
  const next: Db = {
    ...db,
    listings: db.listings.map((l) => (l.id === id ? { ...l, price, minOffer: Math.round((l.minOffer / l.price) * price) } : l)),
    alerts: watched ? [{ id: uid(), listingId: id, text: `${item.brand} · ${item.title} ลดจาก ${baht(item.price)} เหลือ ${baht(price)}` }, ...db.alerts] : db.alerts,
  };
  return log(next, `เปลี่ยนราคา ${item.brand} เป็น ${baht(price)}`);
}

/** คืนเงินและแบนผู้ขายถาวร */
export function banSeller(db: Db, listingId: string): Db {
  const item = db.listings.find((l) => l.id === listingId);
  if (!item) return db;
  const theirs = new Set(db.listings.filter((l) => l.seller === item.seller).map((l) => l.id));
  return log({
    ...db,
    banned: [...db.banned, item.seller],
    listings: db.listings.map((l): Listing => (theirs.has(l.id) ? { ...l, status: "rejected" } : l)),
    orders: db.orders.map((o): Order => (theirs.has(o.listingId) && o.status !== "released" ? { ...o, status: "refunded" } : o)),
    reports: db.reports.filter((r) => !theirs.has(r.listingId)),
  }, `แบนถาวร ${item.seller} และคืนเงินออเดอร์ที่ยังไม่โอน`);
}

/** ย่อรูป แปะลายน้ำ และแปลงเป็น Base64 */
export function shrink(file: File, watermark = true): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 480 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const g = canvas.getContext("2d");
      URL.revokeObjectURL(url);
      if (!g) return reject(new Error("canvas"));
      g.drawImage(img, 0, 0, canvas.width, canvas.height);
      if (watermark) {
        g.translate(canvas.width / 2, canvas.height / 2);
        g.rotate(-Math.PI / 6);
        g.textAlign = "center";
        g.font = `${Math.round(canvas.width / 7)}px serif`;
        g.fillStyle = "rgba(255,255,255,0.5)";
        g.strokeStyle = "rgba(0,0,0,0.25)";
        g.fillText("MAISON", 0, 0);
        g.strokeText("MAISON", 0, 0);
      }
      resolve(canvas.toDataURL("image/jpeg", 0.6));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("image")); };
    img.src = url;
  });
}
