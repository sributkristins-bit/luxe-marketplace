// ภาพวาดลายเส้นใช้แทนรูปสินค้าจริงเมื่อผู้ขายยังไม่ได้แนบภาพ
import type { CategorySlug } from "@/types";

const paths: Record<CategorySlug, string> = {
  bags: "M50 90h100l12 80H38zM75 90V72a25 25 0 0 1 50 0v18M88 112h24",
  "small-leather-goods": "M35 68h130v92H35zM35 88h130M118 112h25v24h-25z",
  clothing: "M75 40l25 20 25-20 30 18 14 70-22 6-9-42v80H62V92l-9 42-22-6 14-70zM100 60v112",
  shoes: "M35 100c35 10 55 45 95 48l35 6v14h-55c-25-4-35-24-55-28l-8 30H38z",
  watches: "M82 62l6-32h24l6 32M82 138l6 32h24l6-32M100 58a42 42 0 1 1 0 84a42 42 0 1 1 0-84M100 76v24l16 10",
  jewelry: "M45 40c5 70 30 105 55 105s50-35 55-105M100 145l-14 16 14 22 14-22z",
  accessories: "M45 55c20 10 35 10 55 0s35-10 55 0l-15 110c-25-10-55-10-80 0zM65 78c20 10 50 10 70 0",
  eyewear: "M25 85h25l8 38a20 20 0 0 0 39 0l3-18h0l3 18a20 20 0 0 0 39 0l8-38h25M25 85l-8-10M175 85l8-10M97 105h6",
  travel: "M55 65h90v115H55zM75 65V48a25 25 0 0 1 50 0v17M75 95v55M125 95v55",
  "home-lifestyle": "M55 170h90M70 170l12-90h36l12 90M88 80V55h24v25M80 55h40",
  collectibles: "M65 55h70l-8 22v65c0 18-12 30-27 30s-27-12-27-30V77zM72 92h56M83 120h34",
};

export function CategoryIcon({
  category,
  label,
  className = "h-10 w-10",
}: {
  category: CategorySlug;
  label: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 200 220" role="img" aria-label={label} className={className} fill="none">
      <path d={paths[category]} stroke="currentColor" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function ProductArt({ category, label }: { category: CategorySlug; label: string }) {
  return <CategoryIcon category={category} label={label} className="h-full w-full" />;
}
