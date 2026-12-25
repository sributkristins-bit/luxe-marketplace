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


## LUXE MARKET production extensions

Before enabling the new registration, seller storefront, transaction confirmation, and product analytics features:

1. Back up the Supabase project and test on a staging project first.
2. Apply `supabase/20261224_marketplace_extensions.sql` after `schema.sql`, `step4c.sql`, and `step5.sql`.
3. Configure Google and Facebook OAuth in Supabase Auth and add the exact local/production callback URLs (`/auth/callback`) to each provider.
4. LINE OAuth requires a LINE Login channel and a Supabase Auth provider/custom OIDC integration that is supported by the selected Supabase project. The UI is prepared, but do not advertise LINE login as live until the provider completes a real end-to-end test.
5. Set `NEXT_PUBLIC_SITE_URL` to the canonical HTTPS site URL in production.
6. The verified transaction feature is mutual buyer/seller confirmation only. It does not verify bank transfers, custody funds, or guarantee payment.
7. Product analytics counts one anonymous browser session per product per UTC day for views and clicks. It is not a full unique-person count and may be affected by blockers, bots, and cleared browser storage.

Legal documents, ETDA/PDPA duties, seller verification requirements, and public launch readiness still require review by qualified Thai counsel and the relevant providers.

## Brand catalogue and custom brand input

- Brand choices use the shared catalogue in `src/lib/brands.ts`, grouped into luxury/heritage, luxury fashion, watches & fine jewelry, contemporary/niche, streetwear/sneakers, and Thai designers.
- Product filters show the full catalogue even when a brand has no current listings; custom brands already used by listings remain available too.
- Sellers can search the catalogue or type a brand name not listed. The typed name is saved as entered.

## Share a view-only prototype

The project can be deployed to a public preview URL for people to review the interface. The archive intentionally does not include `.env.local` or Supabase secrets. When no Supabase environment variables are configured, public catalogue pages use the built-in mock data; authentication and real buying/selling are not enabled.

For a beginner-friendly deployment, sign in at <https://vercel.com/drop>, then drag the extracted project folder (the folder containing `package.json`) or the project ZIP onto the page. Vercel can detect and build the Next.js project. After deployment, copy the generated URL and send it to reviewers. Do not upload `.env.local`, service-role keys, or any private credentials. Treat this deployment as a visual prototype only until Supabase, authentication, database policies, and transaction flows are configured and tested.

## Brand directory page (added)

- Open `/brands` or choose **เลือกชมแบรนด์** from the main navigation.
- The page lists the full shared brand catalogue by group and supports live search.
- Each brand links to the product listing filtered by that brand.
- Brands outside the catalogue that already have published listings appear under **แบรนด์อื่น ๆ**. The products filter also supports `brand=__other__` for all non-catalogue brands.
- The homepage includes a brand-directory preview and a link to the full directory.
