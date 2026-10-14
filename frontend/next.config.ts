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
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
