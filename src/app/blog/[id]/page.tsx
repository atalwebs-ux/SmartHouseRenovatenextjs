import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { categorySlug } from '@/data/articles'
import { buildBlogSchema, readCmsData } from '@/lib/cms'
import { Icon, Photo, SiteFooter, SiteHeader } from '@/components/SiteShell'
import { eyebrow, sectionTitle, textLink, wrap } from '@/components/styles'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const cms = readCmsData()
  const article = cms.blogs.find((b) => b.id === id)
  if (!article) return { title: 'Article Not Found | SmartHouseRenovate' }
  return {
    title: article.seo?.seoTitle || `${article.title} | SmartHouseRenovate`,
    description: article.seo?.seoDescription || article.intro,
    keywords: article.seo?.seoKeywords,
    robots: article.seo?.noIndex ? { index: false, follow: false } : undefined,
    alternates: article.seo?.canonicalUrl ? { canonical: article.seo.canonicalUrl } : undefined,
    openGraph: {
      title: article.seo?.ogTitle || article.title,
      description: article.seo?.ogDescription || article.intro,
      type: 'article',
    },
  }
}

export default async function BlogDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const cms = readCmsData()
  const article = cms.blogs.find((b) => b.id === id)
  if (!article) notFound()

  const catSlug = categorySlug(article.category)
  const related = cms.blogs.filter((item) => item.category === article.category && item.id !== article.id)
  const moreStories = related.length >= 2 ? related.slice(0, 3) : cms.blogs.filter((item) => item.id !== article.id).slice(0, 3)
  const schemaJson = JSON.stringify(buildBlogSchema(article))

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="grow">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaJson }} />
        <article className={`${wrap} py-10 sm:py-14`}>
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            <Link href="/" className="hover:text-forest hover:underline">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/category/${catSlug}`} className="text-[#795438] hover:text-forest hover:underline">{article.category}</Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-forest">{article.title}</span>
          </nav>

          <div className="max-w-[880px]">
            <Link href={`/category/${catSlug}`} className={`${eyebrow} inline-block hover:underline`}>
              {article.category} · {article.room}
            </Link>
            <h1 className="mt-3 font-display text-[32px] leading-[1.12] tracking-[-0.03em] text-forest sm:text-[46px]">
              {article.title}
            </h1>
            <p className="mt-4 text-base leading-8 text-muted sm:text-lg">{article.intro}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-rule py-3 text-sm text-muted">
              <span>By <strong className="font-semibold text-forest">{article.author}</strong></span>
              <span aria-hidden="true">·</span>
              <span>{article.date}</span>
              <span aria-hidden="true">·</span>
              <span>{article.time} min read</span>
            </div>

            <Photo image={article.image} alt={article.title} eager className="mt-7 aspect-[1.75] w-full" />

            <div className="mt-9 space-y-6">
              <h2 className="font-display text-[26px] text-forest sm:text-[30px]">Step-by-Step Guide</h2>
              <ol className="list-decimal space-y-4 pl-6 text-base leading-8 text-charcoal">
                {article.tips.map((tip) => (
                  <li key={tip} className="pl-1">{tip}</li>
                ))}
              </ol>

              <div className="border border-rule bg-[#eeeae0] p-6 sm:p-8">
                <p className={eyebrow}>Practical Takeaway</p>
                <p className="mt-2 text-sm leading-7 text-muted sm:text-base">
                  Focus on the changes you will notice every day in your {article.room.toLowerCase()}. Measure carefully, start with reliable materials, and build momentum one step at a time.
                </p>
                <Link href={`/category/${catSlug}`} className={`${textLink} mt-4`}>
                  Explore More in {article.category} <Icon name="arrow" size={17} />
                </Link>
              </div>
            </div>
          </div>
        </article>

        <section className="border-t border-rule bg-[#efede4] py-12 sm:py-16">
          <div className={wrap}>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className={eyebrow}>Keep Reading</p>
                <h2 className={`${sectionTitle} mt-2`}>More in {article.category}</h2>
              </div>
              <Link href={`/category/${catSlug}`} className={textLink}>
                View All {article.category} <Icon name="arrow" size={18} />
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {moreStories.map((item) => (
                <article key={item.id} className="group flex flex-col border border-rule bg-white">
                  <Link href={`/blog/${item.id}`} className="flex h-full w-full flex-col text-left">
                    <Photo image={item.image} alt={item.title} className="aspect-[1.52] w-full" />
                    <div className="flex grow flex-col px-5 pt-5 pb-4 sm:px-6">
                      <p className={eyebrow}>{item.category}</p>
                      <h3 className="mt-2 font-display text-[22px] leading-[1.24] text-forest group-hover:underline group-hover:decoration-beige group-hover:underline-offset-4">{item.title}</h3>
                      <p className="mt-2.5 pb-4 text-sm leading-6 text-muted">{item.intro}</p>
                      <div className="mt-auto flex items-center justify-between border-t border-rule pt-3 text-sm text-muted">
                        <span>{item.date} · {item.time} min read</span>
                        <span className="text-forest"><Icon name="arrow" /></span>
                      </div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
