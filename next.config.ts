import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  experimental: {
    turbopackPluginRuntimeStrategy: 'workerThreads',
  },
  async rewrites() {
    return {
      afterFiles: [
        {
          source: '/uploads/:filename',
          destination: '/api/uploads/:filename',
        },
      ],
    }
  },
}

export default nextConfig
