import { notFound, permanentRedirect } from 'next/navigation'
import { categorySlug, smartHomeArticles } from '@/data/articles'
import { readCmsDataAsync } from '@/lib/cms'

export const dynamic = 'force-dynamic'

export default async function LegacyBlogRedirectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const cms = await readCmsDataAsync()
  const article = cms.blogs.find((b) => b.id === id) || smartHomeArticles.find((b) => b.id === id)
  if (!article) notFound()
  permanentRedirect(`/blog/${categorySlug(article.category)}/${article.id}`)
}
