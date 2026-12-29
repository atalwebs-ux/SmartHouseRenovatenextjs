import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { parseRobotsMeta, readCmsDataAsync } from '@/lib/cms'
import { Icon, Photo, SiteFooter, SiteHeader } from '@/components/SiteShell'
import { eyebrow, sectionTitle, wrap } from '@/components/styles'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const cms = await readCmsDataAsync()
  if (slug === 'all') {
    return {
      title: 'All Articles | SmartHouseRenovate',
      description: 'Browse all home improvement, DIY, renovation, smart home, and interior design guides.',
      robots: parseRobotsMeta(cms.globalSeo?.robotsDirective, false),
      alternates: { canonical: '/category/all' },
    }
  }
  const cat = cms.categories.find((c) => c.slug === slug)
  if (!cat) return { title: 'Category Not Found | SmartHouseRenovate' }
  return {
    title: cat.seoTitle || `${cat.label} | SmartHouseRenovate`,
    description: cat.seoDescription || `Browse practical ${cat.label.toLowerCase()} guides and tutorials.`,
    robots: parseRobotsMeta(cms.globalSeo?.robotsDirective, false),
    alternates: { canonical: `/category/${slug}` },
  }
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const cms = await readCmsDataAsync()
  const cat = slug === 'all' ? null : cms.categories.find((c) => c.slug === slug)
  if (slug !== 'all' && !cat) notFound()

  const title = slug === 'all' ? 'All Articles' : cat!.label
  const items = slug === 'all' ? cms.blogs : cms.blogs.filter((b) => b.category === title)

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="grow">
        <section className="border-b border-rule bg-[#eeeae0] py-10 sm:py-14">
          <div className={wrap}>
            <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              <Link href="/" className="hover:text-forest hover:underline">Home</Link>
              <span aria-hidden="true">/</span>
              <span className="text-forest">{title}</span>
            </nav>
            <p className={eyebrow}>Category Archive</p>
            <h1 className={`${sectionTitle} mt-2`}>{title}</h1>
            <p className="mt-3 max-w-[640px] text-sm leading-7 text-muted sm:text-base">
              {items.length} {items.length === 1 ? 'article' : 'articles'} with practical tips, planning advice, and step-by-step home ideas.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                href="/category/all"
                className={`border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${slug === 'all' ? 'border-forest bg-forest text-white' : 'border-rule bg-ivory text-forest hover:border-beige hover:bg-white'}`}
              >
                All Articles
              </Link>
              {cms.categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/category/${c.slug}`}
                  className={`border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${slug === c.slug ? 'border-forest bg-forest text-white' : 'border-rule bg-ivory text-forest hover:border-beige hover:bg-white'}`}
                >
                  {c.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className={`${wrap} py-12 sm:py-16`}>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((article) => (
              <article key={article.id} className="group flex flex-col border border-rule bg-white transition-colors hover:border-beige">
                <Link href={`/blog/${article.id}`} className="flex h-full w-full flex-col text-left">
                  <Photo image={article.image} alt={article.title} className="aspect-[3/2] w-full" />
                  <div className="flex grow flex-col px-5 pt-5 pb-4 sm:px-6">
                    <p className={eyebrow}>{article.category}</p>
                    <h2 className="mt-2 font-display text-[23px] leading-[1.24] text-forest group-hover:underline group-hover:decoration-beige group-hover:underline-offset-4">{article.title}</h2>
                    <p className="mt-2.5 pb-4 text-sm leading-6 text-muted">{article.intro}</p>
                    <div className="mt-auto flex items-center justify-between border-t border-rule pt-3 text-sm text-muted">
                      <span>{article.date} · {article.time} min read</span>
                      <span className="text-forest"><Icon name="arrow" /></span>
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
