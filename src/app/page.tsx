import type { Metadata } from 'next'
import SmartHouseClient from '@/components/SmartHouseClient'
import { getPageSeo } from '@/lib/cms'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const seo = getPageSeo('/')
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

export default function HomePage() {
  const seo = getPageSeo('/')
  return (
    <>
      {seo?.customSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: seo.customSchema }} />
      )}
      <SmartHouseClient />
    </>
  )
}
