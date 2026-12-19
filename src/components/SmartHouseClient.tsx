'use client'

import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

const wrap = 'mx-auto w-full max-w-[1376px] px-5 sm:px-8 lg:px-14'
const eyebrow = 'text-[12px] font-semibold uppercase tracking-[0.19em] text-[#795438]'
const sectionTitle = 'font-display text-[34px] leading-[1.12] tracking-[-0.035em] text-forest sm:text-[43px]'
const solid = 'inline-flex min-h-12 items-center justify-center gap-3 bg-forest px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-deep'
const textLink = 'inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-forest underline decoration-beige underline-offset-[6px] hover:decoration-forest'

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
  mail: <><rect x="3" y="5" width="18" height="14" rx="1"/><path d="m4 7 8 6 8-6"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  chevron: <path d="m6 9 6 6 6-6"/>,
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{icons[name]}</svg>
}

const categories = [
  { label: 'DIY Projects', nav: 'DIY Projects', icon: 'diy' },
  { label: 'Renovation', nav: 'Renovation', icon: 'renovation' },
  { label: 'Kitchen Remodeling', nav: 'Kitchen Remodeling', icon: 'kitchen' },
  { label: 'Home Decor', nav: 'Home Decor', icon: 'decor' },
  { label: 'Home Improvement', nav: 'Home Improvement', icon: 'improvement' },
]
const navigation = [categories[4], categories[1], categories[0], categories[2], categories[3]]

const imagery = {
  hero: 'Sunlit living room with timber beams, a linen sofa and a stone fireplace',
  kitchen: 'Warm sage kitchen with an oak island and brass pendants',
  entryway: 'Oak entryway bench, woven baskets and wall hooks',
  bathroom: 'Freestanding bath with brass fittings and warm stone tile',
  bedroom: 'Airy bedroom with olive linen and natural oak',
  living: 'Neutral living room with soft upholstery and an arched doorway',
  backyard: 'Leafy garden patio with limestone paving and inviting chairs',
  'renovation-before-after': 'Before and after kitchen remodel with white cabinetry, pendant lights and island seating',
}
type ImageKey = keyof typeof imagery
function Photo({ image, className = '', eager = false }: { image: ImageKey; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState<ImageKey | null>(null)
  const src = image === 'renovation-before-after' ? '/editorial/renovation-before-after.jpg' : `/editorial/${image}.webp`
  return <div className={`relative overflow-hidden bg-[#e5dfd0] ${className}`}>
    {failed === image
      ? <div role="img" aria-label={imagery[image]} className="absolute inset-0 grid place-content-center justify-items-center gap-2 p-4 text-center text-sm text-forest"><Icon name="logo" size={33} />Image unavailable</div>
      : <img className="absolute inset-0 size-full object-cover" src={src} alt={imagery[image]} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} onError={() => setFailed(image)} />}
  </div>
}

type Article = { id: string; title: string; category: string; room: string; image: ImageKey; time: number; reads: number; author: string; date: string; intro: string; tips: string[] }
const featured: Article = {
  id: 'timeless-kitchen', title: 'How to Design a Kitchen That Never Goes Out of Style', category: 'Kitchen Remodeling', room: 'Kitchen', image: 'kitchen', time: 8, reads: 4820, author: 'Clara Bennett', date: 'Dec 12, 2026',
  intro: 'From natural materials to a layout that really works, here’s how to create a kitchen that feels just as good years from now as it does today.',
  tips: ['Start with how you actually cook. Sketch the path between your sink, prep surface, and stove before choosing cabinetry. Keep the space between them clear.', 'Put your budget into surfaces you touch every day. Solid hardware, a good faucet, and a countertop you can comfortably maintain will matter more than a trend-led finish.', 'Layer your lighting. Add task light over prep areas and softer, dimmable light over the island so the kitchen works from breakfast to dinner.'],
}
const articles: Article[] = [
  { id: 'weekend-entryway', title: 'A Weekend Entryway Makeover That Actually Works', category: 'DIY Projects', room: 'Entryway', image: 'entryway', time: 5, reads: 3910, author: 'Daniel Brooks', date: 'Dec 10, 2026', intro: 'Create a welcoming landing spot for the things you carry in and out every day.', tips: ['Empty the entry and notice what piles up during a typical week.', 'Use a narrow bench with baskets for shoes and low hooks children can reach.', 'Finish with a washable runner and a small tray for keys.'] },
  { id: 'bathroom-refresh', title: 'Small Bathroom Updates With a Big Impact', category: 'Renovation', room: 'Bathroom', image: 'bathroom', time: 7, reads: 4350, author: 'Hannah Patel', date: 'Dec 8, 2026', intro: 'Give a tired bathroom a fresher feel without tearing everything out.', tips: ['Start with small repairs: clean or renew tired grout and replace worn seals.', 'Test warm-neutral paint in daylight and artificial light before committing.', 'Coordinate your mirror, towel hooks, and cabinet pulls instead of replacing the entire vanity.'] },
  { id: 'warmer-living-room', title: 'Simple Ways to Make Your Living Room Feel Warmer', category: 'Home Decor', room: 'Living Room', image: 'living', time: 6, reads: 3180, author: 'Clara Bennett', date: 'Dec 5, 2026', intro: 'Texture, lighting, and a few well-chosen accents can make a room feel more welcoming.', tips: ['Anchor seating with a rug large enough for the front legs of each chair.', 'Mix matte ceramics, linen, and wood to add texture without adding visual clutter.', 'Use two or three lamps at different heights instead of relying on one overhead light.'] },
  { id: 'bedroom-reset', title: 'A Calmer Bedroom, One Small Change at a Time', category: 'Home Decor', room: 'Bedroom', image: 'bedroom', time: 5, reads: 2740, author: 'Maya Lin', date: 'Dec 2, 2026', intro: 'Use a few small design choices to make the end of the day feel calmer.', tips: ['Clear the bedside surface and keep only the items you use at night.', 'Layer breathable bedding with one easy-to-wash blanket.', 'Choose a warm reading lamp and curtains that suit how much morning light you like.'] },
  { id: 'backyard-nook', title: 'Make a Backyard Nook You’ll Use All Summer', category: 'Home Improvement', room: 'Backyard', image: 'backyard', time: 6, reads: 2490, author: 'Daniel Brooks', date: 'Nov 28, 2026', intro: 'Turn an overlooked outdoor corner into a comfortable place to sit.', tips: ['Look for a spot with shade when you usually spend time outside.', 'Arrange two chairs around a small table and leave a clear walking route.', 'Group planters of different heights and pick plants suited to the available light.'] },
  featured,
]
const guides: Article[] = [
  { id: 'paint', title: 'How to Paint a Room Like a Pro', category: 'DIY Projects', room: 'Living Room', image: 'living', time: 7, reads: 3680, author: 'Daniel Brooks', date: 'Nov 24, 2026', intro: 'A weekend-friendly walkthrough for a cleaner, more even finish.', tips: ['Move furniture clear of the walls and protect the floor.', 'Clean the walls, patch small holes, and prime any repaired areas.', 'Cut in around edges, then roll in overlapping passes while the paint is still wet. Follow the label for drying and ventilation.'] },
  { id: 'planning', title: 'Where to Start With a Home Renovation', category: 'Renovation', room: 'Kitchen', image: 'kitchen', time: 9, reads: 4610, author: 'Hannah Patel', date: 'Nov 19, 2026', intro: 'Build a clear project plan before you choose a single finish.', tips: ['List what needs repair separately from what you would like to change.', 'Set a spending limit and reserve a portion for surprises.', 'Check local requirements early and schedule disruptive work before decorating.'] },
  { id: 'budget', title: 'A Practical Guide to Renovating on a Budget', category: 'Home Improvement', room: 'Bathroom', image: 'bathroom', time: 8, reads: 4120, author: 'Maya Lin', date: 'Nov 14, 2026', intro: 'Make the most of your budget by working with what you already have.', tips: ['Keep functioning fixtures and layouts where possible.', 'Price materials and labor before making purchases.', 'Spend first on fixes that prevent further damage, then plan cosmetic upgrades in stages.'] },
]
const renovationFeature: Article = {
  id: 'kitchen-before-after',
  title: 'Before & After: Planning a Complete Kitchen & Home Upgrade',
  category: 'Renovation',
  room: 'Kitchen',
  image: 'renovation-before-after',
  time: 10,
  reads: 4490,
  author: 'Hannah Patel',
  date: 'Dec 11, 2026',
  intro: 'See how smart layout planning, realistic budgeting, and targeted surface upgrades turn an outdated space into a bright, functional heart of the home.',
  tips: ['Audit wiring, plumbing, and subfloors before ordering cabinets or finishes.', 'Keep major appliance and sink locations where possible to stretch your renovation budget.', 'Balance statement lighting with durable counters and timeless cabinetry.'],
}
const repairsGuide: Article = {
  id: 'repairs-upgrades',
  title: 'Essential Home Repairs & Upgrades Before You Remodel',
  category: 'Home Improvement',
  room: 'Living Room',
  image: 'entryway',
  time: 6,
  reads: 2950,
  author: 'Daniel Brooks',
  date: 'Nov 10, 2026',
  intro: 'Tackle moisture, insulation, and structural maintenance first so cosmetic upgrades last longer.',
  tips: ['Inspect caulk, flashing, and weatherstripping before painting or laying new flooring.', 'Prioritize electrical capacity and ventilation upgrades in kitchens and baths.', 'Create a phased checklist separating urgent repairs from wish-list upgrades.'],
}
const toolsGuide: Article = {
  id: 'diy-tools-materials',
  title: 'Essential DIY Tools & Materials Every Homeowner Needs',
  category: 'DIY Projects',
  room: 'Entryway',
  image: 'backyard',
  time: 6,
  reads: 3120,
  author: 'Daniel Brooks',
  date: 'Nov 6, 2026',
  intro: 'Build a reliable starter toolkit and pick durable hardware and finishes for step-by-step weekend projects.',
  tips: ['Invest in a cordless drill, stud finder, spirit level, and quality measuring tape first.', 'Keep spare wall anchors, wood filler, sandpaper, and painter’s tape stocked for quick fixes.', 'Read material labels carefully so primers, adhesives, and sealants match your surface.'],
}
const smartHomeArticles: Article[] = [
  {
    id: 'smart-lighting',
    title: 'Smart Lighting Scenes That Adapt to Your Day',
    category: 'Smart Home',
    room: 'Living Room',
    image: 'living',
    time: 5,
    reads: 2890,
    author: 'Clara Bennett',
    date: 'Dec 9, 2026',
    intro: 'Use dimmers, warm-to-cool bulbs, and simple schedules to cut glare and save energy.',
    tips: ['Start with smart dimmers in main living spaces rather than replacing every bulb.', 'Set warm evening scenes to wind down and bright daylight presets for tasks.', 'Pair hallway motion sensors with low nightlight levels for safety.'],
  },
  {
    id: 'home-security',
    title: 'Practical Smart Home Security Without the Clutter',
    category: 'Smart Home',
    room: 'Entryway',
    image: 'entryway',
    time: 6,
    reads: 3040,
    author: 'Daniel Brooks',
    date: 'Dec 6, 2026',
    intro: 'Smart locks, video doorbells, and entry sensors that work reliably for everyday routines.',
    tips: ['Choose a smart deadbolt with a physical key backup for peace of mind.', 'Position entryway cameras for clear package and porch coverage without blind spots.', 'Enable two-factor authentication and keep device firmware updated.'],
  },
  {
    id: 'home-automation',
    title: 'Everyday Automation & Smart Devices Worth Setting Up',
    category: 'Smart Home',
    room: 'Kitchen',
    image: 'kitchen',
    time: 6,
    reads: 2610,
    author: 'Maya Lin',
    date: 'Dec 3, 2026',
    intro: 'Connect lights, shades, and routines so your home responds quietly in the background.',
    tips: ['Stick to one ecosystem or Matter-compatible hubs so devices stay reliable.', 'Automate repetitive tasks like porch lights at dusk and away-mode shutoffs.', 'Keep manual wall switches intuitive for guests and family members.'],
  },
  {
    id: 'energy-efficiency',
    title: 'Smart Thermostats & Energy Efficiency Upgrades',
    category: 'Smart Home',
    room: 'Bedroom',
    image: 'bedroom',
    time: 7,
    reads: 3340,
    author: 'Hannah Patel',
    date: 'Nov 29, 2026',
    intro: 'Trim heating and cooling waste with smart thermostats, room sensors, and energy monitors.',
    tips: ['Use room sensors so bedrooms stay comfortable overnight without overheating the whole house.', 'Pair smart plugs with standby electronics to eliminate phantom power draw.', 'Track monthly usage trends before and after sealing drafts.'],
  },
]
const library = [...articles, ...guides, renovationFeature, repairsGuide, toolsGuide, ...smartHomeArticles]
const uniqueLibrary = Array.from(new Map(library.map((item) => [item.id, item])).values())
const roomInspiration: { name: string; image: ImageKey; links: Article[] }[] = [
  { name: 'Living Room', image: 'living', links: [articles[2], guides[0]] },
  { name: 'Bedroom', image: 'bedroom', links: [articles[3], smartHomeArticles[3]] },
  { name: 'Kitchen', image: 'kitchen', links: [featured, guides[1]] },
  { name: 'Bathroom', image: 'bathroom', links: [articles[1], guides[2]] },
]
const rooms: { name: string; image: ImageKey }[] = [
  { name: 'Kitchen', image: 'kitchen' }, { name: 'Bathroom', image: 'bathroom' }, { name: 'Bedroom', image: 'bedroom' }, { name: 'Living Room', image: 'living' }, { name: 'Backyard', image: 'backyard' },
]
const gallery: { title: string; image: ImageKey; story: Article }[] = [
  { title: 'Warm, layered living', image: 'hero', story: articles[2] },
  { title: 'Restful earth tones', image: 'bedroom', story: articles[3] },
  { title: 'A little outdoor escape', image: 'backyard', story: articles[4] },
]
const info: Record<string, string> = {
  About: 'SmartHouseRenovate is an independent editorial site for home improvement, thoughtful renovations, and rooms that feel like home. We publish ideas and educational guides, not contractor services.',
  Contact: 'Questions about a story or ideas for a future guide? Reach the editorial team at',
  'Privacy Policy': 'This preview does not store newsletter addresses or send email. Your search, filters, and form confirmation are kept only in the current page session.',
  Terms: 'Our articles are for general information. Check product instructions and local requirements before beginning a project, and consult a qualified professional when needed.',
  'Terms & Conditions': 'Our articles are for general information. Check product instructions and local requirements before beginning a project, and consult a qualified professional when needed.',
}
const headerInfoLinks = ['About', 'Contact', 'Privacy Policy', 'Terms & Conditions'] as const

function Brand({ light = false }: { light?: boolean }) {
  return <a href="#home" aria-label="SmartHouseRenovate home" className={`inline-flex min-h-11 shrink-0 items-center gap-2 sm:gap-2.5 ${light ? 'text-ivory' : 'text-forest'}`}>
    <span className="grid size-8 place-items-center border border-current sm:size-9"><Icon name="logo" size={24} /></span>
    <span className="font-display text-[19px] font-bold leading-none tracking-[-0.055em] sm:text-[23px]">SmartHouse<span className={light ? 'text-[#e1bc97]' : 'text-[#865e3d]'}>Renovate</span><span className="text-[15px]">.</span></span>
  </a>
}

function Heading({ tag, title, text, center = false }: { tag: string; title: string; text?: string; center?: boolean }) {
  return <div className={center ? 'text-center' : ''}>
    <p className={eyebrow}>{tag}</p>
    <h2 className={`${sectionTitle} mt-2.5`}>{title}</h2>
    {text && <p className="mt-3 text-sm leading-7 text-muted sm:text-base">{text}</p>}
  </div>
}

function ArticleCard({ article, open }: { article: Article; open: (article: Article) => void }) {
  return <article className="group flex flex-col bg-white">
    <button type="button" className="flex h-full w-full flex-col text-left" onClick={() => open(article)}>
      <Photo image={article.image} className="aspect-[1.52] w-full" />
      <div className="flex grow flex-col px-5 pt-5 pb-4 sm:px-6">
        <p className={eyebrow}>{article.category}</p>
        <h3 className="mt-2 font-display text-[24px] leading-[1.24] text-forest group-hover:underline group-hover:decoration-beige group-hover:underline-offset-4">{article.title}</h3>
        <p className="mt-2.5 pb-4 text-sm leading-6 text-muted">{article.intro}</p>
        <div className="mt-auto flex items-center justify-between border-t border-rule pt-3 text-sm text-muted"><span>{article.date} · {article.time} min read</span><span className="text-forest"><Icon name="arrow" /></span></div>
      </div>
    </button>
  </article>
}

type Overlay = { type: 'search' } | { type: 'article'; article: Article } | { type: 'info'; title: string }
function Modal({ children, close, overlay }: { children: ReactNode; close: () => void; overlay: Overlay | null }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const active = Boolean(overlay)
  useEffect(() => {
    const node = dialog.current
    if (active && node && !node.open) node.showModal()
    if (!active && node?.open) node.close()
  }, [active])
  useEffect(() => {
    if (overlay?.type === 'search') dialog.current?.querySelector<HTMLInputElement>('#site-search')?.focus()
    if (overlay?.type === 'article') dialog.current?.querySelector<HTMLElement>('#dialog-title')?.focus()
  }, [overlay])
  return <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={close} onClick={(e) => { if (e.target === e.currentTarget) close() }} className="fixed inset-0 m-auto max-h-[88dvh] w-[calc(100%-2rem)] max-w-[700px] overflow-auto border border-rule bg-ivory p-0 text-charcoal shadow-2xl backdrop:bg-deep/65">
    <div className="relative p-6 sm:p-10">
      <button type="button" onClick={close} aria-label="Close dialog" className="absolute top-3 right-3 grid size-11 place-items-center text-forest hover:bg-white"><Icon name="close" /></button>
      {children}
    </div>
  </dialog>
}

export default function SmartHouseClient() {
  const [menu, setMenu] = useState(false)
  const [catMenu, setCatMenu] = useState(false)
  const [mobileCatMenu, setMobileCatMenu] = useState(false)
  const [overlay, setOverlay] = useState<Overlay | null>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<{ type: 'category' | 'room'; value: string } | null>(null)
  const [all, setAll] = useState(false)
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [readCounts, setReadCounts] = useState<Record<string, number>>({})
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
  const open = (article: Article) => {
    setReadCounts((prev) => ({ ...prev, [article.id]: (prev[article.id] ?? article.reads) + 1 }))
    setOverlay({ type: 'article', article })
  }
  const popularArticles = [...uniqueLibrary]
    .sort((a, b) => (readCounts[b.id] ?? b.reads) - (readCounts[a.id] ?? a.reads))
    .slice(0, 5)
  const search = () => { setQuery(''); setMenu(false); setCatMenu(false); setOverlay({ type: 'search' }) }
  const browse = (type: 'category' | 'room', value: string) => { setFilter({ type, value }); setAll(true); setMenu(false); setCatMenu(false); setMobileCatMenu(false) }
  const visible = filter ? library.filter((item) => item[filter.type] === filter.value) : all ? library : articles.slice(0, 6)
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const results = terms.length ? library.filter((item) => terms.every((word) => `${item.title} ${item.category} ${item.room} ${item.intro}`.toLowerCase().includes(word))) : library.slice(0, 4)
  const subscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (email.trim()) { setSubmitted(true); setEmail('') }
  }

  return <div id="home">
    <a className="sr-only z-50 bg-white p-3 text-forest focus:not-sr-only focus:absolute" href="#main">Skip to content</a>
    <header className="relative z-10 border-b border-rule bg-ivory">
      <div className={`${wrap} flex min-h-[77px] items-center justify-between gap-1 sm:gap-4 xl:gap-7`}>
        <Brand />
        <nav aria-label="Main navigation" className="hidden min-[1160px]:flex items-center gap-4 xl:gap-6">
          <a href="#home" onClick={() => { setFilter(null); setAll(false); setCatMenu(false) }} className="inline-flex min-h-11 items-center border-b border-forest text-sm font-semibold text-forest">Home</a>
          <div className="relative" onMouseEnter={() => setCatMenu(true)} onMouseLeave={() => setCatMenu(false)}>
            <button type="button" onClick={() => setCatMenu((v) => !v)} aria-expanded={catMenu} aria-haspopup="true" className="inline-flex min-h-11 items-center gap-1 whitespace-nowrap text-sm font-medium text-charcoal hover:text-forest hover:underline hover:underline-offset-4">
              Categories <Icon name="chevron" size={16} />
            </button>
            {catMenu && <div className="absolute top-full left-0 z-30 min-w-[220px] border border-rule bg-ivory py-2 shadow-lg">
              {navigation.map((category) => <a key={category.label} href="#latest" onClick={() => browse('category', category.label)} className="flex min-h-10 items-center px-4 text-sm font-medium text-charcoal hover:bg-white hover:text-forest">{category.nav}</a>)}
            </div>}
          </div>
          {headerInfoLinks.map((title) => <button key={title} type="button" onClick={() => { setCatMenu(false); setOverlay({ type: 'info', title }) }} className="inline-flex min-h-11 items-center whitespace-nowrap text-sm font-medium text-charcoal hover:text-forest hover:underline hover:underline-offset-4">{title}</button>)}
        </nav>
        <div className="flex shrink-0 items-center">
          <button type="button" onClick={search} aria-label="Search articles" className="flex min-h-11 min-w-11 items-center justify-center gap-2 text-sm font-semibold text-forest hover:bg-white min-[1160px]:pl-3 min-[1160px]:border-l min-[1160px]:border-rule"><Icon name="search" size={21} /><span className="hidden xl:inline">Search</span></button>
          <button type="button" onClick={() => setMenu(!menu)} aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} aria-controls="mobile-menu" className="grid size-11 place-items-center text-forest hover:bg-white min-[1160px]:hidden"><Icon name={menu ? 'close' : 'menu'} /></button>
        </div>
      </div>
      <nav id="mobile-menu" aria-label="Mobile navigation" hidden={!menu} className={`${wrap} border-t border-rule py-2 min-[1160px]:hidden`}>
        <a href="#home" onClick={() => { setMenu(false); setAll(false); setFilter(null) }} className="flex min-h-11 items-center text-sm font-semibold text-forest">Home</a>
        <button type="button" onClick={() => setMobileCatMenu((v) => !v)} aria-expanded={mobileCatMenu} className="flex min-h-11 w-full items-center justify-between text-sm font-medium text-forest">
          Categories <Icon name="chevron" size={16} />
        </button>
        {mobileCatMenu && <div className="border-l border-rule pl-4">
          {navigation.map((category) => <a key={category.label} href="#latest" onClick={() => browse('category', category.label)} className="flex min-h-10 items-center text-sm text-charcoal hover:text-forest">{category.nav}</a>)}
        </div>}
        {headerInfoLinks.map((title) => <button key={title} type="button" onClick={() => { setMenu(false); setOverlay({ type: 'info', title }) }} className="flex min-h-11 w-full items-center text-left text-sm text-forest">{title}</button>)}
      </nav>
    </header>

    <main id="main">
      <section aria-labelledby="hero-title" className={`${wrap} pt-6 sm:pt-9`}>
        <div className="grid bg-[#eeeae0] md:grid-cols-[0.9fr_1.1fr]">
          <div className="flex flex-col items-start justify-center px-6 py-10 sm:px-10 md:px-9 lg:px-10 xl:pr-8 xl:pl-[60px]">
            <p className={`${eyebrow} flex items-center gap-2.5`}><span className="h-px w-6 bg-beige" /> The Home Edit</p>
            <h1 id="hero-title" className="mt-4 max-w-[560px] font-display text-[clamp(2.1rem,3.6vw,3.35rem)] leading-[1.08] tracking-[-0.04em] text-forest">Transform Your Home with <span className="font-normal italic">Smart Ideas</span> &amp; Practical Solutions</h1>
            <p className="mt-5 max-w-[430px] text-[15px] leading-[1.75] text-muted sm:text-base">SmartHouseRenovate brings you approachable renovation advice, weekend DIY projects, and timeless interior design ideas for every room.</p>
            <a href="#categories" className={`${solid} mt-7`}>Explore Home Ideas <Icon name="arrow" size={18} /></a>
          </div>
          <figure className="relative">
            <Photo image="hero" eager className="aspect-[1.42] h-full w-full md:aspect-auto md:min-h-[460px] xl:min-h-[493px]" />
            <figcaption className="absolute right-0 bottom-0 flex items-center gap-2 bg-forest px-3.5 py-2.5 text-[12px] font-medium tracking-wide text-white"><span className="size-1.5 rounded-full bg-[#ddb48d]" /> The Living Room Edit</figcaption>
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
            return <a key={`${category.label}-${index}`} href="#latest" tabIndex={duplicate ? -1 : undefined} aria-hidden={duplicate || undefined} onClick={() => browse('category', category.label)} className="group flex min-h-[117px] w-[190px] shrink-0 flex-col items-center justify-center gap-2.5 border border-rule bg-[#fbfaf7] px-3 py-3 text-center text-sm font-semibold text-forest transition-colors hover:border-beige hover:bg-white sm:w-[240px]">
              <span className="grid size-11 place-items-center rounded-full bg-[#eee8db] text-forest group-hover:bg-[#e8dfcd]"><Icon name={category.icon} size={23} /></span>{category.label}
            </a>
          })}
        </div>
      </section>

      <section className={`${wrap} pb-16 sm:pb-20`} aria-labelledby="featured-heading">
        <div className="mb-7 border-t border-rule pt-9">
          <Heading tag="Featured Articles" title="Featured Home Ideas" />
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[featured, articles[0], articles[1]].map((item, idx) => <article key={item.id} className="group flex flex-col border border-rule bg-white transition-colors hover:border-beige">
            <Photo image={item.image} className="aspect-[1.38] w-full" />
            <div className="flex grow flex-col items-start p-6 sm:p-7">
              <p className={eyebrow}>{item.category}</p>
              <h3 id={idx === 0 ? 'featured-heading' : undefined} className="mt-2.5 font-display text-[24px] leading-[1.2] tracking-[-0.02em] text-forest sm:text-[26px]">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-muted">{item.intro}</p>
              <p className="mt-4 text-xs font-medium text-muted">By <span className="text-forest">{item.author}</span> · {item.date}</p>
              <button type="button" className={`${textLink} mt-auto pt-4`} onClick={() => open(item)}>Read More <Icon name="arrow" size={18} /></button>
            </div>
          </article>)}
        </div>
      </section>

      <section id="latest" className={`${wrap} scroll-mt-6 pb-16 sm:pb-20`}>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <Heading tag="Fresh from the blog" title={filter ? filter.value : 'Latest Articles'} />
          <button type="button" className={textLink} onClick={() => { setAll(!all || Boolean(filter)); setFilter(null) }}>{all && !filter ? 'Show latest articles' : 'View All Articles'} <Icon name="arrow" size={18} /></button>
        </div>
        {filter && <p className="mb-4 text-sm text-muted" role="status">{visible.length} {visible.length === 1 ? 'story' : 'stories'} in {filter.value}</p>}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visible.map((article) => <ArticleCard key={article.id} article={article} open={open} />)}</div>
      </section>

      <section className="border-t border-rule bg-[#efede4] py-14 sm:py-16" aria-labelledby="renovation-heading">
        <div className={wrap}>
          <Heading tag="Plan · Budget · Upgrade" title="Home Improvement & Renovation Ideas" text="Practical guidance on renovation planning, smart budgeting, essential repairs, and lasting upgrades." />
          <div className="mt-7 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
            <article className="flex flex-col border border-rule bg-white">
              <Photo image={renovationFeature.image} className="aspect-[1.75] w-full" />
              <div className="flex grow flex-col items-start p-6 sm:p-8">
                <p className={eyebrow}>{renovationFeature.category} · Planning &amp; Upgrades</p>
                <h3 id="renovation-heading" className="mt-2.5 font-display text-[26px] leading-[1.2] text-forest sm:text-[32px]">{renovationFeature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted sm:text-base">{renovationFeature.intro}</p>
                <p className="mt-4 text-xs font-medium text-muted">By <span className="text-forest">{renovationFeature.author}</span> · {renovationFeature.date}</p>
                <button type="button" className={`${textLink} mt-4`} onClick={() => open(renovationFeature)}>Read More <Icon name="arrow" size={18} /></button>
              </div>
            </article>
            <div className="flex flex-col justify-between gap-4">
              {[guides[1], guides[2], repairsGuide].map((item, idx) => <button key={item.id} type="button" onClick={() => open(item)} className="group flex flex-1 flex-col justify-center border border-rule bg-[#fbfaf7] p-5 text-left transition-colors hover:border-beige hover:bg-white sm:p-6">
                <span className={eyebrow}>{['Renovation Planning', 'Budgeting', 'Repairs & Upgrades'][idx]}</span>
                <span className="mt-2 font-display text-[21px] leading-[1.25] text-forest group-hover:underline group-hover:decoration-beige group-hover:underline-offset-4">{item.title}</span>
                <span className="mt-2 text-sm leading-6 text-muted">{item.intro}</span>
                <span className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-forest">Read More <Icon name="arrow" size={16} /></span>
              </button>)}
            </div>
          </div>
        </div>
      </section>

      <section id="smart-home" className={`${wrap} scroll-mt-6 py-16 sm:py-20`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Heading tag="Smart Home & Technology" title="Make Your Home Smarter" text="Smart lighting, home security, everyday automation, smart devices, and energy efficiency made simple." />
          <a href="#latest" onClick={() => browse('category', 'Smart Home')} className={solid}>Explore Smart Home <Icon name="arrow" size={18} /></a>
        </div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {smartHomeArticles.map((item) => <article key={item.id} className="group flex flex-col border border-rule bg-white">
            <button type="button" onClick={() => open(item)} className="flex h-full w-full flex-col text-left">
              <Photo image={item.image} className="aspect-[1.45] w-full" />
              <div className="flex grow flex-col p-5">
                <p className={eyebrow}>{item.category}</p>
                <h3 className="mt-2 font-display text-[20px] leading-[1.26] text-forest group-hover:underline group-hover:decoration-beige group-hover:underline-offset-4">{item.title}</h3>
                <p className="mt-2 pb-3 text-sm leading-6 text-muted">{item.intro}</p>
                <div className="mt-auto flex items-center justify-between border-t border-rule pt-3 text-xs font-medium text-muted"><span>{item.date}</span><span className="inline-flex items-center gap-1 text-sm font-semibold text-forest">Read <Icon name="arrow" size={15} /></span></div>
              </div>
            </button>
          </article>)}
        </div>
      </section>

      <section className="border-y border-rule bg-[#efede4] py-16 sm:py-20">
        <div className={wrap}>
          <Heading tag="DIY Projects & Home Maintenance" title="Simple DIY Projects for Every Home" text="Beginner-friendly tutorials, home repair and maintenance guides, and step-by-step projects with the right tools and materials." />
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { article: guides[0], label: 'Step-by-Step Tutorial' },
              { article: articles[0], label: 'Beginner-Friendly DIY' },
              { article: repairsGuide, label: 'Repair & Maintenance' },
              { article: toolsGuide, label: 'Tools & Materials' },
            ].map(({ article, label }) => <article key={article.id} className="group flex flex-col border border-rule bg-white">
              <button type="button" onClick={() => open(article)} className="flex h-full w-full flex-col text-left">
                <Photo image={article.image} className="aspect-[1.45] w-full" />
                <div className="flex grow flex-col p-5">
                  <span className={eyebrow}>{label}</span>
                  <h3 className="mt-2 font-display text-[21px] leading-[1.24] text-forest group-hover:underline group-hover:decoration-beige group-hover:underline-offset-4">{article.title}</h3>
                  <p className="mt-2 pb-3 text-sm leading-6 text-muted">{article.intro}</p>
                  <span className="mt-auto inline-flex items-center gap-2 border-t border-rule pt-3 text-sm font-semibold text-forest">Read Guide <Icon name="arrow" size={16} /></span>
                </div>
              </button>
            </article>)}
          </div>
        </div>
      </section>

      <section className={`${wrap} py-16 sm:py-20`}>
        <Heading tag="Interior Design & Inspiration" title="Find Inspiration for Every Room" text="Explore thoughtful layouts, materials, and practical guides room by room." />
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {roomInspiration.map((room) => <article key={room.name} className="flex flex-col border border-rule bg-[#fbfaf7]">
            <a href="#latest" onClick={() => browse('room', room.name)} className="group relative block bg-forest text-white">
              <Photo image={room.image} className="aspect-[1.15]" />
              <div className="flex min-h-12 items-center justify-between gap-1 bg-deep px-4"><span className="font-display text-lg">{room.name}</span><Icon name="up" size={16} /></div>
            </a>
            <ul className="divide-y divide-rule px-4 py-1">
              {room.links.map((item) => <li key={item.id}>
                <button type="button" onClick={() => open(item)} className="flex w-full items-center justify-between gap-2 py-3 text-left text-sm font-medium text-forest hover:underline">
                  <span className="line-clamp-2">{item.title}</span><Icon name="arrow" size={15} />
                </button>
              </li>)}
            </ul>
          </article>)}
        </div>
      </section>

      <div className={`${wrap} grid gap-8 pb-16 md:grid-cols-2 sm:pb-20`}>
        <section className="bg-[#eeeae0] p-6 sm:p-9">
          <Heading tag="Why SmartHouseRenovate?" title="Practical Ideas for Better Living" />
          <p className="mt-4 text-sm leading-7 text-muted sm:text-base">We make home improvement approachable with clear, research-backed guidance you can actually use—no matter your budget or experience level.</p>
          <ul className="mt-5 space-y-3 text-sm font-medium text-forest">
            {[
              'Easy-to-understand information without technical jargon',
              'Practical home improvement guidance for real homes',
              'Research-based educational content you can trust',
              'Useful ideas for different budgets and skill levels',
            ].map((item) => <li key={item} className="flex items-start gap-2.5"><Icon name="check" size={17} /><span>{item}</span></li>)}
          </ul>
        </section>
        <section className="border-t border-rule pt-7">
          <Heading tag="Popular Articles" title="Most Popular Home Guides" />
          <div className="mt-4">
            {popularArticles.map((item, index) => <button type="button" key={item.id} onClick={() => open(item)} className="group flex min-h-14 w-full items-center gap-3 border-b border-rule py-3 text-left hover:border-beige">
              <span className={eyebrow}>0{index + 1}</span>
              <span className="grow">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{item.category} · {(readCounts[item.id] ?? item.reads).toLocaleString()} reads</span>
                <span className="mt-0.5 block text-sm font-semibold text-forest group-hover:underline">{item.title}</span>
              </span>
              <Icon name="arrow" size={18} />
            </button>)}
          </div>
        </section>
      </div>

      <section aria-labelledby="newsletter-title" className="bg-forest py-11 text-ivory sm:py-13">
        <div className={`${wrap} grid items-center gap-6 md:grid-cols-[1fr_0.9fr] lg:gap-16`}>
          <div>
            <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.19em] text-[#f0cfaa]"><Icon name="mail" size={17} /> The Sunday Edit</p>
            <h2 id="newsletter-title" className="mt-2 font-display text-[36px] leading-tight tracking-[-0.035em] sm:text-[43px]">Good ideas, delivered.</h2>
            <p className="mt-2 text-sm leading-6">A weekly note with projects to try, rooms to love, and ideas worth saving.</p>
          </div>
          <form onSubmit={subscribe}>
            <label htmlFor="newsletter-email" className="mb-2 block text-sm font-medium">Email address</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input id="newsletter-email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => { setEmail(e.target.value); setSubmitted(false) }} className="min-h-12 min-w-0 flex-1 bg-ivory px-4 text-sm text-charcoal outline-offset-2 placeholder:text-muted focus-visible:outline-white" />
              <button type="submit" className="min-h-12 bg-[#d9b38c] px-5 text-sm font-semibold text-deep hover:bg-[#edc9a3]">Subscribe <span className="sr-only">to newsletter preview</span></button>
            </div>
            <p role="status" className="mt-2 text-sm leading-5">{submitted ? 'Thanks for trying the preview. No email was saved or sent.' : 'Preview only. No emails are stored or sent.'}</p>
          </form>
        </div>
      </section>
    </main>

    <footer className="bg-deep text-ivory">
      <div className={`${wrap} grid gap-6 py-9 sm:grid-cols-[1fr_auto] sm:items-center`}>
        <div><Brand light /><p className="mt-2 text-sm">Thoughtful ideas for a better home.</p></div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5">
          {['About', 'Contact', 'Categories', 'Privacy Policy', 'Terms'].map((title) => title === 'Categories' ? <a key={title} href="#categories" className="inline-flex min-h-11 items-center text-sm hover:underline">Categories</a> : <button key={title} type="button" onClick={() => setOverlay({ type: 'info', title })} className="min-h-11 text-sm hover:underline">{title}</button>)}
        </nav>
        <p className="border-t border-white/25 pt-4 text-sm sm:col-span-2">© {new Date().getFullYear()} SmartHouseRenovate.com</p>
      </div>
    </footer>

    <Modal overlay={overlay} close={() => setOverlay(null)}>
      {overlay?.type === 'search' && <>
        <p className={eyebrow}>Find inspiration</p>
        <h2 id="dialog-title" className={`${sectionTitle} mt-2 pr-9`}>Search the blog</h2>
        <label htmlFor="site-search" className="mt-5 block text-sm font-semibold text-forest">Search articles and guides</label>
        <input id="site-search" type="search" autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try kitchen or weekend DIY" className="mt-2 min-h-12 w-full border border-rule bg-white px-4 text-sm text-charcoal" />
        <p role="status" className="mt-5 text-sm text-muted">{terms.length ? `${results.length} ${results.length === 1 ? 'result' : 'results'}` : 'Suggested stories'}</p>
        {results.length ? <ul className="mt-2">{results.map((article) => <li key={article.id} className="border-t border-rule"><button type="button" onClick={() => open(article)} className="flex min-h-12 w-full items-center justify-between gap-3 py-2 text-left text-sm font-semibold text-forest hover:underline">{article.title}<Icon name="arrow" size={17} /></button></li>)}</ul> : <p className="mt-3 text-sm text-forest">No matching stories. Try a room or a broader keyword.</p>}
      </>}
      {overlay?.type === 'article' && <article>
        <p className={`${eyebrow} pr-8`}>{overlay.article.category} · {overlay.article.time} min read</p>
        <h2 id="dialog-title" tabIndex={-1} className={`${sectionTitle} mt-2.5 pr-6`}>{overlay.article.title}</h2>
        <p className="mt-2 text-xs font-medium text-muted">By <span className="text-forest">{overlay.article.author}</span> · {overlay.article.date}</p>
        <p className="mt-4 leading-7 text-muted">{overlay.article.intro}</p>
        <Photo key={overlay.article.image} image={overlay.article.image} className="mt-5 aspect-[1.9]" />
        <h3 className="mt-5 font-display text-2xl text-forest">Where to start</h3>
        <ol className="mt-3 list-decimal space-y-3 pl-6 text-[15px] leading-7 text-charcoal">{overlay.article.tips.map((tip) => <li key={tip}>{tip}</li>)}</ol>
      </article>}
      {overlay?.type === 'info' && <>
        <p className={eyebrow}>SmartHouseRenovate</p>
        <h2 id="dialog-title" className={`${sectionTitle} mt-2.5 pr-8`}>{overlay.title}</h2>
        <p className="mt-4 leading-7 text-muted">{info[overlay.title]}{overlay.title === 'Contact' && <> <a className="font-semibold text-forest underline" href="mailto:hello@smarthouserenovate.com">hello@smarthouserenovate.com</a>.</>}</p>
      </>}
    </Modal>
  </div>
}
