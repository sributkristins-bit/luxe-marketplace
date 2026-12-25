// ข้อมูลสมมติทั้งหมด (MOCK) ชื่อแบรนด์และผู้ขายไม่มีอยู่จริง
import type { Category, Product, Seller } from "@/types";

export const categories: Category[] = [
  { slug: "bags", nameTh: "กระเป๋า", nameEn: "Bags" },
  { slug: "small-leather-goods", nameTh: "กระเป๋าสตางค์และเครื่องหนังชิ้นเล็ก", nameEn: "Small Leather Goods" },
  { slug: "clothing", nameTh: "เสื้อผ้า", nameEn: "Clothing" },
  { slug: "shoes", nameTh: "รองเท้า", nameEn: "Shoes" },
  { slug: "watches", nameTh: "นาฬิกา", nameEn: "Watches" },
  { slug: "jewelry", nameTh: "เครื่องประดับและจิวเวลรี", nameEn: "Jewelry" },
  { slug: "accessories", nameTh: "แอ็กเซสซอรี", nameEn: "Accessories" },
  { slug: "eyewear", nameTh: "แว่นตา", nameEn: "Eyewear" },
  { slug: "travel", nameTh: "กระเป๋าเดินทางและท่องเที่ยว", nameEn: "Travel & Luggage" },
  { slug: "home-lifestyle", nameTh: "ของแต่งบ้านและไลฟ์สไตล์", nameEn: "Home & Lifestyle" },
  { slug: "collectibles", nameTh: "ของสะสมและไอเท็มหายาก", nameEn: "Collectibles" },
];

export const sellers: Seller[] = [
  { id: "s1", displayName: "Atelier Sukhumvit", province: "กรุงเทพฯ", joinedYear: 2025, isVerified: true },
  { id: "s2", displayName: "Nimman Archive", province: "เชียงใหม่", joinedYear: 2026, isVerified: true },
  { id: "s3", displayName: "คุณมะลิ", province: "ภูเก็ต", joinedYear: 2026, isVerified: false },
];

export const products: Product[] = [
  { id: "p1", title: "กระเป๋าถือหนังลูกวัว", brand: "Maison Verel", category: "bags", condition: "excellent", priceThb: 48500, sellerId: "s1", listedAt: "2026-12-20", imageUrl: null },
  { id: "p2", title: "นาฬิกาออโตเมติก 36 มม.", brand: "Orlan & Fils", category: "watches", condition: "very_good", priceThb: 126000, sellerId: "s2", listedAt: "2026-12-18", imageUrl: null },
  { id: "p3", title: "สร้อยคอทองคำ 18K", brand: "Casa Liorne", category: "jewelry", condition: "new", priceThb: 32900, sellerId: "s1", listedAt: "2026-12-15", imageUrl: null },
  { id: "p4", title: "รองเท้าส้นสูงหนังแก้ว", brand: "Atelier Noir", category: "shoes", condition: "good", priceThb: 9800, sellerId: "s3", listedAt: "2026-12-12", imageUrl: null },
  { id: "p5", title: "เสื้อโค้ตผ้าวูล", brand: "Studio Aumont", category: "clothing", condition: "excellent", priceThb: 18500, sellerId: "s2", listedAt: "2026-12-10", imageUrl: null },
  { id: "p6", title: "กระเป๋าสะพายสายโซ่", brand: "Casa Liorne", category: "bags", condition: "very_good", priceThb: 36000, sellerId: "s3", listedAt: "2026-12-08", imageUrl: null },
  { id: "p7", title: "กระเป๋าโท้ทผ้าแคนวาส", brand: "Studio Aumont", category: "bags", condition: "good", priceThb: 7500, sellerId: "s2", listedAt: "2026-12-06", imageUrl: null },
  { id: "p8", title: "นาฬิกาข้อมือสายหนัง", brand: "Orlan & Fils", category: "watches", condition: "excellent", priceThb: 54000, sellerId: "s1", listedAt: "2026-12-04", imageUrl: null },
  { id: "p9", title: "แหวนเงินประดับหิน", brand: "Maison Verel", category: "jewelry", condition: "very_good", priceThb: 6900, sellerId: "s3", listedAt: "2026-12-02", imageUrl: null },
  { id: "p10", title: "รองเท้าโลฟเฟอร์หนัง", brand: "Maison Verel", category: "shoes", condition: "new", priceThb: 15900, sellerId: "s1", listedAt: "2026-11-28", imageUrl: null },
  { id: "p11", title: "เบลเซอร์ผ้าลินิน", brand: "Atelier Noir", category: "clothing", condition: "very_good", priceThb: 8200, sellerId: "s2", listedAt: "2026-11-25", imageUrl: null },
  { id: "p12", title: "กระเป๋าคลัตช์ออกงาน", brand: "Atelier Noir", category: "bags", condition: "new", priceThb: 21000, sellerId: "s1", listedAt: "2026-11-20", imageUrl: null },
];
