import type { Metadata } from 'next'
import AdminClient from '@/components/AdminClient'
import { readCmsData } from '@/lib/cms'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Admin CMS & SEO | SmartHouseRenovate',
  robots: { index: false, follow: false },
}

export default function AdminPage() {
  const initialData = readCmsData()
  return <AdminClient initialData={initialData} />
}
