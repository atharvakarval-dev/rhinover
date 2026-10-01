import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  devIndicators: false,
  assetPrefix: process.env.NODE_ENV === 'production' ? 'https://rhinover-app.netlify.app' : undefined,
  experimental: {
    externalDir: true,
  },
};

export default nextConfig;
