"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type BrandGroup = { label: string; brands: string[] };
type CustomBrand = { name: string; count: number };

const normalize = (value: string) =>
  value.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLocaleLowerCase().trim();

const productsUrl = (brand: string) => `/products?brand=${encodeURIComponent(brand)}`;

export function BrandsExplorer({
  groups,
  customBrands,
}: {
  groups: BrandGroup[];
  customBrands: CustomBrand[];
}) {
  const [query, setQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState("ทั้งหมด");
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  const needle = normalize(query);

  const visibleGroups = useMemo(
    () => groups
      .filter((group) => activeGroup === "ทั้งหมด" || activeGroup === group.label)
      .map((group) => ({
        ...group,
        brands: group.brands.filter((brand) => !needle || normalize(brand).includes(needle)),
      }))
      .filter((group) => group.brands.length > 0),
    [groups, activeGroup, needle],
  );

  const visibleCustomBrands = useMemo(
    () => customBrands.filter((brand) => !needle || normalize(brand.name).includes(needle)),
    [customBrands, needle],
  );
  const showOther = activeGroup === "ทั้งหมด" || activeGroup === "แบรนด์อื่น ๆ";
  const totalBrands = groups.reduce((sum, group) => sum + group.brands.length, 0) + customBrands.length;
  const resultCount = visibleGroups.reduce((sum, group) => sum + group.brands.length, 0) + (showOther ? visibleCustomBrands.length : 0);
  const searching = query.trim().length > 0;

  return (
    <div>
      <div className="mx-auto max-w-3xl">
        <label htmlFor="brand-search" className="mb-2 block text-xs font-semibold tracking-wide text-ink">ค้นหาแบรนด์ที่คุณสนใจ</label>
        <div className="flex border border-line bg-white">
          <span aria-hidden="true" className="flex items-center px-4 text-lg text-muted">⌕</span>
          <input
            id="brand-search"
            type="search"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setExpandedGroup(null); }}
            placeholder="เช่น Chanel, BOYY, Polène"
            className="min-w-0 flex-1 bg-transparent px-1 py-4 text-sm text-ink outline-none"
          />
          {query && <button type="button" onClick={() => setQuery("")} className="px-4 text-xs text-muted hover:text-ink">ล้าง ×</button>}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted">{searching ? `พบ ${resultCount.toLocaleString("th-TH")} แบรนด์` : `เลือกชมได้ ${totalBrands.toLocaleString("th-TH")} แบรนด์`}</p>
          {activeGroup !== "ทั้งหมด" && <button type="button" onClick={() => setActiveGroup("ทั้งหมด")} className="text-xs underline underline-offset-4">ล้างตัวกรอง</button>}
        </div>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-2" aria-label="เลือกกลุ่มแบรนด์">
        {["ทั้งหมด", ...groups.map((group) => group.label), "แบรนด์อื่น ๆ"].map((label) => (
          <button
            key={label}
            type="button"
            onClick={() => { setActiveGroup(label); setExpandedGroup(null); }}
            aria-pressed={activeGroup === label}
            className={`shrink-0 border px-3 py-2 text-xs transition-colors ${activeGroup === label ? "border-ink bg-ink text-ivory" : "border-line text-muted hover:border-ink hover:text-ink"}`}
          >{label}</button>
        ))}
      </div>

      <div className="mt-5 border-t border-line">
        {visibleGroups.map((group) => {
          const isOpen = searching || expandedGroup === group.label;
          return (
            <section key={group.label} className="border-b border-line">
              <button
                type="button"
                onClick={() => setExpandedGroup(isOpen && !searching ? null : group.label)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 py-5 text-left hover:text-muted"
              >
                <span className="min-w-0">
                  <span className="block text-[10px] tracking-[0.2em] text-muted">BRAND COLLECTION</span>
                  <span className="mt-1 block font-display text-xl sm:text-2xl">{group.label}</span>
                </span>
                <span className="flex shrink-0 items-center gap-3 text-xs text-muted">
                  {group.brands.length} แบรนด์
                  <span className="text-xl leading-none text-ink">{isOpen ? "−" : "+"}</span>
                </span>
              </button>
              {isOpen && (
                <div className="grid grid-cols-2 border-l border-t border-line pb-5 sm:grid-cols-3 lg:grid-cols-4">
                  {group.brands.map((brand) => (
                    <Link key={brand} href={productsUrl(brand)} className="group flex min-h-14 items-center justify-between gap-2 border-b border-r border-line px-3 py-3 hover:bg-white/60 sm:px-4">
                      <span className="text-sm text-ink group-hover:underline group-hover:underline-offset-4">{brand}</span>
                      <span aria-hidden="true" className="text-xs text-muted">↗</span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          );
        })}

        {showOther && (visibleCustomBrands.length > 0 || !searching) && (
          <section className="border-b border-line">
            <button
              type="button"
              onClick={() => setExpandedGroup(expandedGroup === "แบรนด์อื่น ๆ" ? null : "แบรนด์อื่น ๆ")}
              aria-expanded={expandedGroup === "แบรนด์อื่น ๆ"}
              className="flex w-full items-center justify-between gap-4 py-5 text-left"
            >
              <span><span className="block text-[10px] tracking-[0.2em] text-muted">DISCOVER MORE</span><span className="mt-1 block font-display text-xl sm:text-2xl">แบรนด์อื่น ๆ</span></span>
              <span className="flex shrink-0 items-center gap-3 text-xs text-muted">{visibleCustomBrands.length} แบรนด์ <span className="text-xl text-ink">{expandedGroup === "แบรนด์อื่น ๆ" ? "−" : "+"}</span></span>
            </button>
            {expandedGroup === "แบรนด์อื่น ๆ" && (
              visibleCustomBrands.length > 0 ? (
                <div className="grid grid-cols-2 border-l border-t border-line pb-5 sm:grid-cols-3 lg:grid-cols-4">
                  {visibleCustomBrands.map((brand) => <Link key={brand.name} href={productsUrl(brand.name)} className="flex min-h-14 items-center justify-between gap-2 border-b border-r border-line px-3 py-3 text-sm hover:bg-white/60 sm:px-4"><span>{brand.name}</span><span className="text-[10px] text-muted">{brand.count}</span></Link>)}
                </div>
              ) : <p className="pb-5 text-sm text-muted">เมื่อมีสินค้าแบรนด์อื่นลงขาย รายชื่อจะแสดงในส่วนนี้</p>
            )}
          </section>
        )}

        {resultCount === 0 && (
          <div className="py-16 text-center">
            <p className="font-display text-2xl">ไม่พบแบรนด์ที่ค้นหา</p>
            <p className="mt-2 text-sm text-muted">ลองค้นหาด้วยชื่ออื่น หรือเลือกดูแบรนด์ทั้งหมด</p>
            <button type="button" onClick={() => { setQuery(""); setActiveGroup("ทั้งหมด"); setExpandedGroup(null); }} className="mt-5 border border-ink px-5 py-3 text-xs">แสดงแบรนด์ทั้งหมด</button>
          </div>
        )}
      </div>
      <p className="mt-5 text-xs leading-6 text-muted">เลือกชื่อแบรนด์เพื่อดูสินค้าที่ลงขายอยู่ใน LUXE MARKET</p>
    </div>
  );
}
