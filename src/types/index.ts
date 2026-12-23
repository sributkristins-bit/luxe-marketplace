// โครงสร้างข้อมูลกลาง ออกแบบให้ตรงกับตารางใน Supabase ในอนาคต
export type CategorySlug = "bags" | "watches" | "jewelry" | "shoes" | "clothing";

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
}

export interface ProductWithSeller extends Product {
  seller: Seller;
}
