'use client'

import { useEffect, useState } from 'react'

type Crack = {
  id: number
  x: number
  y: number
  rotate: number
  fading: boolean
}

const INTERACTIVE_SELECTOR =
  'a, button, input, select, textarea, label, summary, [role="button"], [role="tab"], [contenteditable="true"], dialog, .ck-editor'

export default function HammerCrackOverlay() {
  const [cracks, setCracks] = useState<Crack[]>([])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timers: number[] = []
    let nextId = 1

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target || target.closest(INTERACTIVE_SELECTOR)) return

      const id = nextId++
      const rotate = Math.floor(Math.random() * 360)
      setCracks((prev) => [...prev.slice(-14), { id, x: e.pageX, y: e.pageY, rotate, fading: false }])

      const fadeTimer = window.setTimeout(() => {
        setCracks((prev) => prev.map((c) => (c.id === id ? { ...c, fading: true } : c)))
      }, 14200)

      const removeTimer = window.setTimeout(() => {
        setCracks((prev) => prev.filter((c) => c.id !== id))
      }, 15000)

      timers.push(fadeTimer, removeTimer)
    }

    document.addEventListener('click', handleClick)
    return () => {
      document.removeEventListener('click', handleClick)
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [])

  if (cracks.length === 0) return null

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
      {cracks.map((crack) => (
        <svg
          key={crack.id}
          width="88"
          height="88"
          viewBox="0 0 88 88"
          fill="none"
          style={{
            left: crack.x - 44,
            top: crack.y - 44,
            transform: `rotate(${crack.rotate}deg)`,
          }}
          className={`absolute transition-opacity duration-700 ${crack.fading ? 'opacity-0' : 'opacity-90'}`}
        >
          <circle cx="44" cy="44" r="3" fill="#28392e" opacity="0.65" />
          <path
            d="M44 44 L36 28 L29 19 M36 28 L25 31 M44 44 L58 31 L69 24 M58 31 L66 40 M44 44 L54 61 L63 72 M54 61 L44 69 M44 44 L27 52 L16 61 M27 52 L22 42 M44 44 L45 20 L51 10"
            stroke="#28392e"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M44 44 L36 28 L29 19 M44 44 L58 31 L69 24 M44 44 L54 61 L63 72 M44 44 L27 52 L16 61"
            stroke="#b78b62"
            strokeWidth="0.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.7"
          />
        </svg>
      ))}
    </div>
  )
}
