/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  // หากใช้ next/image ให้ปิดการ optimize ภาพชั่วคราว
  images: {
    unoptimized: true,
  },
};
module.exports = nextConfig;
