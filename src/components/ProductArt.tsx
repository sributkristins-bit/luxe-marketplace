// ภาพวาดลายเส้นใช้แทนรูปสินค้าจริงในช่วง Mock
import type { CategorySlug } from "@/types";

const paths: Record<CategorySlug, string> = {
  bags: "M50 90h100l12 80H38zM75 90V72a25 25 0 0 1 50 0v18M88 112h24",
  watches: "M82 62l6-32h24l6 32M82 138l6 32h24l6-32M100 58a42 42 0 1 1 0 84a42 42 0 1 1 0-84M100 76v24l16 10",
  jewelry: "M45 40c5 70 30 105 55 105s50-35 55-105M100 145l-14 16 14 22 14-22z",
  shoes: "M35 100c35 10 55 45 95 48l35 6v14h-55c-25-4-35-24-55-28l-8 30H38z",
  clothing: "M75 40l25 20 25-20 30 18 14 70-22 6-9-42v80H62V92l-9 42-22-6 14-70zM100 60v112",
};

export function ProductArt({ category, label }: { category: CategorySlug; label: string }) {
  return (
    <svg viewBox="0 0 200 220" role="img" aria-label={label} className="h-full w-full">
      <path d={paths[category]} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
