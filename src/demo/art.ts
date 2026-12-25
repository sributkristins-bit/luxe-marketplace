import type { Category, Photo, View } from "./store";

/** ภาพวาดตัวอย่างพื้นหลังโปร่งใส ใช้กับสินค้า Seed ที่ไม่มีรูปถ่าย */
export function art(category: Category, view: View, color: string): Photo {
  const bag: Record<View, string> = {
    front: '<path d="M140 170C140 60 260 60 260 170" fill="none" stroke="C" stroke-width="14"/><path d="M80 165H320L345 420H55Z" fill="C"/><rect x="180" y="235" width="40" height="26" fill="#8c6d46"/>',
    side: '<path d="M200 170C185 60 225 60 210 170" fill="none" stroke="C" stroke-width="14"/><path d="M165 165H235L275 420H125Z" fill="C"/>',
    back: '<path d="M140 170C140 60 260 60 260 170" fill="none" stroke="C" stroke-width="14"/><path d="M80 165H320L345 420H55Z" fill="C"/><path d="M110 260H290" stroke="#8c6d46" stroke-width="3"/>',
    detail: '<circle cx="200" cy="260" r="130" fill="C"/><path d="M100 260H300" stroke="#8c6d46" stroke-width="6" stroke-dasharray="14 10"/>',
  };
  const shoe: Record<View, string> = {
    front: '<path d="M150 220Q200 190 250 220L265 390Q200 430 135 390Z" fill="C"/><ellipse cx="200" cy="235" rx="34" ry="18" fill="#8c6d46"/>',
    side: '<path d="M50 260Q120 250 170 300Q260 330 360 355Q365 390 320 392H180L95 340L80 400H62Z" fill="C"/>',
    back: '<path d="M155 200Q200 180 245 200L235 330H165Z" fill="C"/><path d="M190 330H210L206 420H194Z" fill="C"/>',
    detail: '<path d="M60 300Q200 180 340 300Q200 390 60 300Z" fill="C"/><path d="M100 300Q200 250 300 300" fill="none" stroke="#8c6d46" stroke-width="4"/>',
  };
  const shape = (category === "bags" ? bag : shoe)[view].split("C").join(color);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">${shape}<text x="200" y="475" font-size="16" text-anchor="middle" fill="#6b655e">ภาพวาดตัวอย่าง</text></svg>`;
  return { label: "ภาพวาดตัวอย่าง", view, src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` };
}
