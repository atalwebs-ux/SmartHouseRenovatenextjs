import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteFooter, SiteHeader } from '@/components/SiteShell'
import { eyebrow, sectionTitle, wrap } from '@/components/styles'
import { getPageSeoAsync } from '@/lib/cms'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeoAsync('/privacy-policy')
  return {
    title: seo?.title || 'Privacy Policy | SmartHouseRenovate',
    description: seo?.description || 'Read how SmartHouseRenovate handles visitor information, cookies, and privacy.',
    keywords: seo?.keywords,
    robots: seo?.noIndex ? { index: false, follow: false } : undefined,
    alternates: seo?.canonicalUrl ? { canonical: seo.canonicalUrl } : undefined,
  }
}

export default async function PrivacyPolicyPage() {
  const seo = await getPageSeoAsync('/privacy-policy')
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="grow">
        {seo?.customSchema && (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: seo.customSchema }} />
        )}
        <section className="border-b border-rule bg-[#eeeae0] py-10 sm:py-14">
          <div className={wrap}>
            <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              <Link href="/" className="hover:text-forest hover:underline">Home</Link>
              <span aria-hidden="true">/</span>
              <span className="text-forest">Privacy Policy</span>
            </nav>
            <p className={eyebrow}>Legal &amp; Trust</p>
            <h1 className={`${sectionTitle} mt-2`}>Privacy Policy</h1>
            <p className="mt-3 text-sm text-muted">Last updated: December 2026</p>
          </div>
        </section>

        <section className={`${wrap} py-12 sm:py-16`}>
          <div className="max-w-[820px] space-y-8 text-base leading-8 text-muted">
            <div>
              <h2 className="font-display text-[24px] text-forest">1. Information We Collect</h2>
              <p className="mt-2">
                SmartHouseRenovate is an informational editorial website. You can browse articles, categories, and guides without creating an account. If you use our newsletter preview or contact form, any details you enter are used solely to respond to your inquiry or demonstrate form feedback.
              </p>
            </div>
            <div>
              <h2 className="font-display text-[24px] text-forest">2. How We Use Information</h2>
              <p className="mt-2">
                We do not sell, rent, or trade personal information to third parties. Search queries, category filters, and reading preferences operate locally in your browser session to help you navigate guides more easily.
              </p>
            </div>
            <div>
              <h2 className="font-display text-[24px] text-forest">3. Cookies &amp; Analytics</h2>
              <p className="mt-2">
                Standard server logs or essential browser storage may be used to maintain site performance and reliability. You can disable cookies in your browser settings at any time.
              </p>
            </div>
            <div>
              <h2 className="font-display text-[24px] text-forest">4. External Links</h2>
              <p className="mt-2">
                Our articles may reference tools, materials, or external resources for educational purposes. We are not responsible for the privacy practices of third-party websites.
              </p>
            </div>
            <div>
              <h2 className="font-display text-[24px] text-forest">5. Contact Us</h2>
              <p className="mt-2">
                If you have questions about this Privacy Policy, please email <a href="mailto:hello@smarthouserenovate.com" className="font-semibold text-forest underline">hello@smarthouserenovate.com</a> or visit our <Link href="/contact" className="font-semibold text-forest underline">Contact page</Link>.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
