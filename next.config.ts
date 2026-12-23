import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { qualities: [75, 82], formats: ['image/avif', 'image/webp'] },
};
export default config;
