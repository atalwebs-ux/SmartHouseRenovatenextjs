import type { Metadata } from 'next'
import SmartHouseClient from '@/components/SmartHouseClient'
import { readCmsDataAsync } from '@/lib/cms'
import { buildPageMetadata, buildPageSchemas, resolveBaseUrl } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const cms = await readCmsDataAsync()
  return buildPageMetadata({
    cms,
    pagePath: '/',
    fallbackTitle: 'SmartHouseRenovate | Home Improvement, DIY & Design Ideas',
    fallbackDescription:
      'Find approachable renovation advice, weekend DIY projects, and timeless interior design inspiration at SmartHouseRenovate.',
  })
}

export default async function HomePage() {
  const cms = await readCmsDataAsync()
  const seo = cms.pages.find((p) => p.path === '/')
  const schemas = buildPageSchemas(seo, resolveBaseUrl(cms))
  return (
    <>
      {schemas.map((s, idx) => (
        <script key={idx} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
      ))}
      <SmartHouseClient blogs={cms.blogs} categories={cms.categories} />
    </>
  )
}
