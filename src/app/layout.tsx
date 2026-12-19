import type { Metadata, Viewport } from 'next'
import { Poppins } from 'next/font/google'
import './globals.css'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-poppins',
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
    <html lang="en" className={poppins.variable}>
      <body className="font-sans">{children}</body>
    </html>
  )
}
