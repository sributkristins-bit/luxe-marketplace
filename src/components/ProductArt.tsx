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
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {category === "bags" && (
        <>
          <path d="M54 62V48c0-17 10-27 26-27s26 10 26 27v14" />
          <path d="M35 62h90l8 75H27z" />
          <path d="M31 82q49 17 98 0" />
          <path d="M69 83v10h22V83" strokeWidth="1.45" />
          <path d="M41 101v25m78-25v25" strokeWidth="1.6" />
        </>
      )}

      {category === "small-leather-goods" && (
        <>
          <path d="M38 45h84q8 0 8 8v65q0 8-8 8H38q-8 0-8-8V53q0-8 8-8Z" />
          <path d="M30 73h100" />
          <path d="M91 73h39v45q0 8-8 8H91z" />
          <path d="M106 91h10" strokeWidth="1.7" />
          <path d="M43 58h30" strokeWidth="1.6" />
          <path d="M42 83v32" strokeWidth="1.45" />
        </>
      )}

      {category === "clothing" && (
        <>
          <path d="m59 35 21 13 21-13 27 17 13 34-22 10-10-23v64H51V73L41 96 19 86l13-34z" />
          <path d="M59 35q3 18 21 18t21-18" />
          <path d="M51 120h58" strokeWidth="1.7" />
          <path d="M33 57 25 82m102-25 8 25" strokeWidth="1.6" />
          <path d="M80 54v75" strokeWidth="1.45" />
        </>
      )}

      {category === "shoes" && (
        <>
          <path d="M27 99c17 0 28-10 37-32l8-18c4-8 12-8 18 0l15 21c9 12 21 19 37 22l8 3q8 3 8 12v14H31q-11 0-11-10 0-7 7-12Z" />
          <path d="M22 111q43 8 136 0" />
          <path d="m61 69 27 20m-35-8 26 19m-34-7 24 16" strokeWidth="1.45" />
          <path d="M104 83q13 14 32 16M39 101h18" strokeWidth="1.55" />
        </>
      )}

      {category === "watches" && (
        <>
          <path d="m62 43-5-20q23-12 46 0l-5 20m-36 74-5 20q23 12 46 0l-5-20" />
          <rect x="43" y="40" width="74" height="80" rx="17" />
          <rect x="53" y="50" width="54" height="60" rx="11" strokeWidth="1.45" />
          <path d="M80 64v18l14 8" />
          <circle cx="80" cy="82" r="2.8" fill="currentColor" stroke="none" />
          <path d="M62 30h36m-36 105h36" strokeWidth="1.45" />
        </>
      )}

      {category === "jewelry" && (
        <>
          <path d="M37 33c5 48 20 73 43 86 23-13 38-38 43-86" />
          <path d="M49 48c7 36 17 55 31 64 14-9 24-28 31-64" strokeWidth="1.45" />
          <path d="M80 119v9" />
          <path d="m80 128-16 16 16 13 16-13z" />
          <path d="m80 128-8 16 8 13 8-13z" strokeWidth="1.45" />
        </>
      )}

      {category === "accessories" && (
        <>
          <path d="M18 64h124q7 0 7 7v18q0 7-7 7H18q-7 0-7-7V71q0-7 7-7Z" />
          <rect x="66" y="55" width="29" height="50" rx="3" />
          <path d="M74 67h13v26H74z" strokeWidth="1.45" />
          <path d="M33 64v9m17-9v9m60-9v9m17-9v9" strokeWidth="1.45" />
          <circle cx="126" cy="83" r="2" fill="currentColor" stroke="none" />
        </>
      )}

      {category === "eyewear" && (
        <>
          <path d="M18 59h39q18 0 17 18l-4 25q-3 16-18 16h-7q-15 0-19-16L18 59Z" />
          <path d="M142 59h-39q-18 0-17 18l4 25q3 16 18 16h7q15 0 19-16l8-43Z" />
          <path d="M74 75q6-8 12 0" />
          <path d="M18 66 8 60m134 6 10-6" strokeWidth="1.7" />
          <path d="M29 68q8 4 17 3m68-3q8 4 17 3" strokeWidth="1.45" />
        </>
      )}

      {category === "travel" && (
        <>
          <path d="M59 42V29q0-8 8-8h26q8 0 8 8v13" />
          <rect x="34" y="41" width="92" height="93" rx="9" />
          <path d="M51 54v66m58-66v66" strokeWidth="1.45" />
          <path d="M34 72h92" strokeWidth="1.6" />
          <path d="M47 135v5m66-5v5" />
          <circle cx="48" cy="145" r="5" />
          <circle cx="112" cy="145" r="5" />
          <path d="M118 82h8" strokeWidth="1.6" />
        </>
      )}

      {category === "home-lifestyle" && (
        <>
          <path d="M46 28h68l-13 39H59z" />
          <path d="M80 67v50" />
          <path d="M65 117h30" />
          <path d="M54 128q26-12 52 0l8 7H46z" />
          <path d="M46 28h68" strokeWidth="1.6" />
        </>
      )}

      {category === "collectibles" && (
        <>
          <path d="M29 65q0-8 8-8h86q8 0 8 8v59q0 8-8 8H37q-8 0-8-8z" />
          <path d="M47 57V45h22v12m22 0V45h22v12" />
          <circle cx="82" cy="94" r="27" />
          <circle cx="82" cy="94" r="18" strokeWidth="1.45" />
          <circle cx="82" cy="94" r="8" />
          <path d="M41 75h8m69 0h-8" strokeWidth="1.6" />
        </>
      )}
    </svg>
  );
}

export function ProductArt({ category, label, className = "text-ink" }: { category: CategorySlug; label: string; className?: string }) {
  return (
    <div className={["flex h-full w-full items-center justify-center", className].join(" ")}>
      <CategoryIcon
        category={category}
        label={label}
        className="aspect-square h-[88%] w-auto max-w-[88%]"
      />
    </div>
  );
}
