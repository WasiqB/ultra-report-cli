import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  output: 'export',
  distDir: 'out',
  turbopack: {},
  trailingSlash: true,
  assetPrefix: './',
};

export default nextConfig;
