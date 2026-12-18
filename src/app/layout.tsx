import type { Metadata, Viewport } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'SmartHouseRenovate | Home Improvement, DIY & Design Ideas',
  description:
    'Find approachable renovation advice, weekend DIY projects, and timeless interior design inspiration at SmartHouseRenovate.',
  icons: {
    icon: '/favicon.png',
  },
  openGraph: {
    title: 'SmartHouseRenovate | Ideas to Make Your Home Better',
    description: 'Practical projects, thoughtful renovations, and interiors worth coming home to.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: '#F7F5EF',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  )
}
