import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteFooter, SiteHeader } from '@/components/SiteShell'
import { eyebrow, sectionTitle, wrap } from '@/components/styles'
import { readCmsDataAsync } from '@/lib/cms'
import { buildPageMetadata, buildPageSchemas, resolveBaseUrl } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const cms = await readCmsDataAsync()
  return buildPageMetadata({
    cms,
    pagePath: '/terms',
    fallbackTitle: 'Terms & Conditions | SmartHouseRenovate',
    fallbackDescription:
      'Review the Terms & Conditions for using SmartHouseRenovate guides, tutorials, and editorial content.',
  })
}

export default async function TermsPage() {
  const cms = await readCmsDataAsync()
  const seo = cms.pages.find((p) => p.path === '/terms')
  const schemas = buildPageSchemas(seo, resolveBaseUrl(cms))
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="grow">
        {schemas.map((s, idx) => (
          <script key={idx} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
        ))}
        <section className="border-b border-rule bg-[#eeeae0] py-10 sm:py-14">
          <div className={wrap}>
            <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              <Link href="/" className="hover:text-forest hover:underline">Home</Link>
              <span aria-hidden="true">/</span>
              <span className="text-forest">Terms &amp; Conditions</span>
            </nav>
            <p className={eyebrow}>Legal &amp; Trust</p>
            <h1 className={`${sectionTitle} mt-2`}>Terms &amp; Conditions</h1>
            <p className="mt-3 text-sm text-muted">Last updated: December 2026</p>
          </div>
        </section>

        <section className={`${wrap} py-12 sm:py-16`}>
          <div className="max-w-[820px] space-y-8 text-base leading-8 text-muted">
            <div>
              <h2 className="font-display text-[24px] text-forest">1. Informational Purpose Only</h2>
              <p className="mt-2">
                All articles, DIY tutorials, renovation checklists, and design guides published on SmartHouseRenovate are for general educational and informational purposes only. They do not constitute licensed architectural, structural, electrical, plumbing, or contractor advice.
              </p>
            </div>
            <div>
              <h2 className="font-display text-[24px] text-forest">2. Safety &amp; Local Codes</h2>
              <p className="mt-2">
                Always read manufacturer instructions, wear appropriate safety equipment, and check local building codes or permit requirements before starting any home improvement project. Consult a qualified licensed professional whenever specialized work is required.
              </p>
            </div>
            <div>
              <h2 className="font-display text-[24px] text-forest">3. Intellectual Property</h2>
              <p className="mt-2">
                Original editorial copy, layout, and branding on SmartHouseRenovate are owned by SmartHouseRenovate.com and may not be republished commercially without permission.
              </p>
            </div>
            <div>
              <h2 className="font-display text-[24px] text-forest">4. Limitation of Liability</h2>
              <p className="mt-2">
                SmartHouseRenovate is not liable for any damages, losses, or injuries resulting from DIY projects or reliance on information published on this site.
              </p>
            </div>
            <div>
              <h2 className="font-display text-[24px] text-forest">5. Questions</h2>
              <p className="mt-2">
                If you have questions about these Terms &amp; Conditions, please visit our <Link href="/contact" className="font-semibold text-forest underline">Contact page</Link>.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
