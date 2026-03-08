import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Allow serving large public assets (frames)
  compress: true,

  // Disable image optimization for the static frames (they're served raw from /public)
  images: {
    unoptimized: false,
  },

  // Improve performance headers
  async headers() {
    return [
      {
        source: '/frames/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
