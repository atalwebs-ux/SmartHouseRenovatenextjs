import type { Metadata } from 'next'
import AdminClient from '@/components/AdminClient'
import { readCmsDataAsync } from '@/lib/cms'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Admin CMS & SEO | SmartHouseRenovate',
  robots: { index: false, follow: false },
}

export default async function AdminPage() {
  const initialData = await readCmsDataAsync()
  return <AdminClient initialData={initialData} />
}
