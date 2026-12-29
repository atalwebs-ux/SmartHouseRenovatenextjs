import type { Metadata } from 'next'
import Link from 'next/link'
import ContactForm from '@/components/ContactForm'
import { SiteFooter, SiteHeader } from '@/components/SiteShell'
import { eyebrow, sectionTitle, wrap } from '@/components/styles'
import { readCmsDataAsync } from '@/lib/cms'
import { buildPageMetadata, buildPageSchemas, resolveBaseUrl } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const cms = await readCmsDataAsync()
  return buildPageMetadata({
    cms,
    pagePath: '/contact',
    fallbackTitle: 'Contact Us | SmartHouseRenovate',
    fallbackDescription:
      'Get in touch with the SmartHouseRenovate editorial team for story suggestions, feedback, or general inquiries.',
  })
}

export default async function ContactPage() {
  const cms = await readCmsDataAsync()
  const seo = cms.pages.find((p) => p.path === '/contact')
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
              <span className="text-forest">Contact</span>
            </nav>
            <p className={eyebrow}>Get in Touch</p>
            <h1 className={`${sectionTitle} mt-2`}>Contact SmartHouseRenovate</h1>
            <p className="mt-4 max-w-[640px] text-base leading-8 text-muted">
              Have a question about a DIY guide, a home renovation topic you want us to cover, or general feedback? We’d love to hear from you.
            </p>
          </div>
        </section>

        <section className={`${wrap} py-12 sm:py-16`}>
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="space-y-6">
              <div className="border border-rule bg-[#fbfaf7] p-6 sm:p-8">
                <p className={eyebrow}>Editorial Desk</p>
                <h2 className="mt-2 font-display text-[24px] text-forest">Send a Note</h2>
                <p className="mt-2 text-sm leading-7 text-muted">
                  For editorial questions, story suggestions, or general feedback, please use the contact form alongside this section.
                </p>
              </div>
              <div className="border border-rule bg-[#fbfaf7] p-6 sm:p-8">
                <p className={eyebrow}>Helpful Links</p>
                <ul className="mt-3 space-y-2 text-sm font-medium text-forest">
                  <li><Link href="/about" className="hover:underline">About SmartHouseRenovate</Link></li>
                  <li><Link href="/privacy-policy" className="hover:underline">Privacy Policy</Link></li>
                  <li><Link href="/terms" className="hover:underline">Terms &amp; Conditions</Link></li>
                </ul>
              </div>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
