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
  async redirects() {
    return [
      // Force non-www canonical domain (301)
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.smarthouserenovate.com' }],
        destination: 'https://smarthouserenovate.com/:path*',
        permanent: true,
      },
      // Legacy static blog slugs -> live database blog URLs
      { source: '/blog/backyard-nook', destination: '/blog/7-backyard-ideas', permanent: true },
      { source: '/blog/weekend-entryway', destination: '/blog/diy-wall-decor-ideas', permanent: true },
      { source: '/blog/bedroom-reset', destination: '/blog/interior-design-styles-ideas', permanent: true },
      { source: '/blog/bathroom-refresh', destination: '/blog/bathroom-renovation', permanent: true },
      { source: '/blog/warmer-living-room', destination: '/blog/small-living-room-ideas', permanent: true },

      // Legacy WordPress root-level blog URLs -> /blog/<slug>
      { source: '/diy-wall-decor-ideas', destination: '/blog/diy-wall-decor-ideas', permanent: true },
      { source: '/diy-wall-decor-ideas-for-small-homes', destination: '/blog/diy-wall-decor-ideas', permanent: true },
      { source: '/kitchen-remodeling-simple-ideas', destination: '/blog/kitchen-remodeling-simple-ideas', permanent: true },
      { source: '/25-bathroom-vanity-ideas', destination: '/blog/bathroom-vanity-ideas', permanent: true },
      { source: '/7-backyard-ideas', destination: '/blog/7-backyard-ideas', permanent: true },
      { source: '/vinyl-flooring', destination: '/blog/vinyl-flooring', permanent: true },
      { source: '/vinyl-flooring-a-practical-guide', destination: '/blog/vinyl-flooring', permanent: true },
      { source: '/home-renovation-ideas', destination: '/blog/home-renovation-vs-whole-home-remodel', permanent: true },
      { source: '/walk-in-shower-ideas', destination: '/blog/walk-in-shower-ideas', permanent: true },
      { source: '/drywall-repair-a-complete-guide', destination: '/blog/drywall-repair-a-complete-guide', permanent: true },
      { source: '/patio-ideas', destination: '/blog/patio-ideas', permanent: true },
      { source: '/bathroom-sink', destination: '/blog/bathroom-sink', permanent: true },
      { source: '/basement-remodeling', destination: '/blog/basement-remodeling', permanent: true },
      { source: '/home-renovation-vs-whole-home-remodel', destination: '/blog/home-renovation-vs-whole-home-remodel', permanent: true },
      { source: '/small-kitchen-island-ideas', destination: '/blog/small-kitchen-island-ideas', permanent: true },
      { source: '/bathroom-vanity-ideas', destination: '/blog/bathroom-vanity-ideas', permanent: true },
      { source: '/small-kitchen-ideas-on-a-budget', destination: '/blog/small-kitchen-ideas-on-a-budget', permanent: true },
      { source: '/bathroom-renovation', destination: '/blog/bathroom-renovation', permanent: true },
      { source: '/interior-design-styles-ideas', destination: '/blog/interior-design-styles-ideas', permanent: true },
      { source: '/bathroom-mirrors', destination: '/blog/bathroom-mirrors', permanent: true },
      { source: '/small-living-room-ideas', destination: '/blog/small-living-room-ideas', permanent: true },
      { source: '/creative-wall-decor-ideas-for-usa-homes', destination: '/blog/creative-wall-decor-ideas-for-usa-homes', permanent: true },

      // Legacy WordPress upload paths -> fallback editorial image
      { source: '/wp-content/uploads/:path*', destination: '/editorial/hero.webp', permanent: true },
    ]
  },
}

export default nextConfig
