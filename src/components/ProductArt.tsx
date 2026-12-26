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
  const shared = {
    fill: "none",
    stroke: "#4b4039",
    strokeWidth: 3.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg
      viewBox="0 0 160 160"
      role="img"
      aria-label={label || category}
      className={["block shrink-0", className].join(" ")}
      {...shared}
    >
      {category === "bags" && (
        <>
          <g transform="rotate(-5 80 83)">
            <path d="M55 63V48c0-18 11-28 25-28s25 10 25 28v15" strokeWidth="4.5" />
            <path d="M39 64Q39 57 47 57h66q8 0 9 8l7 56q1 9-9 9H40q-10 0-9-9z" fill="#f4d982" />
            <path d="M38 79h85q-9 17-42 19-32-2-43-19z" fill="#edca73" />
            <rect x="73" y="81" width="14" height="17" rx="3" fill="#fff0bd" />
          </g>
          <path d="M22 48l5 7m-1-17 5 5" />
          <path d="M132 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#e8c36e" stroke="none" />
          <path d="M137 115l5 4m-1-13 4 4" />
        </>
      )}

      {category === "small-leather-goods" && (
        <>
          <g transform="rotate(-7 80 88)">
            <rect x="29" y="51" width="102" height="72" rx="13" fill="#bdd5ed" />
            <path d="M30 78h100" />
            <path d="M91 78h30q10 0 10 10v16H99q-8 0-8-8z" fill="#a9c5e5" />
            <circle cx="111" cy="91" r="3.5" fill="#f3d47b" />
            <path d="M43 62h45" stroke="#eaf4ff" strokeWidth="3" />
          </g>
          <path d="M20 105l-7 5m13 3-5 6" />
          <path d="M131 38l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#e8c36e" stroke="none" />
        </>
      )}

      {category === "clothing" && (
        <>
          <g transform="rotate(4 80 83)">
            <path d="M59 37 80 49l21-12 20 12 15 28-18 10-10-17v59H52V70L42 87 24 77l15-28z" fill="#f0b8c7" />
            <path d="M80 49v80" />
            <path d="M80 51 67 65l13 13 13-13z" fill="#fff8f0" />
            <path d="M104 76v53M112 88l4 4m-4 12 4 4" />
          </g>
          <path d="M19 56l-6 7m9 3-6 5" />
          <path d="M133 39l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#e8c36e" stroke="none" />
        </>
      )}

      {category === "shoes" && (
        <>
          <g transform="rotate(-5 80 89)">
            <path d="M28 107c13-3 22-13 29-31l8-18q9-3 15 9l15 18q10 11 27 14l10 5q6 3 6 10v7H32q-9 0-9-8 0-4 5-6z" fill="#bdd5ed" />
            <path d="M24 113q34 8 114 0v9q0 5-8 5H32q-10 0-10-8 0-3 2-6z" fill="#fff8ef" />
            <path d="M61 70 87 91m-31-13 25 20m-32-7 22 12" />
            <path d="M72 75l-8 10m22-1-8 10m24-1-9 9" />
            <path d="M40 103h20" stroke="#f1b8c8" strokeWidth="5" />
          </g>
          <path d="M20 65l-5 5m13 1-4 7" />
          <path d="M133 55l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#e8c36e" stroke="none" />
          <path d="M139 111l5 4m-2-13 4 4" />
        </>
      )}

      {category === "watches" && (
        <>
          <g transform="rotate(7 80 80)">
            <path d="M66 43 62 20q18-10 36 0l-4 23M66 117l-4 23q18 10 36 0l-4-23" fill="#c8b9e5" />
            <rect x="46" y="42" width="68" height="76" rx="19" fill="#f3d780" />
            <rect x="54" y="50" width="52" height="60" rx="13" fill="#fff8ea" />
            <path d="M80 61v18l14 8" strokeWidth="4.5" />
            <circle cx="80" cy="80" r="3" fill="#edb8c7" stroke="none" />
          </g>
          <path d="M120 46l7-5m-4 15 8-2" />
          <path d="M34 42l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#e8c36e" stroke="none" />
        </>
      )}

      {category === "jewelry" && (
        <>
          <path d="M39 37q5 59 41 73 36-14 41-73" stroke="#c69d57" strokeWidth="4.5" />
          <path d="M51 53q9 40 29 49 20-9 29-49" stroke="#e1bd72" strokeWidth="2.5" />
          <path d="M80 108 66 126l14 18 14-18z" fill="#f0b8c7" />
          <circle cx="80" cy="126" r="5" fill="#fff4dc" />
          <path d="M25 58l-5 5m12 2-5 5" />
          <path d="M127 42l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#e8c36e" stroke="none" />
        </>
      )}

      {category === "accessories" && (
        <>
          <g transform="rotate(-5 76 77)">
            <path d="M35 83q5-35 43-38 37 3 44 38l-12 10H47z" fill="#bcd5ed" />
            <path d="M29 84q48 20 98 0l-8 15q-41 14-82 0z" fill="#a9c5e5" />
            <path d="M50 83q28 10 58 0" />
          </g>
          <g transform="rotate(13 112 111)">
            <path d="M104 92q-11 9-8 21l7 20q4 8 12 4l17-9q8-5 3-13l-11-19q-8-12-20-4z" fill="#f0b8c7" />
            <path d="M104 98q-5 10 0 20m8-23q-5 11 1 25m8-22q-5 10 1 21m7-16q-4 8 1 14" />
          </g>
          <path d="M25 54l-5 5m12 1-4 6" />
          <path d="M125 42l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#e8c36e" stroke="none" />
        </>
      )}

      {category === "eyewear" && (
        <>
          <g transform="rotate(3 80 86)">
            <path d="M22 68h18l8 30q4 14 18 14h8q14 0 18-14l4-15 4 15q4 14 18 14h8q14 0 18-14l8-30h18" fill="none" />
            <path d="M28 70h13l9 29q3 10 14 10h8q11 0 14-11l3-17H44" fill="#4b4039" />
            <path d="M116 70h16l-9 29q-3 10-14 10h-8q-11 0-14-11l-3-17h14" fill="#4b4039" />
            <path d="M78 81q2-7 4-7t4 7" />
            <path d="M45 76l15 4m44-4-10 4" stroke="#a9c5e5" strokeWidth="3" />
          </g>
          <path d="M22 48l-6 7m14 1-5 6" />
          <path d="M132 41l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#e8c36e" stroke="none" />
        </>
      )}

      {category === "travel" && (
        <>
          <g transform="rotate(4 80 83)">
            <path d="M65 45V31q0-9 9-9h12q9 0 9 9v14" fill="none" />
            <rect x="39" y="43" width="82" height="91" rx="11" fill="#eee5d6" />
            <path d="M57 55v66m46-66v66" stroke="#d0c4b1" />
            <path d="M70 55v66m20-66v66" stroke="#e0d5c4" strokeWidth="2.5" />
            <path d="M39 74h82" stroke="#d0c4b1" strokeWidth="2.5" />
            <circle cx="56" cy="139" r="5" fill="#4b4039" />
            <circle cx="104" cy="139" r="5" fill="#4b4039" />
          </g>
          <path d="M22 75l-6 6m13 1-5 6" />
          <path d="M130 34l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#e8c36e" stroke="none" />
          <path d="M133 114l5 4m-1-12 4 4" />
        </>
      )}

      {category === "home-lifestyle" && (
        <>
          <path d="M34 65q-6-16 2-23 8 14 10 25 4-19 18-24-1 18-14 30" fill="#b9cfb7" />
          <path d="M51 73q-2-17 13-25 2 17-7 28" fill="#9fb99d" />
          <path d="M39 82q6-7 19-2l-3 26q-2 13-14 13t-14-13l-3-26q8-5 15 2z" fill="#f0b8c7" />
          <path d="M100 72 131 72 123 94H108z" fill="#f3d780" />
          <path d="M115 94v29m-13 0h26" />
          <path d="M109 123q6-7 12 0" />
          <path d="M91 48l-5 5m12 2-4 6" />
          <path d="M136 45l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#e8c36e" stroke="none" />
          <path d="M20 120l5 3m-1-11 5 4" />
        </>
      )}

      {category === "collectibles" && (
        <>
          <g transform="rotate(-4 80 87)">
            <rect x="28" y="58" width="104" height="73" rx="13" fill="#f0b8c7" />
            <path d="M50 58 59 45h39l11 13" fill="#f4d982" />
            <path d="M42 69h18m40 0h18" />
            <circle cx="81" cy="96" r="25" fill="#bcd5ed" />
            <circle cx="81" cy="96" r="16" fill="#4b4039" />
            <circle cx="81" cy="96" r="9" fill="#a9c5e5" />
            <circle cx="46" cy="82" r="4" fill="#fff8ef" />
            <path d="M108 113q8 5 14 0" />
          </g>
          <path d="M20 47l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#e8c36e" stroke="none" />
          <path d="M132 42l6-5m-2 15 7-2" />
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
