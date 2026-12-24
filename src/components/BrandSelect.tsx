"use client";

// เลือกแบรนด์แบบค้นหาได้ จัดกลุ่ม และกรอกเองได้
import { useState, type ChangeEvent } from "react";
import { allBrands, brandGroups } from "@/lib/brands";

const OTHER = "__other";
const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function BrandSelect({ defaultValue = "", className, onValue }: { defaultValue?: string; className: string; onValue?: (brand: string) => void }) {
  const known = allBrands.includes(defaultValue);
  const [query, setQuery] = useState("");
  const [choice, setChoice] = useState(known ? defaultValue : defaultValue ? OTHER : "");

  return (
    <div>
      <input type="search" value={query} placeholder="พิมพ์ค้นหาแบรนด์" aria-label="ค้นหาแบรนด์" className={className}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)} />
      <select required aria-label="แบรนด์" value={choice} className={className} name={choice === OTHER ? undefined : "brand"}
        onChange={(e: ChangeEvent<HTMLSelectElement>) => { setChoice(e.target.value); onValue?.(e.target.value === OTHER ? "" : e.target.value); }}>
        <option value="">เลือกแบรนด์</option>
        {brandGroups.map((g) => {
          const found = g.brands.filter((b) => plain(b).includes(plain(query)) || b === choice);
          return found.length === 0 ? null : (
            <optgroup key={g.label} label={g.label}>
              {found.map((b) => <option key={b} value={b}>{b}</option>)}
            </optgroup>
          );
        })}
        <option value={OTHER}>อื่นๆ (โปรดระบุชื่อแบรนด์)</option>
      </select>
      {choice === OTHER && (
        <input name="brand" required maxLength={60} defaultValue={known ? "" : defaultValue} placeholder="ชื่อแบรนด์" aria-label="ชื่อแบรนด์" className={className}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onValue?.(e.target.value)} />
      )}
    </div>
  );
}
