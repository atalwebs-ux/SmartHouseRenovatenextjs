import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { categorySlug, smartHomeArticles } from '@/data/articles'
import { buildBlogSchemas, readCmsDataAsync, type CmsBlog } from '@/lib/cms'
import { buildBlogMetadata } from '@/lib/seo'
import { Icon, Photo, SiteFooter, SiteHeader } from '@/components/SiteShell'
import { eyebrow, sectionTitle, textLink, wrap } from '@/components/styles'

export const dynamic = 'force-dynamic'

function findBlog(blogs: CmsBlog[], id: string): CmsBlog | undefined {
  return blogs.find((b) => b.id === id) || smartHomeArticles.find((b) => b.id === id)
}

type TocItem = {
  id: string
  text: string
  level: 2 | 3
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function prepareBodyWithToc(rawHtml: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = []
  let idx = 0
  const html = rawHtml.replace(/<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi, (full, tag: string, attrs: string, inner: string) => {
    const text = stripHtml(inner)
    if (!text) return full
    const level = tag.toLowerCase() === 'h3' ? 3 : 2
    const idMatch = attrs.match(/\sid=["']([^"']+)["']/i)
    const id = idMatch ? idMatch[1] : `sec-${idx++}`
    toc.push({ id, text, level })
    if (idMatch) {
      return `<${tag}${attrs}>${inner}</${tag}>`
    }
    return `<${tag} id="${id}"${attrs}>${inner}</${tag}>`
  })
  return { html, toc }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const { slug } = await params
  if (slug.length > 2) {
    return {
      title: 'Article Not Found | SmartHouseRenovate',
      robots: { index: false, follow: false },
    }
  }
  const id = slug.length === 1 ? slug[0] : slug[1]
  const cms = await readCmsDataAsync()
  const article = findBlog(cms.blogs, id)
  if (!article) {
    return {
      title: 'Article Not Found | SmartHouseRenovate',
      robots: { index: false, follow: false },
    }
  }
  return buildBlogMetadata({ cms, article })
}

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params
  if (slug.length > 2) notFound()
  const isLegacyFlat = slug.length === 1
  const category = isLegacyFlat ? '' : slug[0]
  const id = isLegacyFlat ? slug[0] : slug[1]

  const cms = await readCmsDataAsync()
  const article = findBlog(cms.blogs, id)
  if (!article) notFound()

  const catSlug = categorySlug(article.category)
  if (isLegacyFlat || category !== catSlug) {
    permanentRedirect(`/blog/${catSlug}/${article.id}`)
  }

  const related = cms.blogs.filter((item) => item.category === article.category && item.id !== article.id)
  const moreStories = related.length >= 2 ? related.slice(0, 3) : cms.blogs.filter((item) => item.id !== article.id).slice(0, 3)
  const schemas = buildBlogSchemas(article)

  const { html: preparedBodyHtml, toc: bodyToc } = article.bodyHtml
    ? prepareBodyWithToc(article.bodyHtml)
    : { html: '', toc: [] }

  const sectionToc: TocItem[] = (article.sections || [])
    .filter((s) => s.heading.trim())
    .map((s, idx) => ({ id: `builder-sec-${idx}`, text: s.heading, level: 2 }))

  const fullToc: TocItem[] = [
    ...bodyToc,
    ...sectionToc,
    ...(article.tips.length > 0 ? [{ id: 'step-by-step-guide', text: 'Step-by-Step Guide', level: 2 as const }] : []),
  ]

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="grow">
        {schemas.map((s, idx) => (
          <script key={idx} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
        ))}
        <article className={`${wrap} py-10 sm:py-14`}>
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            <Link href="/" className="hover:text-forest hover:underline">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/category/${catSlug}`} className="text-[#795438] hover:text-forest hover:underline">{article.category}</Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-forest">{article.title}</span>
          </nav>

          {/* Centered Editorial Header + Featured Image */}
          <header className="mx-auto max-w-[920px] text-center">
            <Link href={`/category/${catSlug}`} className={`${eyebrow} inline-block hover:underline`}>
              {article.category} · {article.room}
            </Link>
            <h1 className="mt-3 font-display text-[32px] leading-[1.12] tracking-[-0.03em] text-forest sm:text-[46px]">
              {article.title}
            </h1>
            <p className="mx-auto mt-4 max-w-[740px] text-base leading-8 text-muted sm:text-lg">{article.intro}</p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-y border-rule py-3 text-sm text-muted">
              <span>
                By <strong className="font-semibold text-forest">{article.author}</strong>
                {article.authorRole ? ` (${article.authorRole})` : ''}
              </span>
              <span aria-hidden="true">·</span>
              <span>{article.date}</span>
              {article.updatedDate && article.updatedDate !== article.date && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Updated {article.updatedDate}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{article.time} min read</span>
            </div>

            {article.tags && article.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {article.tags.map((tag) => (
                  <span key={tag} className="border border-rule bg-[#eeeae0] px-2.5 py-1 text-xs font-semibold text-forest">
                    # {tag}
                  </span>
                ))}
              </div>
            )}

            <figure className="mt-7">
              <Photo image={article.image} alt={article.imageAlt || article.title} eager fit="natural" className="w-full border border-rule" />
              {article.imageCaption && (
                <figcaption className="mt-2 text-xs text-muted">{article.imageCaption}</figcaption>
              )}
            </figure>
          </header>

          {/* 2-Column Body + Sticky Table of Contents */}
          <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_310px]">
            <div className="min-w-0 space-y-6">
              {preparedBodyHtml ? (
                <div
                  className="space-y-4 text-base leading-8 text-charcoal [&_a]:font-semibold [&_a]:text-forest [&_a]:underline [&_a]:decoration-beige [&_blockquote]:border-l-2 [&_blockquote]:border-beige [&_blockquote]:pl-4 [&_blockquote]:italic [&_figcaption]:mt-2 [&_figcaption]:text-xs [&_figcaption]:text-muted [&_figure]:my-6 [&_h2]:mt-8 [&_h2]:scroll-mt-8 [&_h2]:font-display [&_h2]:text-[26px] [&_h2]:leading-tight [&_h2]:text-forest [&_h3]:mt-6 [&_h3]:scroll-mt-8 [&_h3]:font-display [&_h3]:text-[22px] [&_h3]:text-forest [&_h4]:mt-4 [&_h4]:font-display [&_h4]:text-[19px] [&_h4]:text-forest [&_hr]:my-6 [&_hr]:border-rule [&_img]:mx-auto [&_img]:my-4 [&_img]:block [&_img]:h-auto [&_img]:max-h-[680px] [&_img]:w-auto [&_img]:max-w-full [&_img]:border [&_img]:border-rule [&_img]:object-contain [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_table]:my-6 [&_table]:w-full [&_table]:border-collapse [&_table]:border [&_table]:border-rule [&_td]:border [&_td]:border-rule [&_td]:p-3 [&_td]:text-sm [&_th]:border [&_th]:border-rule [&_th]:bg-[#eeeae0] [&_th]:p-3 [&_th]:text-left [&_th]:text-sm [&_th]:font-semibold [&_th]:text-forest [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6"
                  dangerouslySetInnerHTML={{ __html: preparedBodyHtml }}
                />
              ) : null}

              {article.sections && article.sections.length > 0 && (
                <div className="space-y-6">
                  {article.sections.map((sec, idx) => (
                    <section key={idx} id={`builder-sec-${idx}`} className="scroll-mt-8 space-y-3">
                      {sec.heading && <h2 className="font-display text-[26px] text-forest sm:text-[30px]">{sec.heading}</h2>}
                      {sec.paragraphs && <p className="text-base leading-8 text-charcoal">{sec.paragraphs}</p>}
                      {sec.takeaway && (
                        <div className="border border-rule bg-[#eeeae0] p-5">
                          <p className={eyebrow}>Key Takeaway</p>
                          <p className="mt-1.5 text-sm leading-7 text-forest">{sec.takeaway}</p>
                        </div>
                      )}
                      {sec.quote && (
                        <blockquote className="border-l-2 border-beige pl-4 text-base italic text-muted">
                          {sec.quote}
                        </blockquote>
                      )}
                    </section>
                  ))}
                </div>
              )}

              {article.tips.length > 0 && (
                <section id="step-by-step-guide" className="scroll-mt-8 space-y-4">
                  <h2 className="font-display text-[26px] text-forest sm:text-[30px]">Step-by-Step Guide</h2>
                  <ol className="list-decimal space-y-4 pl-6 text-base leading-8 text-charcoal">
                    {article.tips.map((tip) => (
                      <li key={tip} className="pl-1">{tip}</li>
                    ))}
                  </ol>
                </section>
              )}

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

            {/* Sticky Table of Contents Sidebar */}
            <aside className="lg:sticky lg:top-6">
              <div className="border border-rule bg-[#fbfaf7] p-5 sm:p-6">
                <p className={eyebrow}>Table of Contents</p>
                <h2 className="mt-1.5 font-display text-[21px] text-forest">In This Guide</h2>
                {fullToc.length > 0 ? (
                  <nav aria-label="Table of contents" className="mt-4 max-h-[60vh] space-y-2 overflow-y-auto border-t border-rule pt-4 pr-1">
                    {fullToc.map((item, idx) => (
                      <a
                        key={`${item.id}-${idx}`}
                        href={`#${item.id}`}
                        className={`block text-sm leading-6 transition-colors hover:text-forest hover:underline ${
                          item.level === 3 ? 'pl-4 text-muted' : 'font-semibold text-forest'
                        }`}
                      >
                        {item.text}
                      </a>
                    ))}
                  </nav>
                ) : (
                  <p className="mt-3 border-t border-rule pt-3 text-xs leading-6 text-muted">
                    Use the headings in this guide to explore tips, materials, and room ideas.
                  </p>
                )}
                <div className="mt-5 border-t border-rule pt-4">
                  <Link href={`/category/${catSlug}`} className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-forest hover:underline">
                    More {article.category} <Icon name="arrow" size={15} />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </article>

        {/* Bottom Customizable CTA Strip */}
        <section className={`${wrap} pb-14 sm:pb-16`}>
          <div className="border border-[#b78b62]/45 bg-[#1f2c23] p-2 shadow-2xl sm:p-2.5">
            <div className="relative overflow-hidden border border-[#e1bc97]/25 bg-gradient-to-br from-deep via-forest to-[#1d2a21] px-6 py-9 text-ivory sm:px-12 sm:py-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(225,188,151,0.16),transparent_55%)]"
              />
              <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
                <div className="max-w-[640px]">
                  <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#e1bc97]">
                    <span className="h-px w-8 bg-[#e1bc97]" />
                    <span>{article.category}</span>
                  </p>
                  <h2 className="mt-3.5 font-display text-[28px] leading-[1.14] tracking-[-0.02em] text-ivory sm:text-[38px]">
                    {article.ctaStrip?.title || 'Ready to Start Your Next Home Project?'}
                  </h2>
                  <p className="mt-3.5 max-w-[580px] text-[15px] leading-7 text-[#dfd9c9] sm:text-base">
                    {article.ctaStrip?.description ||
                      'Explore more practical DIY guides, renovation tips, and room-by-room inspiration.'}
                  </p>
                </div>
                <div className="flex w-full flex-col items-start gap-2.5 lg:w-auto lg:items-end lg:border-l lg:border-[#e1bc97]/20 lg:pl-10">
                  {(() => {
                    const href = article.ctaStrip?.buttonLink || `/category/${catSlug}`
                    const label = article.ctaStrip?.buttonText || 'Explore All Guides'
                    const btnClass =
                      'inline-flex min-h-13 w-full items-center justify-center gap-3 bg-[#e1bc97] px-8 py-3.5 text-sm font-semibold tracking-wide text-[#1d2a21] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#f0d6b9] sm:w-auto'
                    return href.startsWith('http') ? (
                      <a href={href} target="_blank" rel="noopener noreferrer" className={btnClass}>
                        {label} <Icon name="arrow" size={18} />
                      </a>
                    ) : (
                      <Link href={href} className={btnClass}>
                        {label} <Icon name="arrow" size={18} />
                      </Link>
                    )
                  })()}
                  <span className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#e1bc97]/75">
                    SmartHouseRenovate Editorial
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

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
                  <Link href={`/blog/${categorySlug(item.category)}/${item.id}`} className="flex h-full w-full flex-col text-left">
                    <Photo image={item.image} alt={item.title} className="aspect-[3/2] w-full" />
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
