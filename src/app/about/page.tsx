import type { Metadata } from 'next'
import Link from 'next/link'
import { Icon, Photo, SiteFooter, SiteHeader } from '@/components/SiteShell'
import { eyebrow, sectionTitle, solid, textLink, wrap } from '@/components/styles'

export const metadata: Metadata = {
  title: 'About Us | SmartHouseRenovate',
  description: 'Learn about SmartHouseRenovate, our editorial mission, and how we create practical home improvement, DIY, and interior design guides.',
}

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="grow">
        <section className="border-b border-rule bg-[#eeeae0] py-10 sm:py-14">
          <div className={wrap}>
            <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              <Link href="/" className="hover:text-forest hover:underline">Home</Link>
              <span aria-hidden="true">/</span>
              <span className="text-forest">About</span>
            </nav>
            <p className={eyebrow}>About SmartHouseRenovate</p>
            <h1 className={`${sectionTitle} mt-2 max-w-[740px]`}>Practical Home Ideas for Everyday Living</h1>
            <p className="mt-4 max-w-[660px] text-base leading-8 text-muted">
              SmartHouseRenovate is an independent editorial publication dedicated to approachable renovations, weekend DIY projects, smart home upgrades, and timeless interiors.
            </p>
          </div>
        </section>

        <section className={`${wrap} py-12 sm:py-16`}>
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="space-y-5 text-base leading-8 text-charcoal">
              <h2 className="font-display text-[28px] text-forest sm:text-[32px]">Our Editorial Mission</h2>
              <p className="text-muted">
                Improving your home shouldn’t require contractor jargon or an unlimited budget. We publish clear, step-by-step guides so homeowners and renters can plan smarter, avoid costly mistakes, and build spaces that feel good to live in.
              </p>
              <h3 className="pt-2 font-display text-[22px] text-forest">What We Focus On</h3>
              <ul className="space-y-3 text-sm font-medium text-forest sm:text-base">
                {[
                  'Easy-to-understand renovation planning and realistic budgeting',
                  'Beginner-friendly DIY tutorials with clear tool and material lists',
                  'Practical smart home lighting, security, and energy-saving ideas',
                  'Room-by-room design inspiration grounded in real, lived-in homes',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <Icon name="check" size={18} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-4 pt-3">
                <Link href="/category/all" className={solid}>Browse All Guides <Icon name="arrow" size={18} /></Link>
                <Link href="/contact" className={textLink}>Contact Our Team <Icon name="arrow" size={18} /></Link>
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
