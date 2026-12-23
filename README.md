# MAISON: ต้นแบบ Luxury Pre-owned Marketplace

สถานะ: ขั้นที่ 1 (โครงสร้าง + Homepage) หน้าอื่นเป็นหน้า "ยังไม่ได้พัฒนา (Mock)"

## 1. ติดตั้งเครื่องมือ (ฟรี ทำครั้งเดียว)
1. Node.js รุ่น LTS จาก https://nodejs.org (ต้อง 20.9 ขึ้นไป)
2. VS Code จาก https://code.visualstudio.com
3. Git จาก https://git-scm.com

เปิด Terminal ใหม่แล้วตรวจสอบ: `node -v`, `npm -v`, `git --version` ต้องขึ้นเลขรุ่นทั้งสาม

## 2. รันโปรเจกต์
1. แตกไฟล์ zip
2. ใน VS Code เลือก File > Open Folder > `luxe-marketplace` (โฟลเดอร์ที่มี package.json)
3. เลือก Terminal > New Terminal
4. รัน `npm install` (ครั้งแรกใช้เวลาสักครู่ ต้องต่อเน็ต)
5. รัน `npm run dev`
6. เปิด http://localhost:3000 (หยุดเซิร์ฟเวอร์ด้วย Ctrl+C)

ตรวจโค้ด: `npm run build` แล้วตามด้วย `npm run typecheck`

## 3. เก็บขึ้น GitHub
สร้าง repository ว่างแบบ Private บน github.com (ไม่ต้องติ๊กเพิ่ม README) แล้วรันทีละบรรทัด:

    git init
    git add .
    git commit -m "Step 1: homepage"
    git branch -M main
    git remote add origin https://github.com/USERNAME/luxe-marketplace.git
    git push -u origin main

เปลี่ยน USERNAME เป็นชื่อบัญชีของคุณ ถ้า Git ถามชื่อ/อีเมล ให้รัน
`git config --global user.name "ชื่อ"` และ `git config --global user.email "อีเมล"` แล้ว commit ใหม่

## 4. ปัญหาที่พบบ่อย
| อาการ | วิธีแก้ |
|---|---|
| `'npm' is not recognized` / `command not found` | ติดตั้ง Node.js แล้วปิดเปิด Terminal/VS Code ใหม่ |
| PowerShell ขึ้น `running scripts is disabled` | ใช้ Command Prompt แทน (ลูกศรข้างปุ่ม + ใน Terminal) |
| `ENOENT ... package.json` | เปิดผิดโฟลเดอร์ ให้ `cd luxe-marketplace` |
| `next: not found` | ยังไม่ได้รัน `npm install` หรือรันไม่สำเร็จ |
| Port 3000 ถูกใช้อยู่ | ใช้ลิงก์ที่ Terminal แสดง เช่น :3001 |
| โหลดฟอนต์ Google ไม่ได้ | ต่อเน็ตแล้วรันใหม่ |
| error อื่น | คัดลอกข้อความทั้งหมดให้ Claude ช่วยดู |

## 5. โครงสร้าง
    src/
      app/          หน้าเว็บ (ชื่อโฟลเดอร์ = URL)
      components/   ชิ้นส่วนที่ใช้ซ้ำ
      data/mock.ts  ข้อมูลตัวอย่าง
      lib/          ดึงข้อมูล และจัดรูปแบบ
      types/        โครงสร้างข้อมูล

## 6. ลำดับถัดไป
1. Product Listing: ค้นหา กรอง (หมวด แบรนด์ ราคา สภาพ) และเรียงลำดับ
2. Product Detail, Category, Seller Profile
3. Supabase: ฐานข้อมูล + Row Level Security + Login
4. Sell Product และอัปโหลดรูป

ตารางที่วางแผนไว้: `profiles`, `categories`, `products`, `product_images`
