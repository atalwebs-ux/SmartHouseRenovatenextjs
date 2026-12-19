'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  articles,
  categories,
  categorySlug,
  featured,
  guides,
  renovationFeature,
  repairsGuide,
  roomInspiration,
  smartHomeArticles,
  toolsGuide,
  uniqueLibrary,
  type Article,
} from '@/data/articles'
import {
  Heading,
  Icon,
  Photo,
  SiteFooter,
  SiteHeader,
  eyebrow,
  solid,
  textLink,
  wrap,
} from '@/components/SiteShell'

function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="group flex flex-col border border-rule bg-white transition-colors hover:border-beige">
      <Link href={`/blog/${article.id}`} className="flex h-full w-full flex-col text-left">
        <Photo image={article.image} className="aspect-[1.52] w-full" />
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

export default function SmartHouseClient() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const catTrack = useRef<HTMLDivElement>(null)
  const catPaused = useRef(false)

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

  const popularArticles = [...uniqueLibrary]
    .sort((a, b) => b.reads - a.reads)
    .slice(0, 5)

  const subscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (email.trim()) {
      setSubmitted(true)
      setEmail('')
    }
  }

  return (
    <div id="home">
      <SiteHeader />

      <main id="main">
        <section aria-labelledby="hero-title" className={`${wrap} pt-6 sm:pt-9`}>
          <div className="grid bg-[#eeeae0] md:grid-cols-[0.9fr_1.1fr]">
            <div className="flex flex-col items-start justify-center px-6 py-10 sm:px-10 md:px-9 lg:px-10 xl:pr-8 xl:pl-[60px]">
              <p className={`${eyebrow} flex items-center gap-2.5`}><span className="h-px w-6 bg-beige" /> The Home Edit</p>
              <h1 id="hero-title" className="mt-4 max-w-[560px] font-display text-[clamp(2.1rem,3.6vw,3.35rem)] leading-[1.08] tracking-[-0.04em] text-forest">
                Transform Your Home with <span className="font-normal italic">Smart Ideas</span> &amp; Practical Solutions
              </h1>
              <p className="mt-5 max-w-[430px] text-[15px] leading-[1.75] text-muted sm:text-base">
                SmartHouseRenovate brings you approachable renovation advice, weekend DIY projects, and timeless interior design ideas for every room.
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

        <section id="categories" className={`${wrap} scroll-mt-6 pt-[60px] pb-[66px]`}>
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
                  key={`${category.label}-${index}`}
                  href={`/category/${category.slug}`}
                  tabIndex={duplicate ? -1 : undefined}
                  aria-hidden={duplicate || undefined}
                  className="group flex min-h-[117px] w-[190px] shrink-0 flex-col items-center justify-center gap-2.5 border border-rule bg-[#fbfaf7] px-3 py-3 text-center text-sm font-semibold text-forest transition-colors hover:border-beige hover:bg-white sm:w-[240px]"
                >
                  <span className="grid size-11 place-items-center rounded-full bg-[#eee8db] text-forest group-hover:bg-[#e8dfcd]">
                    <Icon name={category.icon} size={23} />
                  </span>
                  {category.label}
                </Link>
              )
            })}
          </div>
        </section>

        <section className={`${wrap} pb-16 sm:pb-20`} aria-labelledby="featured-heading">
          <div className="mb-7 border-t border-rule pt-9">
            <Heading tag="Featured Articles" title="Featured Home Ideas" />
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[featured, articles[0], articles[1]].map((item, idx) => (
              <article key={item.id} className="group flex flex-col border border-rule bg-white transition-colors hover:border-beige">
                <Link href={`/blog/${item.id}`} className="flex h-full flex-col">
                  <Photo image={item.image} className="aspect-[1.38] w-full" />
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

        <section id="latest" className={`${wrap} scroll-mt-6 pb-16 sm:pb-20`}>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <Heading tag="Fresh from the blog" title="Latest Articles" />
            <Link href="/category/all" className={textLink}>View All Articles <Icon name="arrow" size={18} /></Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {articles.slice(0, 6).map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </section>

        <section className="border-t border-rule bg-[#efede4] py-14 sm:py-16" aria-labelledby="renovation-heading">
          <div className={wrap}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <Heading tag="Plan · Budget · Upgrade" title="Home Improvement & Renovation Ideas" text="Practical guidance on renovation planning, smart budgeting, essential repairs, and lasting upgrades." />
              <Link href="/category/renovation" className={textLink}>More Renovation <Icon name="arrow" size={18} /></Link>
            </div>
            <div className="mt-7 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
              <article className="group flex flex-col border border-rule bg-white transition-colors hover:border-beige">
                <Link href={`/blog/${renovationFeature.id}`} className="flex h-full flex-col">
                  <Photo image={renovationFeature.image} className="aspect-[1.75] w-full" />
                  <div className="flex grow flex-col items-start p-6 sm:p-8">
                    <p className={eyebrow}>{renovationFeature.category} · Planning &amp; Upgrades</p>
                    <h3 id="renovation-heading" className="mt-2.5 font-display text-[26px] leading-[1.2] text-forest group-hover:underline group-hover:decoration-beige group-hover:underline-offset-4 sm:text-[32px]">
                      {renovationFeature.title}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-muted sm:text-base">{renovationFeature.intro}</p>
                    <p className="mt-4 text-xs font-medium text-muted">
                      By <span className="text-forest">{renovationFeature.author}</span> · {renovationFeature.date}
                    </p>
                    <span className={`${textLink} mt-4`}>Read More <Icon name="arrow" size={18} /></span>
                  </div>
                </Link>
              </article>
              <div className="flex flex-col justify-between gap-4">
                {[guides[1], guides[2], repairsGuide].map((item, idx) => (
                  <Link key={item.id} href={`/blog/${item.id}`} className="group flex flex-1 flex-col justify-center border border-rule bg-[#fbfaf7] p-5 text-left transition-colors hover:border-beige hover:bg-white sm:p-6">
                    <span className={eyebrow}>{['Renovation Planning', 'Budgeting', 'Repairs & Upgrades'][idx]}</span>
                    <span className="mt-2 font-display text-[21px] leading-[1.25] text-forest group-hover:underline group-hover:decoration-beige group-hover:underline-offset-4">
                      {item.title}
                    </span>
                    <span className="mt-2 text-sm leading-6 text-muted">{item.intro}</span>
                    <span className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-forest">Read More <Icon name="arrow" size={16} /></span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="smart-home" className={`${wrap} scroll-mt-6 py-16 sm:py-20`}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Heading tag="Smart Home & Technology" title="Make Your Home Smarter" text="Smart lighting, home security, everyday automation, smart devices, and energy efficiency made simple." />
            <Link href="/category/smart-home" className={solid}>Explore Smart Home <Icon name="arrow" size={18} /></Link>
          </div>
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {smartHomeArticles.map((item) => (
              <article key={item.id} className="group flex flex-col border border-rule bg-white transition-colors hover:border-beige">
                <Link href={`/blog/${item.id}`} className="flex h-full w-full flex-col text-left">
                  <Photo image={item.image} className="aspect-[1.45] w-full" />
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

        <section className="border-y border-rule bg-[#efede4] py-16 sm:py-20">
          <div className={wrap}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <Heading tag="DIY Projects & Home Maintenance" title="Simple DIY Projects for Every Home" text="Beginner-friendly tutorials, home repair and maintenance guides, and step-by-step projects with the right tools and materials." />
              <Link href="/category/diy-projects" className={textLink}>More DIY Projects <Icon name="arrow" size={18} /></Link>
            </div>
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { article: guides[0], label: 'Step-by-Step Tutorial' },
                { article: articles[0], label: 'Beginner-Friendly DIY' },
                { article: repairsGuide, label: 'Repair & Maintenance' },
                { article: toolsGuide, label: 'Tools & Materials' },
              ].map(({ article, label }) => (
                <article key={article.id} className="group flex flex-col border border-rule bg-white transition-colors hover:border-beige">
                  <Link href={`/blog/${article.id}`} className="flex h-full w-full flex-col text-left">
                    <Photo image={article.image} className="aspect-[1.45] w-full" />
                    <div className="flex grow flex-col p-5">
                      <span className={eyebrow}>{label}</span>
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

        <section className={`${wrap} py-16 sm:py-20`}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Heading tag="Interior Design & Inspiration" title="Find Inspiration for Every Room" text="Explore thoughtful layouts, materials, and practical guides room by room." />
            <Link href="/category/home-decor" className={textLink}>More Home Decor <Icon name="arrow" size={18} /></Link>
          </div>
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {roomInspiration.map((room) => (
              <article key={room.name} className="flex flex-col border border-rule bg-[#fbfaf7]">
                <Link href={`/category/${categorySlug(room.links[0].category)}`} className="group relative block bg-forest text-white">
                  <Photo image={room.image} className="aspect-[1.15]" />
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

        <div className={`${wrap} grid gap-8 pb-16 md:grid-cols-2 sm:pb-20`}>
          <section className="bg-[#eeeae0] p-6 sm:p-9">
            <Heading tag="Why SmartHouseRenovate?" title="Practical Ideas for Better Living" />
            <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
              We make home improvement approachable with clear, research-backed guidance you can actually use—no matter your budget or experience level.
            </p>
            <ul className="mt-5 space-y-3 text-sm font-medium text-forest">
              {[
                'Easy-to-understand information without technical jargon',
                'Practical home improvement guidance for real homes',
                'Research-based educational content you can trust',
                'Useful ideas for different budgets and skill levels',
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
                <Icon name="mail" size={17} /> The Sunday Edit
              </p>
              <h2 id="newsletter-title" className="mt-2 font-display text-[36px] leading-tight tracking-[-0.035em] sm:text-[43px]">
                Good ideas, delivered.
              </h2>
              <p className="mt-2 text-sm leading-6">A weekly note with projects to try, rooms to love, and ideas worth saving.</p>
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
