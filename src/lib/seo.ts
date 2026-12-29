import type { Metadata } from 'next'
import { categorySlug } from '@/data/articles'
import type { CmsBlog, CmsData, PageSeoConfig } from '@/lib/cms'

export function resolveBaseUrl(cms?: CmsData): string {
  const raw = (cms?.globalSeo?.baseUrl || 'https://smarthouserenovate.com').trim()
  return raw.replace(/\/+$/, '') || 'https://smarthouserenovate.com'
}

export function resolveAbsoluteUrl(pathOrUrl: string | undefined, baseUrl: string, fallbackPath = '/'): string {
  const target = (pathOrUrl || fallbackPath).trim()
  if (/^https?:\/\//i.test(target)) {
    return target.replace(/^http:\/\/(www\.)?smarthouserenovate\.com/i, 'https://smarthouserenovate.com')
  }
  const normalizedPath = target.startsWith('/') ? target : `/${target}`
  return `${baseUrl}${normalizedPath}`
}

export function resolveBlogImageUrl(image: string | undefined, cms: CmsData): string {
  const baseUrl = resolveBaseUrl(cms)
  const fallbackImg = cms.globalSeo?.defaultOgImage?.trim() || `${baseUrl}/editorial/hero.webp`
  const raw = (image || '').trim()
  if (!raw) return fallbackImg
  if (/^https?:\/\//i.test(raw)) {
    return raw.replace(/^http:\/\/(www\.)?smarthouserenovate\.com/i, 'https://smarthouserenovate.com')
  }
  if (raw.startsWith('/')) {
    return `${baseUrl}${raw}`
  }
  if (raw === 'renovation-before-after') {
    return `${baseUrl}/editorial/renovation-before-after.jpg`
  }
  return `${baseUrl}/editorial/${raw}.webp`
}

export function resolveRobots(
  robotsStr?: string,
  noIndex?: boolean,
  fallbackDirective?: string,
): { index: boolean; follow: boolean } {
  const effective = (robotsStr && robotsStr.trim()) ? robotsStr : (fallbackDirective || 'index, follow')
  const raw = effective.toLowerCase()
  const index = noIndex === true ? false : !raw.includes('noindex')
  const follow = !raw.includes('nofollow')
  return { index, follow }
}

export function buildPageMetadata(opts: {
  cms: CmsData
  pagePath: string
  fallbackTitle: string
  fallbackDescription: string
  fallbackCanonical?: string
  type?: 'website' | 'article'
}): Metadata {
  const { cms, pagePath, fallbackTitle, fallbackDescription, fallbackCanonical, type = 'website' } = opts
  const baseUrl = resolveBaseUrl(cms)
  const siteName = cms.globalSeo?.siteName?.trim() || 'SmartHouseRenovate'
  const seo = cms.pages.find((p) => p.path === pagePath)

  const title = seo?.title?.trim() || cms.globalSeo?.defaultTitle?.trim() || fallbackTitle
  const description = seo?.description?.trim() || cms.globalSeo?.defaultDescription?.trim() || fallbackDescription
  const keywords = seo?.keywords?.trim() || undefined
  const canonical = resolveAbsoluteUrl(seo?.canonicalUrl, baseUrl, fallbackCanonical || pagePath)
  const ogImage = resolveAbsoluteUrl(cms.globalSeo?.defaultOgImage, baseUrl, '/editorial/hero.webp')
  const twitterHandle = cms.globalSeo?.twitterHandle?.trim() || undefined
  const gscCode = cms.globalSeo?.gscCode?.trim() || undefined

  const robots = resolveRobots(
    (seo as (PageSeoConfig & { robots?: string }) | undefined)?.robots,
    seo?.noIndex,
    cms.globalSeo?.robotsDirective,
  )

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    keywords,
    authors: [{ name: siteName }],
    publisher: siteName,
    robots,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName,
      type,
      images: [{ url: ogImage, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
      ...(twitterHandle ? { creator: twitterHandle, site: twitterHandle } : {}),
    },
    ...(gscCode ? { verification: { google: gscCode } } : {}),
  }
}

export function buildBlogMetadata(opts: { cms: CmsData; article: CmsBlog }): Metadata {
  const { cms, article } = opts
  const baseUrl = resolveBaseUrl(cms)
  const siteName = cms.globalSeo?.siteName?.trim() || 'SmartHouseRenovate'
  const title = article.seo?.seoTitle?.trim() || `${article.title} | ${siteName}`
  const description = article.seo?.seoDescription?.trim() || article.intro
  const keywords = article.seo?.seoKeywords?.trim() || article.tags?.join(', ') || undefined
  const newPath = `/blog/${categorySlug(article.category)}/${article.id}`
  const customCanonical = article.seo?.canonicalUrl?.trim()
  const isLegacyFlatCanonical =
    customCanonical === `/blog/${article.id}` ||
    customCanonical === `https://smarthouserenovate.com/blog/${article.id}` ||
    customCanonical === `${baseUrl}/blog/${article.id}`
  const canonical = resolveAbsoluteUrl(isLegacyFlatCanonical ? undefined : customCanonical, baseUrl, newPath)
  const ogTitle = article.seo?.ogTitle?.trim() || title
  const ogDescription = article.seo?.ogDescription?.trim() || description
  const ogImage = article.seo?.ogImage?.trim()
    ? resolveAbsoluteUrl(article.seo.ogImage, baseUrl)
    : resolveBlogImageUrl(article.image, cms)
  const twitterHandle = cms.globalSeo?.twitterHandle?.trim() || undefined
  const gscCode = cms.globalSeo?.gscCode?.trim() || undefined
  const authorName = article.author?.trim() || `${siteName} Editorial Team`

  const robots = resolveRobots(
    article.seo?.robots,
    article.seo?.noIndex,
    cms.globalSeo?.robotsDirective,
  )

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    keywords,
    authors: [{ name: authorName }],
    publisher: siteName,
    robots,
    alternates: { canonical },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      siteName,
      type: 'article',
      authors: [authorName],
      images: [{ url: ogImage, alt: article.imageAlt || article.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: ogDescription,
      images: [ogImage],
      ...(twitterHandle ? { creator: twitterHandle, site: twitterHandle } : {}),
    },
    ...(gscCode ? { verification: { google: gscCode } } : {}),
  }
}

export function buildCategoryMetadata(opts: { cms: CmsData; slug: string }): Metadata {
  const { cms, slug } = opts
  const baseUrl = resolveBaseUrl(cms)
  const siteName = cms.globalSeo?.siteName?.trim() || 'SmartHouseRenovate'
  const ogImage = resolveAbsoluteUrl(cms.globalSeo?.defaultOgImage, baseUrl, '/editorial/hero.webp')
  const twitterHandle = cms.globalSeo?.twitterHandle?.trim() || undefined
  const gscCode = cms.globalSeo?.gscCode?.trim() || undefined
  const robots = resolveRobots(undefined, false, cms.globalSeo?.robotsDirective)

  if (slug === 'all') {
    const title = `All Articles | ${siteName}`
    const description = 'Browse all home improvement, DIY, renovation, smart home, and interior design guides.'
    const canonical = `${baseUrl}/category/all`
    return {
      metadataBase: new URL(baseUrl),
      title,
      description,
      keywords: 'home improvement articles, diy guides, renovation tips, smart home, interior design',
      authors: [{ name: siteName }],
      publisher: siteName,
      robots,
      alternates: { canonical },
      openGraph: {
        title,
        description,
        url: canonical,
        siteName,
        type: 'website',
        images: [{ url: ogImage, alt: title }],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [ogImage],
        ...(twitterHandle ? { creator: twitterHandle, site: twitterHandle } : {}),
      },
      ...(gscCode ? { verification: { google: gscCode } } : {}),
    }
  }

  const cat = cms.categories.find((c) => c.slug === slug)
  if (!cat) {
    return {
      title: `Category Not Found | ${siteName}`,
      robots: { index: false, follow: false },
    }
  }

  const title = cat.seoTitle?.trim() || `${cat.label} | ${siteName}`
  const description = cat.seoDescription?.trim() || cat.description || `Browse practical ${cat.label.toLowerCase()} guides and tutorials.`
  const canonical = `${baseUrl}/category/${slug}`

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    keywords: `${cat.label.toLowerCase()}, home improvement, diy guides, ${siteName.toLowerCase()}`,
    authors: [{ name: siteName }],
    publisher: siteName,
    robots,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName,
      type: 'website',
      images: [{ url: ogImage, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
      ...(twitterHandle ? { creator: twitterHandle, site: twitterHandle } : {}),
    },
    ...(gscCode ? { verification: { google: gscCode } } : {}),
  }
}

export function buildPageSchemas(seo: PageSeoConfig | undefined, baseUrl: string): Record<string, unknown>[] {
  if (!seo) return []
  const list: Record<string, unknown>[] = []

  if (seo.customSchema?.trim()) {
    try {
      list.push(JSON.parse(seo.customSchema) as Record<string, unknown>)
    } catch {
      // ignore invalid JSON
    }
  } else if (seo.schemaType || seo.schemaTypes?.length) {
    const types = seo.schemaTypes?.length ? seo.schemaTypes : [seo.schemaType || 'WebPage']
    for (const t of types) {
      list.push({
        '@context': 'https://schema.org',
        '@type': t,
        name: seo.title,
        description: seo.description,
        url: resolveAbsoluteUrl(seo.canonicalUrl, baseUrl, seo.path),
      })
    }
  }

  for (const extra of seo.extraSchemas || []) {
    if (!extra.trim()) continue
    try {
      list.push(JSON.parse(extra) as Record<string, unknown>)
    } catch {
      // ignore invalid JSON
    }
  }

  return list
}
