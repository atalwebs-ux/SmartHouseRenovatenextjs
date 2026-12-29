import type { Metadata } from 'next'
import Link from 'next/link'
import { Icon, Photo, SiteFooter, SiteHeader } from '@/components/SiteShell'
import { eyebrow, sectionTitle, solid, textLink, wrap } from '@/components/styles'
import { readCmsDataAsync } from '@/lib/cms'
import { buildPageMetadata, buildPageSchemas, resolveBaseUrl } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const cms = await readCmsDataAsync()
  return buildPageMetadata({
    cms,
    pagePath: '/about',
    fallbackTitle: 'About Us | SmartHouseRenovate',
    fallbackDescription:
      'SmartHouseRenovate is an independent, inspirational and simple home improvement platform for DIY projects, home decorating, and practical upgrades.',
  })
}

export default async function AboutPage() {
  const cms = await readCmsDataAsync()
  const seo = cms.pages.find((p) => p.path === '/about')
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
              <span className="text-forest">About</span>
            </nav>
            <p className={eyebrow}>ABOUT SMARTHOUSERENOVATE</p>
            <h1 className={`${sectionTitle} mt-2 max-w-[740px]`}>Home Improvement Ideas for Daily Use</h1>
            <p className="mt-4 max-w-[680px] text-base leading-8 text-muted">
              SmartHouseRenovate is an independent, inspirational and simple home improvement platform. Learn about different ideas on home improvement, handy home decorating, fun do it yourself and brilliant home upgrades to make your living space beautiful and comfortable.
            </p>
          </div>
        </section>

        <section className={`${wrap} py-12 sm:py-16`}>
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="space-y-5 text-base leading-8 text-charcoal">
              <h2 className="font-display text-[28px] text-forest sm:text-[32px]">Our Editorial Mission</h2>
              <p className="text-muted">
                We feel that all homes should be improved in a thoughtful way without getting bogged down in planning or spending a lot of money. We provide simple, easy-to-understand home improvement tips and advice for homeowners and renters to help them make better choices, avoid construction pitfalls, and build the home they want.
              </p>
              <h3 className="pt-2 font-display text-[22px] text-forest">What We Focus On</h3>
              <ul className="space-y-3 text-sm font-medium text-forest sm:text-base">
                {[
                  'Anyone can plan home remodeling and it is affordable.',
                  'fun Easy Do-it-Yourself projects, tips and guidance',
                  'New home furniture and furnishings for comfort, safety and energy efficiency',
                  'Home decorating ideas for all rooms and living areas',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <Icon name="check" size={18} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-4 pt-3">
                <Link href="/category/all" className={solid}>Explore Our Guides <Icon name="arrow" size={18} /></Link>
                <Link href="/contact" className={textLink}>Get in Touch <Icon name="arrow" size={18} /></Link>
              </div>
            </div>
            <Photo image="hero" className="aspect-[1.25] w-full" />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
