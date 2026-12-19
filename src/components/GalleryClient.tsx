'use client'

import Link from 'next/link'
import { useState } from 'react'
import { type ImageKey } from '@/data/articles'
import { Icon, Photo } from '@/components/SiteShell'
import { eyebrow } from '@/components/styles'

type GalleryItem = {
  id: string
  title: string
  category: string
  room: string
  image: ImageKey
  articleId: string
  caption: string
}

const galleryItems: GalleryItem[] = [
  {
    id: 'gal-living-edit',
    title: 'Sunlit Timber & Linen Living Room',
    category: 'Home Decor',
    room: 'Living Room',
    image: 'hero',
    articleId: 'warmer-living-room',
    caption: 'Warm timber beams, natural linen seating, and a stone fireplace create an inviting focal point.',
  },
  {
    id: 'gal-kitchen-sage',
    title: 'Warm Sage Kitchen & Oak Island',
    category: 'Kitchen Remodeling',
    room: 'Kitchen',
    image: 'kitchen',
    articleId: 'timeless-kitchen',
    caption: 'Timeless cabinetry paired with brass pendant lighting and durable prep surfaces.',
  },
  {
    id: 'gal-kitchen-before-after',
    title: 'Before & After Kitchen Transformation',
    category: 'Renovation',
    room: 'Kitchen',
    image: 'renovation-before-after',
    articleId: 'kitchen-before-after',
    caption: 'Complete layout and lighting refresh turning a dated kitchen into a bright gathering space.',
  },
  {
    id: 'gal-entryway-bench',
    title: 'Organized Oak Entryway Bench',
    category: 'DIY Projects',
    room: 'Entryway',
    image: 'entryway',
    articleId: 'weekend-entryway',
    caption: 'Woven storage baskets, wall hooks, and a narrow bench for clutter-free daily arrivals.',
  },
  {
    id: 'gal-bathroom-stone',
    title: 'Freestanding Bath & Stone Tile',
    category: 'Renovation',
    room: 'Bathroom',
    image: 'bathroom',
    articleId: 'bathroom-refresh',
    caption: 'Warm stone textures and coordinated brass fittings elevate a compact bath remodel.',
  },
  {
    id: 'gal-bedroom-calm',
    title: 'Airy Olive Linen Bedroom',
    category: 'Smart Home',
    room: 'Bedroom',
    image: 'bedroom',
    articleId: 'energy-efficiency',
    caption: 'Soft daylight, layered breathable bedding, and smart climate control for restful sleep.',
  },
  {
    id: 'gal-living-arch',
    title: 'Arched Doorway & Soft Upholstery',
    category: 'DIY Projects',
    room: 'Living Room',
    image: 'living',
    articleId: 'paint',
    caption: 'Fresh wall paint, layered lighting scenes, and natural textures brighten everyday living.',
  },
  {
    id: 'gal-backyard-patio',
    title: 'Limestone Garden Patio Nook',
    category: 'Home Improvement',
    room: 'Backyard',
    image: 'backyard',
    articleId: 'backyard-nook',
    caption: 'Shaded outdoor seating surrounded by layered planters and natural stone paving.',
  },
]

const filterTabs = [
  'All',
  'Home Decor',
  'Kitchen Remodeling',
  'Renovation',
  'DIY Projects',
  'Home Improvement',
  'Smart Home',
]

export default function GalleryClient() {
  const [selected, setSelected] = useState('All')
  const visible = selected === 'All' ? galleryItems : galleryItems.filter((item) => item.category === selected)

  return (
    <>
      <div className="mb-8 flex flex-wrap gap-2">
        {filterTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setSelected(tab)}
            className={`border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
              selected === tab
                ? 'border-forest bg-forest text-white'
                : 'border-rule bg-ivory text-forest hover:border-beige hover:bg-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <article key={item.id} className="group flex flex-col border border-rule bg-white transition-colors hover:border-beige">
            <Photo image={item.image} className="aspect-[1.35] w-full" />
            <div className="flex grow flex-col p-5 sm:p-6">
              <p className={eyebrow}>{item.category} · {item.room}</p>
              <h2 className="mt-2 font-display text-[22px] leading-[1.24] text-forest">{item.title}</h2>
              <p className="mt-2 pb-4 text-sm leading-6 text-muted">{item.caption}</p>
              <div className="mt-auto border-t border-rule pt-3">
                <Link
                  href={`/blog/${item.articleId}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-forest underline decoration-beige underline-offset-[5px] hover:decoration-forest"
                >
                  View Related Guide <Icon name="arrow" size={16} />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
