'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { imagery, navigation, uniqueLibrary, categorySlug, type ImageKey } from '@/data/articles'
import type { CmsBlog, CmsCategory } from '@/lib/cms'
import { wrap, eyebrow, sectionTitle } from '@/components/styles'

const icons: Record<string, ReactNode> = {
  logo: <><path d="M2 11 12 3l10 8M5 10v11h14V10M9 21v-6h6v6"/><path d="M10 10h4"/></>,
  arrow: <path d="M3 12h17m-6-6 6 6-6 6"/>,
  up: <path d="M6 18 18 6M8 6h10v10"/>,
  search: <><circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/></>,
  menu: <path d="M3 6h18M3 12h18M3 18h18"/>,
  close: <path d="m5 5 14 14M19 5 5 19"/>,
  diy: <><path d="m13 7 4-4 4 4-4 4m-4-4 4 4-9 9H4v-4Zm-3 3 4 4M5 4l3 3m-4 5 2 2m13 1 2 2m-7 2 2 2"/></>,
  renovation: <><path d="M3 20h18M5 17V7h14v10M3 7l9-4 9 4"/><path d="M9 17v-5h6v5"/></>,
  kitchen: <><rect x="4" y="3" width="16" height="18" rx="1"/><path d="M4 8h16m-12 4h8m-8 0v5h8v-5M8 5.5h.01m4 0h.01m4 0h.01"/></>,
  decor: <><path d="M7 10 9 3h6l2 7ZM12 10v10m-5 1h10m0-11v4"/></>,
  improvement: <><path d="m3 10 9-7 9 7m-2-1v12H5V9m4 6h6m-3-3v6"/></>,
  smart: <><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2v.3h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2Z"/></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="1"/><path d="m4 7 8 6 8-6"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  chevron: <path d="m6 9 6 6 6-6"/>,
}

export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{icons[name]}</svg>
}

export function Photo({ image, className = '', eager = false, alt, fit = 'cover' }: { image: string; className?: string; eager?: boolean; alt?: string; fit?: 'cover' | 'natural' }) {
  const [failed, setFailed] = useState<string | null>(null)
  const src =
    image.startsWith('http') || image.startsWith('/') || image.startsWith('data:')
      ? image
      : image === 'renovation-before-after'
        ? '/editorial/renovation-before-after.jpg'
        : `/editorial/${image}.webp`
  const label = alt || (image in imagery ? imagery[image as ImageKey] : 'Home renovation inspiration')
  if (fit === 'natural') {
    return <div className={`relative overflow-hidden bg-[#e5dfd0] ${className}`}>
      {failed === image
        ? <div role="img" aria-label={label} className="grid min-h-[260px] place-content-center justify-items-center gap-2 p-4 text-center text-sm text-forest"><Icon name="logo" size={33} />Image unavailable</div>
        : <img className="mx-auto block h-auto max-h-[680px] w-full object-contain" src={src} alt={label} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} onError={() => setFailed(image)} />}
    </div>
  }
  return <div className={`relative overflow-hidden bg-[#e5dfd0] ${className}`}>
    {failed === image
      ? <div role="img" aria-label={label} className="absolute inset-0 grid place-content-center justify-items-center gap-2 p-4 text-center text-sm text-forest"><Icon name="logo" size={33} />Image unavailable</div>
      : <img className="absolute inset-0 size-full object-cover" src={src} alt={label} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} onError={() => setFailed(image)} />}
  </div>
}

export function Brand({ light = false }: { light?: boolean }) {
  return <Link href="/" aria-label="SmartHouseRenovate home" className={`inline-flex min-h-11 shrink-0 items-center gap-2.5 ${light ? 'text-ivory' : 'text-forest'}`}>
    <span className={`grid size-9 place-items-center overflow-hidden sm:size-10 ${light ? 'rounded-sm bg-ivory p-0.5' : ''}`}>
      <img src="/logo.png" alt="" className="size-full object-contain" />
    </span>
    <span className="font-display text-[19px] font-bold leading-none tracking-[-0.055em] sm:text-[23px]">SmartHouse<span className={light ? 'text-[#e1bc97]' : 'text-[#865e3d]'}>Renovate</span><span className="text-[15px]">.</span></span>
  </Link>
}

export function Heading({ tag, title, text, center = false }: { tag: string; title: string; text?: string; center?: boolean }) {
  return <div className={center ? 'text-center' : ''}>
    <p className={eyebrow}>{tag}</p>
    <h2 className={`${sectionTitle} mt-2.5`}>{title}</h2>
    {text && <p className="mt-3 text-sm leading-7 text-muted sm:text-base">{text}</p>}
  </div>
}

const pageLinks = [
  { label: 'Gallery', href: '/gallery' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms & Conditions', href: '/terms' },
]

export function SiteHeader({
  categories: propCategories,
  blogs: propBlogs,
}: {
  categories?: CmsCategory[]
  blogs?: CmsBlog[]
} = {}) {
  const [menu, setMenu] = useState(false)
  const [catMenu, setCatMenu] = useState(false)
  const [mobileCatMenu, setMobileCatMenu] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [liveCategories, setLiveCategories] = useState<CmsCategory[]>(
    propCategories ?? navigation.map((c) => ({ ...c })),
  )
  const [liveBlogs, setLiveBlogs] = useState<CmsBlog[]>(
    propBlogs ?? uniqueLibrary.map((b) => ({ ...b })),
  )
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (propCategories && propBlogs) return
    let active = true
    fetch('/api/admin/cms')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { categories?: CmsCategory[]; blogs?: CmsBlog[] } | null) => {
        if (!active || !d) return
        if (Array.isArray(d.categories) && d.categories.length) setLiveCategories(d.categories)
        if (Array.isArray(d.blogs) && d.blogs.length) setLiveBlogs(d.blogs)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [propCategories, propBlogs])

  useEffect(() => {
    const node = dialog.current
    if (searchOpen && node && !node.open) {
      node.showModal()
      node.querySelector<HTMLInputElement>('#site-search')?.focus()
    }
    if (!searchOpen && node?.open) node.close()
  }, [searchOpen])

  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const results = terms.length
    ? liveBlogs.filter((item) => terms.every((word) => `${item.title} ${item.category} ${item.room} ${item.intro}`.toLowerCase().includes(word)))
    : liveBlogs.slice(0, 5)

  return <>
    <a className="sr-only z-50 bg-white p-3 text-forest focus:not-sr-only focus:absolute" href="#main">Skip to content</a>
    <header className="relative z-20 border-b border-rule bg-ivory">
      <div className={`${wrap} flex min-h-[77px] items-center justify-between gap-1 sm:gap-4 xl:gap-7`}>
        <Brand />
        <nav aria-label="Main navigation" className="hidden min-[1160px]:flex items-center gap-4 xl:gap-6">
          <Link href="/" onClick={() => setCatMenu(false)} className="inline-flex min-h-11 items-center text-sm font-semibold text-forest hover:underline hover:underline-offset-4">Home</Link>
          <div className="relative" onMouseEnter={() => setCatMenu(true)} onMouseLeave={() => setCatMenu(false)}>
            <button type="button" onClick={() => setCatMenu((v) => !v)} aria-expanded={catMenu} aria-haspopup="true" className="inline-flex min-h-11 items-center gap-1 whitespace-nowrap text-sm font-medium text-charcoal hover:text-forest hover:underline hover:underline-offset-4">
              Categories <Icon name="chevron" size={16} />
            </button>
            {catMenu && <div className="absolute top-full left-0 z-30 min-w-[230px] border border-rule bg-ivory py-2 shadow-lg">
              {liveCategories.map((category) => <Link key={category.slug || category.label} href={`/category/${category.slug || categorySlug(category.label)}`} onClick={() => setCatMenu(false)} className="flex min-h-10 items-center px-4 text-sm font-medium text-charcoal hover:bg-white hover:text-forest">{category.nav || category.label}</Link>)}
              <Link href="/category/all" onClick={() => setCatMenu(false)} className="mt-1 flex min-h-10 items-center border-t border-rule px-4 text-sm font-semibold text-forest hover:bg-white">All Articles</Link>
            </div>}
          </div>
          {pageLinks.map((item) => <Link key={item.href} href={item.href} onClick={() => setCatMenu(false)} className="inline-flex min-h-11 items-center whitespace-nowrap text-sm font-medium text-charcoal hover:text-forest hover:underline hover:underline-offset-4">{item.label}</Link>)}
        </nav>
        <div className="flex shrink-0 items-center">
          <button type="button" onClick={() => { setQuery(''); setMenu(false); setCatMenu(false); setSearchOpen(true) }} aria-label="Search articles" className="flex min-h-11 min-w-11 items-center justify-center gap-2 text-sm font-semibold text-forest hover:bg-white min-[1160px]:pl-3 min-[1160px]:border-l min-[1160px]:border-rule"><Icon name="search" size={21} /><span className="hidden xl:inline">Search</span></button>
          <button type="button" onClick={() => setMenu(!menu)} aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} aria-controls="mobile-menu" className="grid size-11 place-items-center text-forest hover:bg-white min-[1160px]:hidden"><Icon name={menu ? 'close' : 'menu'} /></button>
        </div>
      </div>
      <nav id="mobile-menu" aria-label="Mobile navigation" hidden={!menu} className={`${wrap} border-t border-rule py-2 min-[1160px]:hidden`}>
        <Link href="/" onClick={() => setMenu(false)} className="flex min-h-11 items-center text-sm font-semibold text-forest">Home</Link>
        <button type="button" onClick={() => setMobileCatMenu((v) => !v)} aria-expanded={mobileCatMenu} className="flex min-h-11 w-full items-center justify-between text-sm font-medium text-forest">
          Categories <Icon name="chevron" size={16} />
        </button>
        {mobileCatMenu && <div className="border-l border-rule pl-4">
          {liveCategories.map((category) => <Link key={category.slug || category.label} href={`/category/${category.slug || categorySlug(category.label)}`} onClick={() => { setMenu(false); setMobileCatMenu(false) }} className="flex min-h-10 items-center text-sm text-charcoal hover:text-forest">{category.nav || category.label}</Link>)}
          <Link href="/category/all" onClick={() => { setMenu(false); setMobileCatMenu(false) }} className="flex min-h-10 items-center text-sm font-semibold text-forest">All Articles</Link>
        </div>}
        {pageLinks.map((item) => <Link key={item.href} href={item.href} onClick={() => setMenu(false)} className="flex min-h-11 w-full items-center text-left text-sm text-forest">{item.label}</Link>)}
      </nav>
    </header>

    <dialog ref={dialog} aria-labelledby="search-dialog-title" onCancel={() => setSearchOpen(false)} onClick={(e) => { if (e.target === e.currentTarget) setSearchOpen(false) }} className="fixed inset-0 m-auto max-h-[88dvh] w-[calc(100%-2rem)] max-w-[700px] overflow-auto border border-rule bg-ivory p-0 text-charcoal shadow-2xl backdrop:bg-deep/65">
      <div className="relative p-6 sm:p-10">
        <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close dialog" className="absolute top-3 right-3 grid size-11 place-items-center text-forest hover:bg-white"><Icon name="close" /></button>
        <p className={eyebrow}>Find inspiration</p>
        <h2 id="search-dialog-title" className={`${sectionTitle} mt-2 pr-9`}>Search the blog</h2>
        <label htmlFor="site-search" className="mt-5 block text-sm font-semibold text-forest">Search articles and guides</label>
        <input id="site-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try kitchen, smart home, or weekend DIY" className="mt-2 min-h-12 w-full border border-rule bg-white px-4 text-sm text-charcoal" />
        <p role="status" className="mt-5 text-sm text-muted">{terms.length ? `${results.length} ${results.length === 1 ? 'result' : 'results'}` : 'Suggested stories'}</p>
        {results.length ? <ul className="mt-2">{results.map((article) => <li key={article.id} className="border-t border-rule"><Link href={`/blog/${categorySlug(article.category)}/${article.id}`} onClick={() => setSearchOpen(false)} className="flex min-h-12 w-full items-center justify-between gap-3 py-2 text-left text-sm font-semibold text-forest hover:underline">{article.title}<Icon name="arrow" size={17} /></Link></li>)}</ul> : <p className="mt-3 text-sm text-forest">No matching stories. Try a room or a broader keyword.</p>}
      </div>
    </dialog>
  </>
}

export function SiteFooter() {
  return <footer className="bg-deep text-ivory">
    <div className={`${wrap} grid gap-6 py-9 sm:grid-cols-[1fr_auto] sm:items-center`}>
      <div><Brand light /><p className="mt-2 text-sm">Thoughtful Home Improvement Ideas for Better Living.</p></div>
      <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5">
        <Link href="/" className="inline-flex min-h-11 items-center text-sm hover:underline">Home</Link>
        <Link href="/category/all" className="inline-flex min-h-11 items-center text-sm hover:underline">Categories</Link>
        {pageLinks.map((item) => <Link key={item.href} href={item.href} className="inline-flex min-h-11 items-center text-sm hover:underline">{item.label}</Link>)}
      </nav>
      <p className="border-t border-white/25 pt-4 text-sm sm:col-span-2">© {new Date().getFullYear()} SmartHouseRenovate.com</p>
    </div>
  </footer>
}
