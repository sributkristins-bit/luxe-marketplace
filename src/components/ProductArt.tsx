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

export function ProductArt({ category: _category, label: _label }: { category: CategorySlug; label: string }) {
  return (
    <div
      aria-label="No product photo available"
      className="flex h-full w-full items-center justify-center bg-[#f2f2ef]"
    >
      <span className="text-[9px] font-medium uppercase tracking-[0.24em] text-[#b8b8b1]">
        LUXE MARKET
      </span>
    </div>
  );
}
