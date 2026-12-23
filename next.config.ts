import type { NextConfig } from "next";

const config: NextConfig = {
  // ให้ฟอร์มลงขายส่งรูปได้ (ค่าเริ่มต้นรับแค่ 1 MB)
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
};

export default config;
