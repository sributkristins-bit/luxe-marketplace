"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import { allBrands, brandGroups } from "@/lib/brands";

const plain = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();

/** Searchable brand picker. The text input also accepts brands not in the catalogue. */
export function BrandSelect({
  defaultValue = "",
  className,
  onValue,
}: {
  defaultValue?: string;
  className: string;
  onValue?: (brand: string) => void;
}) {
  const [query, setQuery] = useState(defaultValue);
  const [open, setOpen] = useState(false);

  const filteredGroups = useMemo(() => {
    const needle = plain(query.trim());
    return brandGroups
      .map((group) => ({
        ...group,
        brands: group.brands.filter((brand) => !needle || plain(brand).includes(needle)),
      }))
      .filter((group) => group.brands.length > 0);
  }, [query]);

  const exactMatch = allBrands.some((brand) => plain(brand) === plain(query.trim()));

  const choose = (brand: string) => {
    setQuery(brand);
    setOpen(false);
    onValue?.(brand);
  };

  return (
    <div className="relative">
      <input
        type="search"
        name="brand"
        required
        autoComplete="off"
        value={query}
        placeholder="ค้นหาหรือพิมพ์ชื่อแบรนด์"
        aria-label="ค้นหาหรือพิมพ์ชื่อแบรนด์"
        aria-expanded={open}
        aria-controls="luxe-brand-options"
        role="combobox"
        aria-autocomplete="list"
        className={className}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          setQuery(event.target.value);
          setOpen(true);
          onValue?.(event.target.value);
        }}
      />

      {open && (
        <div
          id="luxe-brand-options"
          role="listbox"
          aria-label="รายการแบรนด์"
          className="absolute z-40 mt-1 max-h-80 w-full overflow-y-auto border border-line bg-white p-2 text-sm text-ink shadow-xl"
        >
          {filteredGroups.length > 0 ? (
            filteredGroups.map((group) => (
              <div key={group.label} className="mb-2 last:mb-0">
                <p className="sticky top-0 bg-white px-2 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {group.label}
                </p>
                <div className="grid grid-cols-1">
                  {group.brands.map((brand) => (
                    <button
                      key={brand}
                      type="button"
                      role="option"
                      aria-selected={plain(query) === plain(brand)}
                      className="cursor-pointer px-3 py-2 text-left hover:bg-ivory focus:bg-ivory focus:outline-none"
                      onMouseDown={(event) => event.preventDefault()}
                      onTouchStart={(event) => event.preventDefault()}
                      onClick={() => choose(brand)}
                    >
                      {brand}
                    </button>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <p className="px-3 py-3 text-muted">ไม่พบแบรนด์ในรายการ</p>
          )}

          {query.trim() && !exactMatch && (
            <button
              type="button"
              role="option"
              aria-selected="false"
              className="mt-2 w-full cursor-pointer border-t border-line px-3 py-3 text-left font-medium hover:bg-ivory"
              onMouseDown={(event) => event.preventDefault()}
              onTouchStart={(event) => event.preventDefault()}
              onClick={() => choose(query.trim())}
            >
              + ใช้แบรนด์อื่น: “{query.trim()}”
            </button>
          )}
        </div>
      )}
      <p className="mt-1 text-xs text-muted">
        ค้นหาจากรายการ หรือพิมพ์ชื่อแบรนด์ที่ไม่มีในรายการได้โดยตรง
      </p>
    </div>
  );
}
