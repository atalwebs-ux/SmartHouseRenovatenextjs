import Link from 'next/link'
import { Icon, SiteFooter, SiteHeader } from '@/components/SiteShell'
import { eyebrow, solid, textLink, wrap } from '@/components/styles'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="flex grow items-center py-16 sm:py-24">
        <div className={wrap}>
          <div className="mx-auto max-w-[720px] border border-rule bg-white p-8 text-center shadow-sm sm:p-14">
            <p className={eyebrow}>Error 404 · Page Not Found</p>
            <h1 className="mt-3 font-display text-[36px] leading-[1.1] tracking-[-0.03em] text-forest sm:text-[52px]">
              Looks Like This Room Isn&apos;t Built Yet
            </h1>
            <p className="mx-auto mt-4 max-w-[520px] text-base leading-7 text-muted">
              The page or article you&apos;re looking for may have moved or doesn&apos;t exist. Explore our home improvement guides, room inspiration, or gallery below.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link href="/" className={solid}>
                Back to Home <Icon name="arrow" size={18} />
              </Link>
              <Link href="/category/all" className={textLink}>
                Explore All Guides <Icon name="arrow" size={18} />
              </Link>
              <Link href="/gallery" className={textLink}>
                Browse Gallery <Icon name="arrow" size={18} />
              </Link>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
