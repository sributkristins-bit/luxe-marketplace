// โครงสร้างข้อมูลกลาง ออกแบบให้ตรงกับตารางใน Supabase ในอนาคต
export type CategorySlug =
  | "bags"
  | "small-leather-goods"
  | "clothing"
  | "shoes"
  | "watches"
  | "jewelry"
  | "accessories"
  | "eyewear"
  | "travel"
  | "home-lifestyle"
  | "collectibles";

export type Condition = "new" | "excellent" | "very_good" | "good";

export type Availability = "available" | "reserved" | "sold";

export interface Category {
  slug: CategorySlug;
  nameTh: string;
  nameEn: string;
}

export interface Seller {
  id: string;
  displayName: string;
  province: string;
  joinedYear: number;
  isVerified: boolean;
  storeSlug?: string | null;
}

export interface Product {
  id: string;
  title: string;
  brand: string;
  category: CategorySlug;
  condition: Condition;
  /** ราคาเป็นบาท จำนวนเต็ม */
  priceThb: number;
  sellerId: string;
  /** ISO date ใช้เรียง "มาใหม่" */
  listedAt: string;
  /** ถ้าไม่มีรูปจริง จะแสดงภาพวาดแทน */
  imageUrl: string | null;
  /** ไม่มีค่า = ยังว่าง */
  availability?: Availability;
  conditionNotes?: string;
  additionalImageUrls?: string[];
}

export interface ProductWithSeller extends Product {
  seller: Seller;
}
