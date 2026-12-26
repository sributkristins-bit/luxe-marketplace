import type { CategorySlug } from "@/types";

const categoryNames: Record<CategorySlug, string> = {
  bags: "BAGS",
  "small-leather-goods": "SMALL LEATHER GOODS",
  clothing: "CLOTHING",
  shoes: "SHOES",
  watches: "WATCHES",
  jewelry: "JEWELRY",
  accessories: "ACCESSORIES",
  eyewear: "EYEWEAR",
  travel: "TRAVEL",
  "home-lifestyle": "HOME & LIVING",
  collectibles: "COLLECTIBLES",
};

const categoryInitials: Record<CategorySlug, string> = {
  bags: "B",
  "small-leather-goods": "SLG",
  clothing: "C",
  shoes: "S",
  watches: "W",
  jewelry: "J",
  accessories: "A",
  eyewear: "E",
  travel: "T",
  "home-lifestyle": "H",
  collectibles: "C",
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
    <span
      role="img"
      aria-label={label || categoryNames[category]}
      className={`inline-flex shrink-0 items-center justify-center border border-current/15 bg-white/40 font-serif font-medium tracking-[-0.08em] text-current ${className}`}
    >
      <span className="text-[0.72em]">{categoryInitials[category]}</span>
    </span>
  );
}

export function ProductArt({ category, label }: { category: CategorySlug; label: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#f4f4f1] text-[#777]">
      <span className="font-serif text-[clamp(3rem,10vw,7rem)] font-medium leading-none tracking-[-0.1em] text-[#c5c5bd]">
        {categoryInitials[category]}
      </span>
      <span className="mt-5 max-w-[80%] text-center text-[9px] font-medium uppercase tracking-[0.2em] text-[#888]">
        {categoryNames[category]}
      </span>
      {label && <span className="mt-2 max-w-[80%] truncate text-center text-[10px] text-[#aaa]">{label}</span>}
    </div>
  );
}
