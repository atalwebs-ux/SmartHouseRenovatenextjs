'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CmsGalleryItem } from '@/lib/cms'
import { Icon } from '@/components/SiteShell'
import { eyebrow } from '@/components/styles'

type Props = {
  items: CmsGalleryItem[]
  categoryNames: string[]
}

export default function GalleryClient({ items, categoryNames }: Props) {
  const [selected, setSelected] = useState('All')
  const [activeItem, setActiveItem] = useState<CmsGalleryItem | null>(null)
  const [activeShotIndex, setActiveShotIndex] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const [origin, setOrigin] = useState({ x: 50, y: 50 })
  const dialog = useRef<HTMLDialogElement>(null)

  const filterTabs = useMemo(() => {
    const used = Array.from(new Set([...categoryNames, ...items.map((i) => i.category)]))
    return ['All', ...used]
  }, [categoryNames, items])

  const visible = useMemo(
    () => (selected === 'All' ? items : items.filter((item) => item.category === selected)),
    [items, selected],
  )

  const lightboxShots = useMemo(() => {
    if (!activeItem) return []
    const custom = (activeItem.relatedImages || []).filter(Boolean)
    if (custom.length > 0) {
      return [
        { src: activeItem.src, alt: activeItem.alt, item: activeItem },
        ...custom.map((src, idx) => ({
          src,
          alt: `${activeItem.alt} — related shot ${idx + 1}`,
          item: activeItem,
        })),
      ]
    }
    const related = [
      activeItem,
      ...items.filter(
        (item) => item.id !== activeItem.id && (item.category === activeItem.category || item.room === activeItem.room),
      ),
      ...items.filter(
        (item) => item.id !== activeItem.id && item.category !== activeItem.category && item.room !== activeItem.room,
      ),
    ].slice(0, 8)
    return related.map((item) => ({ src: item.src, alt: item.alt, item }))
  }, [activeItem, items])

  const currentShot = lightboxShots[activeShotIndex] ?? lightboxShots[0]

  useEffect(() => {
    const node = dialog.current
    if (activeItem && node && !node.open) node.showModal()
    if (!activeItem && node?.open) node.close()
  }, [activeItem])

  const openItem = (item: CmsGalleryItem) => {
    setZoomed(false)
    setOrigin({ x: 50, y: 50 })
    setActiveItem(item)
    setActiveShotIndex(0)
  }

  const goPrev = useCallback(() => {
    if (lightboxShots.length <= 1) return
    setZoomed(false)
    setActiveShotIndex((i) => (i - 1 + lightboxShots.length) % lightboxShots.length)
  }, [lightboxShots.length])

  const goNext = useCallback(() => {
    if (lightboxShots.length <= 1) return
    setZoomed(false)
    setActiveShotIndex((i) => (i + 1) % lightboxShots.length)
  }, [lightboxShots.length])

  useEffect(() => {
    if (!activeItem) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goPrev()
      if (e.key === 'ArrowRight') goNext()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeItem, goPrev, goNext])

  return (
    <>
      <div className="mb-8 flex flex-wrap gap-2">
        {filterTabs.map((tab) => {
          const count = tab === 'All' ? items.length : items.filter((item) => item.category === tab).length
          return (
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
              {tab} ({count})
            </button>
          )
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => openItem(item)}
            aria-label={item.alt}
            className="group relative block overflow-hidden border border-rule bg-[#e5dfd0] text-left transition-colors hover:border-beige"
          >
            <div className="relative aspect-[1.28] w-full overflow-hidden">
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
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
        {activeItem && currentShot && (
          <div className="relative grid lg:grid-cols-[1fr_290px]">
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
                src={currentShot.src}
                alt={currentShot.alt}
                style={{
                  transform: zoomed ? 'scale(2)' : 'scale(1)',
                  transformOrigin: `${origin.x}% ${origin.y}%`,
                }}
                className="size-full object-cover transition-transform duration-200 ease-out"
              />

              {lightboxShots.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      goPrev()
                    }}
                    aria-label="Previous image"
                    className="absolute top-1/2 left-3 z-10 grid size-10 -translate-y-1/2 place-items-center border border-rule bg-ivory/95 text-lg font-bold text-forest shadow-md hover:bg-white"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      goNext()
                    }}
                    aria-label="Next image"
                    className="absolute top-1/2 right-3 z-10 grid size-10 -translate-y-1/2 place-items-center border border-rule bg-ivory/95 text-lg font-bold text-forest shadow-md hover:bg-white"
                  >
                    ›
                  </button>
                </>
              )}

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
                  <p className="mt-1 text-xs font-medium text-muted">
                    {activeItem.room} · {activeShotIndex + 1}/{lightboxShots.length} · Click to zoom
                  </p>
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
                {lightboxShots.map((shot, idx) => {
                  const isCurrent = idx === activeShotIndex
                  return (
                    <button
                      key={`${shot.src}-${idx}`}
                      type="button"
                      onClick={() => {
                        setZoomed(false)
                        setActiveShotIndex(idx)
                      }}
                      aria-label={shot.alt}
                      className={`group relative overflow-hidden border-2 bg-[#e5dfd0] transition-all ${
                        isCurrent ? 'border-forest ring-1 ring-forest' : 'border-rule opacity-80 hover:border-beige hover:opacity-100'
                      }`}
                    >
                      <div className="aspect-[1.2] w-full overflow-hidden">
                        <img src={shot.src} alt={shot.alt} className="size-full object-cover" />
                      </div>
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
