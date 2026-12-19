'use client'

import { useEffect, useRef, useState } from 'react'
import { imagery, type ImageKey } from '@/data/articles'
import { Icon, Photo } from '@/components/SiteShell'

type GalleryItem = {
  id: string
  category: string
  image: ImageKey
}

const galleryItems: GalleryItem[] = [
  { id: 'gal-living-edit', category: 'Home Decor', image: 'hero' },
  { id: 'gal-kitchen-sage', category: 'Kitchen Remodeling', image: 'kitchen' },
  { id: 'gal-kitchen-before-after', category: 'Renovation', image: 'renovation-before-after' },
  { id: 'gal-entryway-bench', category: 'DIY Projects', image: 'entryway' },
  { id: 'gal-bathroom-stone', category: 'Renovation', image: 'bathroom' },
  { id: 'gal-bedroom-calm', category: 'Smart Home', image: 'bedroom' },
  { id: 'gal-living-arch', category: 'DIY Projects', image: 'living' },
  { id: 'gal-backyard-patio', category: 'Home Improvement', image: 'backyard' },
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
  const [activeImage, setActiveImage] = useState<ImageKey | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const node = dialog.current
    if (activeImage && node && !node.open) node.showModal()
    if (!activeImage && node?.open) node.close()
  }, [activeImage])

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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveImage(item.image)}
            aria-label={imagery[item.image]}
            className="group relative block overflow-hidden border border-rule bg-white text-left transition-colors hover:border-beige"
          >
            <Photo image={item.image} className="aspect-[1.28] w-full transition-transform duration-300 group-hover:scale-[1.03]" />
          </button>
        ))}
      </div>

      <dialog
        ref={dialog}
        onCancel={() => setActiveImage(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setActiveImage(null)
        }}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-[960px] overflow-hidden border border-rule bg-ivory p-0 shadow-2xl backdrop:bg-deep/75"
      >
        {activeImage && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setActiveImage(null)}
              aria-label="Close image preview"
              className="absolute top-3 right-3 z-10 grid size-10 place-items-center bg-ivory/90 text-forest hover:bg-white"
            >
              <Icon name="close" />
            </button>
            <Photo image={activeImage} eager className="aspect-[1.5] w-full" />
          </div>
        )}
      </dialog>
    </>
  )
}
