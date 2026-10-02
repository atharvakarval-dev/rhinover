import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  devIndicators: false,
  assetPrefix: '/_frontend',
  images: {
    path: '/_frontend/_next/image',
  },
  experimental: {
    externalDir: true,
  },
};

export default nextConfig;
