import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Khung trang (header, skeleton) dựng sẵn lúc build và phục vụ từ CDN; phần
  // cần cookie/DB stream vào sau.
  cacheComponents: true,
  experimental: {
    // Quay lại trang vừa xem trong 30s thì hiện ngay, không gọi lại server.
    staleTimes: { dynamic: 30 },
  },
};

export default nextConfig;
