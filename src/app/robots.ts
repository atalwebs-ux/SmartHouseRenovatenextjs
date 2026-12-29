import type { MetadataRoute } from 'next'
import { readCmsDataAsync } from '@/lib/cms'
import { resolveBaseUrl } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const cms = await readCmsDataAsync()
  const baseUrl = resolveBaseUrl(cms)
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/admin/', '/api/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
