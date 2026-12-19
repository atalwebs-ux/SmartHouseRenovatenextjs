'use client'

import { useEffect, useRef, useState } from 'react'
import { imagery, type ImageKey } from '@/data/articles'
import { Icon, Photo } from '@/components/SiteShell'
import { eyebrow } from '@/components/styles'

type GalleryItem = {
  id: string
  category: string
  room: string
  image: ImageKey
}

const galleryItems: GalleryItem[] = [
  { id: 'gal-living-edit', category: 'Home Decor', room: 'Living Room', image: 'hero' },
  { id: 'gal-kitchen-sage', category: 'Kitchen Remodeling', room: 'Kitchen', image: 'kitchen' },
  { id: 'gal-kitchen-before-after', category: 'Renovation', room: 'Kitchen', image: 'renovation-before-after' },
  { id: 'gal-entryway-bench', category: 'DIY Projects', room: 'Entryway', image: 'entryway' },
  { id: 'gal-bathroom-stone', category: 'Renovation', room: 'Bathroom', image: 'bathroom' },
  { id: 'gal-bedroom-calm', category: 'Smart Home', room: 'Bedroom', image: 'bedroom' },
  { id: 'gal-living-arch', category: 'DIY Projects', room: 'Living Room', image: 'living' },
  { id: 'gal-backyard-patio', category: 'Home Improvement', room: 'Backyard', image: 'backyard' },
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
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null)
  const [zoomed, setZoomed] = useState(false)
  const [origin, setOrigin] = useState({ x: 50, y: 50 })
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const node = dialog.current
    if (activeItem && node && !node.open) node.showModal()
    if (!activeItem && node?.open) node.close()
  }, [activeItem])

  const openItem = (item: GalleryItem) => {
    setZoomed(false)
    setOrigin({ x: 50, y: 50 })
    setActiveItem(item)
  }

  const visible = selected === 'All' ? galleryItems : galleryItems.filter((item) => item.category === selected)

  const relatedShots = activeItem
    ? [
        activeItem,
        ...galleryItems.filter(
          (item) => item.id !== activeItem.id && (item.category === activeItem.category || item.room === activeItem.room),
        ),
        ...galleryItems.filter(
          (item) => item.id !== activeItem.id && item.category !== activeItem.category && item.room !== activeItem.room,
        ),
      ].slice(0, 6)
    : []

  const getSrc = (image: ImageKey) =>
    image === 'renovation-before-after' ? '/editorial/renovation-before-after.jpg' : `/editorial/${image}.webp`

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
            onClick={() => openItem(item)}
            aria-label={imagery[item.image]}
            className="group relative block overflow-hidden border border-rule bg-white text-left transition-colors hover:border-beige"
          >
            <Photo image={item.image} className="aspect-[1.28] w-full transition-transform duration-300 group-hover:scale-[1.03]" />
          </button>
        ))}
      </div>

      <dialog
        ref={dialog}
        onCancel={() => setActiveItem(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setActiveItem(null)
        }}
        className="fixed inset-0 m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-[1120px] overflow-auto border border-rule bg-ivory p-0 shadow-2xl backdrop:bg-deep/80"
      >
        {activeItem && (
          <div className="relative grid lg:grid-cols-[1fr_280px]">
            <div
              onClick={() => setZoomed((z) => !z)}
              onMouseMove={(e) => {
                if (!zoomed) return
                const rect = e.currentTarget.getBoundingClientRect()
                const x = ((e.clientX - rect.left) / rect.width) * 100
                const y = ((e.clientY - rect.top) / rect.height) * 100
                setOrigin({ x, y })
              }}
              onMouseLeave={() => setOrigin({ x: 50, y: 50 })}
              className={`relative aspect-[1.4] w-full overflow-hidden bg-[#e5dfd0] lg:aspect-auto lg:min-h-[540px] ${
                zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            >
              <img
                src={getSrc(activeItem.image)}
                alt={imagery[activeItem.image]}
                style={{
                  transform: zoomed ? 'scale(2)' : 'scale(1)',
                  transformOrigin: `${origin.x}% ${origin.y}%`,
                }}
                className="size-full object-cover transition-transform duration-200 ease-out"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setZoomed((z) => !z)
                }}
                className="absolute bottom-3 left-3 border border-rule bg-ivory/95 px-3 py-1.5 text-xs font-semibold text-forest shadow-sm hover:bg-white"
              >
                {zoomed ? 'Zoom Out (1x)' : 'Zoom In (2x)'}
              </button>
            </div>

            <aside className="flex flex-col border-t border-rule bg-ivory p-4 sm:p-5 lg:border-t-0 lg:border-l">
              <div className="flex items-start justify-between gap-2 border-b border-rule pb-3">
                <div>
                  <p className={eyebrow}>{activeItem.category}</p>
                  <p className="mt-1 text-xs font-medium text-muted">{activeItem.room} · Click image to zoom</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  aria-label="Close image preview"
                  className="grid size-9 shrink-0 place-items-center border border-rule bg-white text-forest hover:border-beige"
                >
                  <Icon name="close" size={18} />
                </button>
              </div>

              <p className="mt-4 mb-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-forest">
                Related Shots
              </p>
              <div className="grid grid-cols-3 gap-2.5 lg:grid-cols-2">
                {relatedShots.map((shot) => {
                  const isCurrent = shot.id === activeItem.id
                  return (
                    <button
                      key={shot.id}
                      type="button"
                      onClick={() => openItem(shot)}
                      aria-label={imagery[shot.image]}
                      className={`group relative overflow-hidden border-2 transition-all ${
                        isCurrent ? 'border-forest ring-1 ring-forest' : 'border-rule opacity-80 hover:border-beige hover:opacity-100'
                      }`}
                    >
                      <Photo image={shot.image} className="aspect-[1.2] w-full" />
                    </button>
                  )
                })}
              </div>
            </aside>
          </div>
        )}
      </dialog>
    </>
  )
}
