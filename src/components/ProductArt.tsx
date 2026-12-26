import type { CategorySlug } from "@/types";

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
    <svg
      viewBox="0 0 160 160"
      role="img"
      aria-label={label || category}
      className={["block shrink-0", className].join(" ")}
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {category === "bags" && (
        <>
          <path d="M54 60V47c0-17 10-27 26-27s26 10 26 27v13" />
          <path d="M35 61h90l8 75H27z" />
          <path d="M35 78h90" />
          <path d="M69 79v8h22v-8" />
          <path d="M42 94v29m76-29v29" strokeWidth="2.5" />
        </>
      )}

      {category === "small-leather-goods" && (
        <>
          <path d="M29 51q0-7 8-7h86q8 0 8 7v58q0 7-8 7H37q-8 0-8-7z" />
          <path d="M29 70h102" />
          <path d="M92 70h39v46H92" />
          <path d="M105 88h13" strokeWidth="2.5" />
          <path d="M43 58h28" strokeWidth="2.5" />
        </>
      )}

      {category === "clothing" && (
        <>
          <path d="m59 35 21 13 21-13 27 17 13 35-22 9-9-24v67H50V72l-9 24-22-9 13-35z" />
          <path d="m59 35 21 29 21-29" />
          <path d="M80 64v75" strokeWidth="2.5" />
          <path d="M91 80v4m0 12v4" strokeWidth="3" />
        </>
      )}

      {category === "shoes" && (
        <>
          <path d="M26 98c16 0 27-10 37-34l8-18q7-2 14 7l18 22c8 10 19 16 34 19l10 3q8 3 8 11v15H31q-10 0-10-10 0-10 5-15z" />
          <path d="M22 113q36 8 133 0" />
          <path d="M62 68 88 88m-34-8 25 19m-32-7 24 17" strokeWidth="2.5" />
          <path d="M39 105h19" strokeWidth="2.5" />
        </>
      )}

      {category === "watches" && (
        <>
          <path d="m62 46-5-24q23-12 46 0l-5 24m-36 68-5 24q23 12 46 0l-5-24" />
          <rect x="43" y="43" width="74" height="75" rx="17" />
          <rect x="53" y="53" width="54" height="55" rx="10" strokeWidth="2.5" />
          <path d="M80 65v17l14 8" />
          <circle cx="80" cy="82" r="3" fill="currentColor" stroke="none" />
        </>
      )}

      {category === "jewelry" && (
        <>
          <path d="M37 31c4 47 17 76 43 88 26-12 39-41 43-88" />
          <path d="M80 119v11" />
          <path d="m80 130-15 14 15 11 15-11z" />
          <path d="m80 130-8 14 8 11 8-11z" strokeWidth="2.5" />
        </>
      )}

      {category === "accessories" && (
        <>
          <path d="M34 88c4-27 20-43 46-46 27 3 43 19 46 46" />
          <path d="M27 89q53 17 106 0l-8 18q-45 15-90 0z" />
          <path d="M47 85q33 9 66 0" strokeWidth="2.5" />
        </>
      )}

      {category === "eyewear" && (
        <>
          <path d="M17 62h18l8 42q3 15 18 15h9q15 0 18-15l4-27 4 27q3 15 18 15h9q15 0 18-15l8-42h18" />
          <path d="M17 62q3-8 13-8h28q13 0 15 12l4 11m-60-15-1-8m125 8 1-8" strokeWidth="2.5" />
          <path d="M79 77q1-5 8-5t8 5" strokeWidth="2.5" />
        </>
      )}

      {category === "travel" && (
        <>
          <path d="M57 43V30q0-9 9-9h28q9 0 9 9v13" />
          <rect x="35" y="42" width="90" height="94" rx="8" />
          <path d="M52 55v67m56-67v67" strokeWidth="2.5" />
          <path d="M35 71h90" strokeWidth="2.5" />
          <path d="M50 136v5m60-5v5" />
        </>
      )}

      {category === "home-lifestyle" && (
        <>
          <path d="M63 46h34l-4 17q-1 5 4 10l17 48q4 13-10 13H56q-14 0-10-13l17-48q5-5 4-10z" />
          <path d="M63 46h34m-38 31q21 8 42 0" strokeWidth="2.5" />
          <path d="M80 22v16m-9-16h18" strokeWidth="2.5" />
        </>
      )}

      {category === "collectibles" && (
        <>
          <path d="M48 123h64m-54 0 6-14h32l6 14" />
          <path d="M80 30c-15 12-24 29-18 43 5 10 13 16 18 25 5-9 13-15 18-25 6-14-3-31-18-43z" />
          <path d="M80 31v67m-18-31q18 4 36 0" strokeWidth="2.5" />
        </>
      )}
    </svg>
  );
}

export function ProductArt({ category, label }: { category: CategorySlug; label: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#faf8f1] p-4">
      <CategoryIcon
        category={category}
        label={label}
        className="aspect-square h-[88%] w-auto max-w-[88%]"
      />
    </div>
  );
}
