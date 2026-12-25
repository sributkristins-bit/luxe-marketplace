"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type BrandGroup = { label: string; brands: string[] };
type CustomBrand = { name: string; count: number };

const normalize = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().trim();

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
  const needle = normalize(query);

  const visibleGroups = useMemo(
    () =>
      groups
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

  return (
    <div>
      <div className="mx-auto max-w-2xl">
        <label htmlFor="brand-search" className="mb-2 block text-xs tracking-[0.18em] text-muted">ค้นหาแบรนด์</label>
        <div className="flex border border-line bg-white">
          <span aria-hidden="true" className="flex items-center px-4 text-muted">⌕</span>
          <input
            id="brand-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="พิมพ์ชื่อแบรนด์ เช่น Chanel, BOYY, Polène"
            className="min-w-0 flex-1 bg-transparent px-2 py-4 text-sm text-ink outline-none"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} className="px-4 text-xs text-muted hover:text-ink">
              ล้าง
            </button>
          )}
        </div>
        <p className="mt-2 text-xs text-muted">รวม {totalBrands.toLocaleString("th-TH")} แบรนด์ในแค็ตตาล็อกและแบรนด์อื่นที่มีสินค้าลงขาย</p>
      </div>

      <div className="mt-8 flex gap-2 overflow-x-auto pb-3" aria-label="กรองกลุ่มแบรนด์">
        {[
          "ทั้งหมด",
          ...groups.map((group) => group.label),
          "แบรนด์อื่น ๆ",
        ].map((label) => (
          <button
            key={label}
            type="button"
            onClick={() => setActiveGroup(label)}
            aria-pressed={activeGroup === label}
            className={`shrink-0 border px-4 py-2 text-xs transition-colors ${
              activeGroup === label
                ? "border-ink bg-ink text-ivory"
                : "border-line bg-transparent text-muted hover:border-ink hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <p className="mt-2 text-xs text-muted" role="status">พบ {resultCount.toLocaleString("th-TH")} แบรนด์</p>

      <div className="mt-8 space-y-12">
        {visibleGroups.map((group, index) => (
          <section key={group.label} aria-labelledby={`brand-group-${index}`}>
            <div className="flex items-end justify-between gap-4 border-b border-line pb-3">
              <div>
                <p className="text-[10px] tracking-[0.22em] text-muted">COLLECTION {String(index + 1).padStart(2, "0")}</p>
                <h2 id={`brand-group-${index}`} className="mt-1 font-display text-2xl md:text-3xl">{group.label}</h2>
              </div>
              <span className="text-xs text-muted">{group.brands.length} แบรนด์</span>
            </div>
            <div className="mt-4 grid grid-cols-2 border-l border-t border-line sm:grid-cols-3 lg:grid-cols-4">
              {group.brands.map((brand) => (
                <Link
                  key={brand}
                  href={productsUrl(brand)}
                  className="group flex min-h-20 items-center justify-between gap-2 border-b border-r border-line bg-white/40 px-4 py-4 transition-colors hover:bg-offwhite"
                >
                  <span className="text-sm text-ink group-hover:underline group-hover:underline-offset-4">{brand}</span>
                  <span aria-hidden="true" className="text-muted transition-transform group-hover:translate-x-1">↗</span>
                </Link>
              ))}
            </div>
          </section>
        ))}

        {showOther && (
          <section aria-labelledby="other-brands">
            <div className="flex items-end justify-between gap-4 border-b border-line pb-3">
              <div>
                <p className="text-[10px] tracking-[0.22em] text-muted">DISCOVER MORE</p>
                <h2 id="other-brands" className="mt-1 font-display text-2xl md:text-3xl">แบรนด์อื่น ๆ</h2>
              </div>
              <Link href={productsUrl("__other__")} className="text-xs underline underline-offset-4">ดูสินค้าทั้งหมด</Link>
            </div>
            {visibleCustomBrands.length > 0 ? (
              <div className="mt-4 grid grid-cols-2 border-l border-t border-line sm:grid-cols-3 lg:grid-cols-4">
                {visibleCustomBrands.map((brand) => (
                  <Link key={brand.name} href={productsUrl(brand.name)} className="group flex min-h-20 items-center justify-between gap-2 border-b border-r border-line bg-white/40 px-4 py-4 hover:bg-offwhite">
                    <span className="text-sm text-ink group-hover:underline group-hover:underline-offset-4">{brand.name}</span>
                    <span className="shrink-0 text-[10px] text-muted">{brand.count} รายการ</span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-4 border border-dashed border-line px-5 py-8 text-sm leading-7 text-muted">
                {query ? "ไม่พบแบรนด์อื่นที่ตรงกับคำค้นหา" : "เมื่อมีผู้ขายลงสินค้าแบรนด์ที่อยู่นอกแค็ตตาล็อก รายชื่อจะแสดงในส่วนนี้โดยอัตโนมัติ"}
              </p>
            )}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 bg-ink px-5 py-5 text-ivory">
              <div>
                <p className="font-display text-xl">ไม่พบแบรนด์ที่กำลังมองหา?</p>
                <p className="mt-1 text-xs text-stone">ค้นหาสินค้าจากแบรนด์อื่นที่ผู้ขายลงประกาศไว้</p>
              </div>
              <Link href={productsUrl("__other__")} className="border border-stone/50 px-4 py-3 text-xs hover:bg-white/10">เลือกชมแบรนด์อื่น ↗</Link>
            </div>
          </section>
        )}

        {resultCount === 0 && (
          <div className="border border-dashed border-line px-6 py-16 text-center">
            <p className="font-display text-2xl">ไม่พบแบรนด์ที่ค้นหา</p>
            <p className="mt-2 text-sm text-muted">ลองค้นหาด้วยชื่ออื่น หรือเลือกกลุ่มแบรนด์ทั้งหมด</p>
            <button type="button" onClick={() => { setQuery(""); setActiveGroup("ทั้งหมด"); }} className="mt-5 border border-ink px-5 py-3 text-xs">แสดงแบรนด์ทั้งหมด</button>
          </div>
        )}
      </div>
    </div>
  );
}
