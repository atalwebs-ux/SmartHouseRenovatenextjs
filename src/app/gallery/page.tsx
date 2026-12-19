import type { Metadata } from 'next'
import Link from 'next/link'
import GalleryClient from '@/components/GalleryClient'
import { SiteFooter, SiteHeader } from '@/components/SiteShell'
import { eyebrow, sectionTitle, wrap } from '@/components/styles'

export const metadata: Metadata = {
  title: 'Design & Renovation Gallery | SmartHouseRenovate',
  description:
    'Browse home renovation, kitchen remodeling, DIY project, smart home, and interior design inspiration photos by category.',
}

export default function GalleryPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="grow">
        <section className="border-b border-rule bg-[#eeeae0] py-10 sm:py-14">
          <div className={wrap}>
            <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              <Link href="/" className="hover:text-forest hover:underline">Home</Link>
              <span aria-hidden="true">/</span>
              <span className="text-forest">Gallery</span>
            </nav>
            <p className={eyebrow}>Visual Inspiration</p>
            <h1 className={`${sectionTitle} mt-2`}>Home &amp; Design Gallery</h1>
            <p className="mt-3 max-w-[660px] text-base leading-8 text-muted">
              Explore room makeovers, kitchen upgrades, DIY transformations, and smart home spaces filtered by category.
            </p>
          </div>
        </section>

        <section className={`${wrap} py-12 sm:py-16`}>
          <GalleryClient />
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
