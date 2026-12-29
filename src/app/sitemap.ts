import type { MetadataRoute } from 'next'
import { categorySlug, smartHomeArticles } from '@/data/articles'
import { readCmsDataAsync } from '@/lib/cms'

export const dynamic = 'force-dynamic'

function parseDate(value?: string): Date {
  if (!value) return new Date()
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cms = await readCmsDataAsync()
  const baseUrl = (cms.globalSeo?.baseUrl || 'https://smarthouserenovate.com').replace(/\/+$/, '')
  const now = new Date()

  const noIndexPaths = new Set(cms.pages.filter((p) => p.noIndex).map((p) => p.path))

  const corePaths: Array<{
    path: string
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
    priority: number
  }> = [
    { path: '/', changeFrequency: 'daily', priority: 1.0 },
    { path: '/about', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/contact', changeFrequency: 'monthly', priority: 0.6 },
    { path: '/gallery', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/category/all', changeFrequency: 'daily', priority: 0.8 },
    { path: '/privacy-policy', changeFrequency: 'yearly', priority: 0.3 },
    { path: '/terms', changeFrequency: 'yearly', priority: 0.3 },
  ]

  const seenPaths = new Set(corePaths.map((p) => p.path))
  for (const page of cms.pages) {
    if (!page.path || page.path.startsWith('/admin') || page.noIndex || seenPaths.has(page.path)) continue
    seenPaths.add(page.path)
    corePaths.push({ path: page.path, changeFrequency: 'weekly', priority: 0.7 })
  }

  const staticEntries: MetadataRoute.Sitemap = corePaths
    .filter((item) => !noIndexPaths.has(item.path))
    .map((item) => ({
      url: `${baseUrl}${item.path === '/' ? '' : item.path}`,
      lastModified: now,
      changeFrequency: item.changeFrequency,
      priority: item.priority,
    }))

  const categoryEntries: MetadataRoute.Sitemap = cms.categories.map((cat) => ({
    url: `${baseUrl}/category/${cat.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.7,
  }))

  const blogIds = new Set<string>()
  const blogEntries: MetadataRoute.Sitemap = []

  for (const blog of cms.blogs) {
    if (!blog.id || blog.seo?.noIndex) continue
    blogIds.add(blog.id)
    blogEntries.push({
      url: `${baseUrl}/blog/${categorySlug(blog.category)}/${blog.id}`,
      lastModified: parseDate(blog.updatedDate || blog.date),
      changeFrequency: 'weekly',
      priority: 0.8,
    })
  }

  for (const fallback of smartHomeArticles) {
    if (blogIds.has(fallback.id)) continue
    blogEntries.push({
      url: `${baseUrl}/blog/${categorySlug(fallback.category)}/${fallback.id}`,
      lastModified: parseDate(fallback.date),
      changeFrequency: 'monthly',
      priority: 0.7,
    })
  }

  return [...staticEntries, ...categoryEntries, ...blogEntries]
}
