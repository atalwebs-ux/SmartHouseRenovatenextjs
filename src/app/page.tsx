import type { Metadata } from 'next'
import SmartHouseClient from '@/components/SmartHouseClient'
import { readCmsDataAsync } from '@/lib/cms'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const cms = await readCmsDataAsync()
  const seo = cms.pages.find((p) => p.path === '/')
  return {
    title: seo?.title || 'SmartHouseRenovate | Home Improvement, DIY & Design Ideas',
    description:
      seo?.description ||
      'Find approachable renovation advice, weekend DIY projects, and timeless interior design inspiration at SmartHouseRenovate.',
    keywords: seo?.keywords,
    robots: seo?.noIndex ? { index: false, follow: false } : undefined,
    alternates: seo?.canonicalUrl ? { canonical: seo.canonicalUrl } : undefined,
  }
}

export default async function HomePage() {
  const cms = await readCmsDataAsync()
  const seo = cms.pages.find((p) => p.path === '/')
  return (
    <>
      {seo?.customSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: seo.customSchema }} />
      )}
      <SmartHouseClient blogs={cms.blogs} categories={cms.categories} />
    </>
  )
}
