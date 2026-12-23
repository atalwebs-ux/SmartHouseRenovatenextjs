'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { categorySlug, smartHomeArticles as fallbackSmartHome } from '@/data/articles'
import type { CmsBlog, CmsCategory } from '@/lib/cms'
import { Heading, Icon, Photo, SiteFooter, SiteHeader } from '@/components/SiteShell'
import { eyebrow, solid, textLink, wrap } from '@/components/styles'

function ArticleCard({ article }: { article: CmsBlog }) {
  return (
    <article className="group flex flex-col border border-rule bg-white transition-colors hover:border-beige">
      <Link href={`/blog/${article.id}`} className="flex h-full w-full flex-col text-left">
        <Photo image={article.image} alt={article.imageAlt || article.title} className="aspect-[1.52] w-full" />
        <div className="flex grow flex-col px-5 pt-5 pb-4 sm:px-6">
          <p className={eyebrow}>{article.category}</p>
          <h3 className="mt-2 font-display text-[24px] leading-[1.24] text-forest group-hover:underline group-hover:decoration-beige group-hover:underline-offset-4">
            {article.title}
          </h3>
          <p className="mt-2.5 pb-4 text-sm leading-6 text-muted">{article.intro}</p>
          <div className="mt-auto flex items-center justify-between border-t border-rule pt-3 text-sm text-muted">
            <span>{article.date} · {article.time} min read</span>
            <span className="text-forest"><Icon name="arrow" /></span>
          </div>
        </div>
      </Link>
    </article>
  )
}

function pickByCategories(blogs: CmsBlog[], matches: string[], count: number): CmsBlog[] {
  const lowered = matches.map((m) => m.toLowerCase())
  const primary = blogs.filter((b) => lowered.some((m) => b.category.toLowerCase().includes(m)))
  const rest = blogs.filter((b) => !primary.includes(b))
  return [...primary, ...rest].slice(0, count)
}

export default function SmartHouseClient({
  blogs: initialBlogs,
  categories: initialCategories,
}: {
  blogs: CmsBlog[]
  categories: CmsCategory[]
}) {
  const [blogs, setBlogs] = useState<CmsBlog[]>(initialBlogs)
  const [categories, setCategories] = useState<CmsCategory[]>(initialCategories)
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const catTrack = useRef<HTMLDivElement>(null)
  const catPaused = useRef(false)

  useEffect(() => {
    setBlogs(initialBlogs)
    setCategories(initialCategories)
  }, [initialBlogs, initialCategories])

  useEffect(() => {
    let active = true
    fetch('/api/admin/cms', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { blogs?: CmsBlog[]; categories?: CmsCategory[] } | null) => {
        if (!active || !d) return
        if (Array.isArray(d.blogs) && d.blogs.length) setBlogs(d.blogs)
        if (Array.isArray(d.categories) && d.categories.length) setCategories(d.categories)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let rafId = 0
    let last = 0
    const step = (now: number) => {
      const node = catTrack.current
      if (last && node && !catPaused.current) {
        const half = node.scrollWidth / 2
        if (half > node.clientWidth) {
          node.scrollLeft += ((now - last) / 1000) * 38
          if (node.scrollLeft >= half) {
            node.scrollLeft -= half
          }
        }
      }
      last = now
      rafId = window.requestAnimationFrame(step)
    }
    rafId = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  const featuredCards = (blogs.filter((b) => b.featured).length >= 3
    ? blogs.filter((b) => b.featured)
    : blogs
  ).slice(0, 3)

  const latestCards = blogs.slice(0, 6)
  const renovationCards = pickByCategories(blogs, ['renovation', 'improvement', 'remodeling'], 3)
  const smartCardsRaw = blogs.filter((b) => b.category.toLowerCase().includes('smart'))
  const smartCards: CmsBlog[] =
    smartCardsRaw.length >= 4
      ? smartCardsRaw.slice(0, 4)
      : [...smartCardsRaw, ...fallbackSmartHome.map((s) => ({ ...s }))].slice(0, 4)
  const diyCards = pickByCategories(blogs, ['diy', 'improvement'], 4)
  const popularArticles = [...blogs].sort((a, b) => b.reads - a.reads).slice(0, 5)

  const roomGroups = [
    { name: 'Living Room', fallbackImage: 'living' },
    { name: 'Bedroom', fallbackImage: 'bedroom' },
    { name: 'Kitchen', fallbackImage: 'kitchen' },
    { name: 'Bathroom', fallbackImage: 'bathroom' },
  ].map((r) => {
    const matched = blogs.filter(
      (b) => b.room.toLowerCase().includes(r.name.toLowerCase()) || b.title.toLowerCase().includes(r.name.toLowerCase()),
    )
    const links = (matched.length >= 2 ? matched : [...matched, ...blogs]).slice(0, 2)
    return {
      name: r.name,
      image: matched[0]?.image || r.fallbackImage,
      links,
    }
  })

  const subscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (email.trim()) {
      setSubmitted(true)
      setEmail('')
    }
  }

  return (
    <div id="home">
      <SiteHeader categories={categories} blogs={blogs} />

      <main id="main">
        <section aria-labelledby="hero-title" className={`${wrap} pt-6 sm:pt-9`}>
          <div className="grid bg-[#eeeae0] md:grid-cols-[0.9fr_1.1fr]">
            <div className="flex flex-col items-start justify-center px-6 py-10 sm:px-10 md:px-9 lg:px-10 xl:pr-8 xl:pl-[60px]">
              <p className={`${eyebrow} flex items-center gap-2.5`}><span className="h-px w-6 bg-beige" /> THE HOME EDIT</p>
              <h1 id="hero-title" className="mt-4 max-w-[560px] font-display text-[clamp(2.1rem,3.6vw,3.35rem)] leading-[1.08] tracking-[-0.04em] text-forest">
                Smart Home Improvement Ideas for Every Space
              </h1>
              <p className="mt-5 max-w-[430px] text-[15px] leading-[1.75] text-muted sm:text-base">
                Discover simple home renovation tips, creative DIY projects, and fresh interior design ideas to make every corner of your home feel special.
              </p>
              <a href="#categories" className={`${solid} mt-7`}>Explore Home Ideas <Icon name="arrow" size={18} /></a>
            </div>
            <figure className="relative">
              <Photo image="hero" eager className="aspect-[1.42] h-full w-full md:aspect-auto md:min-h-[460px] xl:min-h-[493px]" />
              <figcaption className="absolute right-0 bottom-0 flex items-center gap-2 bg-forest px-3.5 py-2.5 text-[12px] font-medium tracking-wide text-white">
                <span className="size-1.5 rounded-full bg-[#ddb48d]" /> The Living Room Edit
              </figcaption>
            </figure>
          </div>
        </section>

        <section id="categories" className={`${wrap} scroll-mt-6 py-14 sm:py-16`}>
          <Heading tag="Find your next project" title="Popular Categories" center />
          <div
            ref={catTrack}
            onMouseEnter={() => { catPaused.current = true }}
            onMouseLeave={() => { catPaused.current = false }}
            onFocus={() => { catPaused.current = true }}
            onBlur={() => { catPaused.current = false }}
            onTouchStart={() => { catPaused.current = true }}
            onTouchEnd={() => { catPaused.current = false }}
            className="mt-7 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] lg:gap-4 [&::-webkit-scrollbar]:hidden"
          >
            {[...categories, ...categories].map((category, index) => {
              const duplicate = index >= categories.length
              return (
                <Link
                  key={`${category.slug}-${index}`}
                  href={`/category/${category.slug}`}
                  tabIndex={duplicate ? -1 : undefined}
                  aria-hidden={duplicate || undefined}
                  className="group flex min-h-[117px] w-[190px] shrink-0 flex-col items-center justify-center gap-2.5 border border-rule bg-[#fbfaf7] px-3 py-3 text-center text-sm font-semibold text-forest transition-colors hover:border-beige hover:bg-white sm:w-[240px]"
                >
                  <span className="grid size-11 place-items-center rounded-full bg-[#eee8db] text-forest group-hover:bg-[#e8dfcd]">
                    <Icon name={category.icon || 'improvement'} size={23} />
                  </span>
                  {category.label}
                </Link>
              )
            })}
          </div>
        </section>

        <section className={`${wrap} pb-14 sm:pb-16`} aria-labelledby="featured-heading">
          <div className="mb-7 border-t border-rule pt-9">
            <Heading tag="Featured Articles" title="Featured Home Ideas" />
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {featuredCards.map((item, idx) => (
              <article key={item.id} className="group flex flex-col border border-rule bg-white transition-colors hover:border-beige">
                <Link href={`/blog/${item.id}`} className="flex h-full flex-col">
                  <Photo image={item.image} alt={item.imageAlt || item.title} className="aspect-[1.38] w-full" />
                  <div className="flex grow flex-col items-start p-6 sm:p-7">
                    <p className={eyebrow}>{item.category}</p>
                    <h3 id={idx === 0 ? 'featured-heading' : undefined} className="mt-2.5 font-display text-[24px] leading-[1.2] tracking-[-0.02em] text-forest group-hover:underline group-hover:decoration-beige group-hover:underline-offset-4 sm:text-[26px]">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-muted">{item.intro}</p>
                    <p className="mt-4 text-xs font-medium text-muted">
                      By <span className="text-forest">{item.author}</span> · {item.date}
                    </p>
                    <span className={`${textLink} mt-auto pt-4`}>Read More <Icon name="arrow" size={18} /></span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section id="latest" className={`${wrap} scroll-mt-6 pb-14 sm:pb-16`}>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <Heading tag="Fresh from the blog" title="Latest Articles" />
            <Link href="/category/all" className={textLink}>View All Articles <Icon name="arrow" size={18} /></Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {latestCards.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </section>

        <section className="border-t border-rule bg-[#efede4] py-14 sm:py-16" aria-labelledby="renovation-heading">
          <div className={wrap}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <Heading
                tag="Plan · Budget · Upgrade"
                title="Home Improvement & Renovation Ideas"
                text="Discover some of the most useful home decor ideas, budget-friendly home improvement tips, handy home repair techniques and home decor inspiration that will help you make a space you love."
              />
              <Link href={`/category/${categories.find((c) => c.slug.includes('renovat'))?.slug || 'all'}`} className={textLink}>
                More Renovation <Icon name="arrow" size={18} />
              </Link>
            </div>
            <div className="mt-7 grid gap-6 md:grid-cols-3">
              {renovationCards.map((item, idx) => (
                <article key={item.id} className="group flex flex-col border border-rule bg-white transition-colors hover:border-beige">
                  <Link href={`/blog/${item.id}`} className="flex h-full flex-col text-left">
                    <Photo image={item.image} alt={item.imageAlt || item.title} className="aspect-[1.45] w-full" />
                    <div className="flex grow flex-col p-6">
                      <p className={eyebrow}>{item.category} · {['Plan', 'Budget', 'Upgrade'][idx] || 'Guide'}</p>
                      <h3 id={idx === 0 ? 'renovation-heading' : undefined} className="mt-2.5 font-display text-[23px] leading-[1.22] text-forest group-hover:underline group-hover:decoration-beige group-hover:underline-offset-4">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 pb-4 text-sm leading-6 text-muted">{item.intro}</p>
                      <div className="mt-auto flex items-center justify-between border-t border-rule pt-3 text-xs font-medium text-muted">
                        <span>By <span className="text-forest">{item.author}</span> · {item.date}</span>
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest">Read More <Icon name="arrow" size={16} /></span>
                      </div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="smart-home" className={`${wrap} scroll-mt-6 py-14 sm:py-16`}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Heading
              tag="Smart Home & Technology"
              title="Home Improvement Ideas to Make Your Home Smarter"
              text="Discover smart lighting, home security, daily automation and energy-efficient gadgets. Learn some home remodeling tips and home decor ideas to make your home smarter, comfier and stylish."
            />
            <Link href="/category/smart-home" className={solid}>Explore Smart Home <Icon name="arrow" size={18} /></Link>
          </div>
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {smartCards.map((item) => (
              <article key={item.id} className="group flex flex-col border border-rule bg-white transition-colors hover:border-beige">
                <Link href={`/blog/${item.id}`} className="flex h-full w-full flex-col text-left">
                  <Photo image={item.image} alt={item.imageAlt || item.title} className="aspect-[1.45] w-full" />
                  <div className="flex grow flex-col p-5">
                    <p className={eyebrow}>{item.category}</p>
                    <h3 className="mt-2 font-display text-[20px] leading-[1.26] text-forest group-hover:underline group-hover:decoration-beige group-hover:underline-offset-4">
                      {item.title}
                    </h3>
                    <p className="mt-2 pb-3 text-sm leading-6 text-muted">{item.intro}</p>
                    <div className="mt-auto flex items-center justify-between border-t border-rule pt-3 text-xs font-medium text-muted">
                      <span>{item.date}</span>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-forest">Read <Icon name="arrow" size={15} /></span>
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-rule bg-[#efede4] py-14 sm:py-16">
          <div className={wrap}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <Heading
                tag="DIY Projects & Home Maintenance"
                title="Creative DIY Home Projects for Every Home"
                text="Explore beginner-friendly tutorials, simple repair ideas, and step-by-step DIY guides with the right tools and materials. Discover easy home improvement tips to make your space more functional, beautiful, and comfortable."
              />
              <Link href="/category/diy-projects" className={textLink}>More DIY Projects <Icon name="arrow" size={18} /></Link>
            </div>
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {diyCards.map((article) => (
                <article key={article.id} className="group flex flex-col border border-rule bg-white transition-colors hover:border-beige">
                  <Link href={`/blog/${article.id}`} className="flex h-full w-full flex-col text-left">
                    <Photo image={article.image} alt={article.imageAlt || article.title} className="aspect-[1.45] w-full" />
                    <div className="flex grow flex-col p-5">
                      <span className={eyebrow}>{article.category}</span>
                      <h3 className="mt-2 font-display text-[21px] leading-[1.24] text-forest group-hover:underline group-hover:decoration-beige group-hover:underline-offset-4">
                        {article.title}
                      </h3>
                      <p className="mt-2 pb-3 text-sm leading-6 text-muted">{article.intro}</p>
                      <span className="mt-auto inline-flex items-center gap-2 border-t border-rule pt-3 text-sm font-semibold text-forest">Read Guide <Icon name="arrow" size={16} /></span>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={`${wrap} py-14 sm:py-16`}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Heading
              tag="Interior Design & Inspiration"
              title="Home Improvement Ideas To Inspire Each Room"
              text="Discover creative room decor, innovative materials and effective ideas for your home decor with room specific tips and hints."
            />
            <Link href="/category/home-decor" className={textLink}>More Home Decor <Icon name="arrow" size={18} /></Link>
          </div>
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {roomGroups.map((room) => (
              <article key={room.name} className="flex flex-col border border-rule bg-[#fbfaf7]">
                <Link href={`/category/${categorySlug(room.links[0]?.category || 'all')}`} className="group relative block bg-forest text-white">
                  <Photo image={room.image} alt={room.name} className="aspect-[1.15]" />
                  <div className="flex min-h-12 items-center justify-between gap-1 bg-deep px-4">
                    <span className="font-display text-lg">{room.name}</span>
                    <Icon name="up" size={16} />
                  </div>
                </Link>
                <ul className="divide-y divide-rule px-4 py-1">
                  {room.links.map((item) => (
                    <li key={item.id}>
                      <Link href={`/blog/${item.id}`} className="flex w-full items-center justify-between gap-2 py-3 text-left text-sm font-medium text-forest hover:underline">
                        <span className="line-clamp-2">{item.title}</span>
                        <Icon name="arrow" size={15} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <div className={`${wrap} grid gap-8 pb-14 md:grid-cols-2 sm:pb-16`}>
          <section className="bg-[#eeeae0] p-6 sm:p-9">
            <Heading tag="Why Choose SmartHouseRenovate?" title="Home Improvement Made Easy and Attainable" />
            <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
              Whether you&apos;re a first-time homeowner or a seasoned expert, we have helpful, research-based information and ideas to make home improvement a breeze.
            </p>
            <ul className="mt-5 space-y-3 text-sm font-medium text-forest">
              {[
                'Clear information presented at everyday level',
                'Do-it-Yourself Home Improvement Advice for Everyday Places',
                'Information that is reliable and based on research.',
                'Creative ideas for any budget and ability',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Icon name="check" size={17} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="border-t border-rule pt-7">
            <Heading tag="Popular Articles" title="Most Popular Home Guides" />
            <div className="mt-4">
              {popularArticles.map((item, index) => (
                <Link key={item.id} href={`/blog/${item.id}`} className="group flex min-h-14 w-full items-center gap-3 border-b border-rule py-3 text-left hover:border-beige">
                  <span className={eyebrow}>0{index + 1}</span>
                  <span className="grow">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                      {item.category} · {item.reads.toLocaleString()} reads
                    </span>
                    <span className="mt-0.5 block text-sm font-semibold text-forest group-hover:underline">{item.title}</span>
                  </span>
                  <Icon name="arrow" size={18} />
                </Link>
              ))}
            </div>
          </section>
        </div>

        <section aria-labelledby="newsletter-title" className="bg-forest py-11 text-ivory sm:py-13">
          <div className={`${wrap} grid items-center gap-6 md:grid-cols-[1fr_0.9fr] lg:gap-16`}>
            <div>
              <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.19em] text-[#f0cfaa]">
                <Icon name="mail" size={17} /> THE HOME EDIT
              </p>
              <h2 id="newsletter-title" className="mt-2 font-display text-[36px] leading-tight tracking-[-0.035em] sm:text-[43px]">
                Fresh Ideas, Delivered.
              </h2>
              <p className="mt-2 text-sm leading-6">
                Get a weekly dose of home improvement tips, DIY projects, beautiful room inspiration, and creative ideas to make your home feel special.
              </p>
            </div>
            <form onSubmit={subscribe}>
              <label htmlFor="newsletter-email" className="mb-2 block text-sm font-medium">Email address</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setSubmitted(false) }}
                  className="min-h-12 min-w-0 flex-1 bg-ivory px-4 text-sm text-charcoal outline-offset-2 placeholder:text-muted focus-visible:outline-white"
                />
                <button type="submit" className="min-h-12 bg-[#d9b38c] px-5 text-sm font-semibold text-deep hover:bg-[#edc9a3]">
                  Subscribe <span className="sr-only">to newsletter preview</span>
                </button>
              </div>
              <p role="status" className="mt-2 text-sm leading-5">
                {submitted ? 'Thanks for trying the preview. No email was saved or sent.' : 'Preview only. No emails are stored or sent.'}
              </p>
            </form>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
