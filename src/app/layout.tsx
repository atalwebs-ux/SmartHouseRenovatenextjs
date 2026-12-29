import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import HammerCrackOverlay from '@/components/HammerCrackOverlay'
import './globals.css'

const inter = localFont({
  src: './fonts/inter-latin.woff2',
  weight: '400 700',
  style: 'normal',
  variable: '--font-inter',
  display: 'swap',
})

const playfair = localFont({
  src: [
    {
      path: './fonts/playfair-normal-latin.woff2',
      weight: '400 700',
      style: 'normal',
    },
    {
      path: './fonts/playfair-italic-latin.woff2',
      weight: '400 500',
      style: 'italic',
    },
  ],
  variable: '--font-playfair',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://smarthouserenovate.com'),
  title: 'SmartHouseRenovate | Home Improvement, DIY & Design Ideas',
  description:
    'Find approachable renovation advice, weekend DIY projects, and timeless interior design inspiration at SmartHouseRenovate.',
  authors: [{ name: 'SmartHouseRenovate Editorial Team' }],
  publisher: 'SmartHouseRenovate',
  robots: { index: true, follow: true },
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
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
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${playfair.variable}`}>
      <body suppressHydrationWarning className="relative font-sans">
        <HammerCrackOverlay />
        {children}
      </body>
    </html>
  )
}
