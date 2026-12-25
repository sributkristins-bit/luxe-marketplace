const grades = [
  { value: "new", title: "ใหม่", description: "ไม่ผ่านการใช้งาน ระบุให้ชัดว่ามีป้าย กล่อง หรืออุปกรณ์เดิมครบหรือไม่" },
  { value: "excellent", title: "สภาพดีเยี่ยม", description: "ใกล้เคียงของใหม่ อาจมีร่องรอยเล็กน้อยที่มองเห็นได้เมื่อสังเกตใกล้ ๆ" },
  { value: "very_good", title: "สภาพดีมาก", description: "ผ่านการใช้งาน มีร่องรอยเล็กน้อย ควรถ่ายภาพตำหนิให้เห็นชัด" },
  { value: "good", title: "สภาพดี", description: "มีร่องรอยการใช้งานที่สังเกตได้ แต่ยังใช้งานได้ตามปกติ ต้องแจ้งตำหนิหรือการซ่อมแซม" },
];

export function ConditionGuide() {
  return <details className="border border-line bg-white p-4 text-xs leading-6">
    <summary className="cursor-pointer font-bold">คู่มือประเมินสภาพสินค้า — เลือกระดับให้ตรงกับของจริง</summary>
    <div className="mt-3 space-y-3">
      {grades.map((grade) => <p key={grade.value}><strong>{grade.title}</strong> — {grade.description}</p>)}
      <p className="border-t border-line pt-3 text-muted">ถ่ายภาพตำหนิ รอยขีดข่วน มุมสินค้า ด้านใน และอุปกรณ์ที่ให้มาทุกครั้ง ภาพต้องเป็นภาพจริงของสินค้าชิ้นที่จะขาย</p>
    </div>
  </details>;
}
