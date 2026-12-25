"use client";

// ตรวจขนาดรูปก่อนส่ง
export function ImageInput({ className, required = true }: { className: string; required?: boolean }) {
  return (
    <input type="file" name="image" required={required} accept="image/jpeg,image/png,image/webp" className={className}
      onChange={(event) => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.setCustomValidity(file && file.size > 5 * 1024 * 1024 ? "รูปต้องไม่เกิน 5 MB" : "");
        event.currentTarget.reportValidity();
      }} />
  );
}
