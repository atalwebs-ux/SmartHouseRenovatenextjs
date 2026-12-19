import fs from 'node:fs'
import path from 'node:path'
import {
  categories as defaultCategories,
  uniqueLibrary as defaultArticles,
  type Article,
} from '@/data/articles'
import { galleryItems as defaultGallery, type GalleryItem } from '@/data/gallery'

export type BlogSeo = {
  seoTitle?: string
  seoDescription?: string
  seoKeywords?: string
  canonicalUrl?: string
  ogTitle?: string
  ogDescription?: string
  ogImage?: string
  robots?: string
  noIndex?: boolean
  schemaType?: 'BlogPosting' | 'Article' | 'HowTo' | 'NewsArticle' | 'TechArticle' | 'FAQPage'
  schemaTypes?: string[]
  customSchema?: string
  extraSchemas?: string[]
}

export type BlogSection = {
  heading: string
  paragraphs: string
  takeaway?: string
  quote?: string
}

export type CmsBlog = Omit<Article, 'image'> & {
  image: string
  imageAlt?: string
  imageCaption?: string
  authorRole?: string
  updatedDate?: string
  featured?: boolean
  tags?: string[]
  bodyHtml?: string
  sections?: BlogSection[]
  body?: string
  seo?: BlogSeo
}

export type GlobalSeoConfig = {
  siteName: string
  titleTemplate: string
  defaultTitle: string
  defaultDescription: string
  baseUrl: string
  defaultOgImage: string
  twitterHandle: string
  robotsDirective: string
  gscCode: string
  ga4Id: string
}

export type CmsCategory = {
  label: string
  nav: string
  icon: string
  slug: string
  description?: string
  seoTitle?: string
  seoDescription?: string
}

export type CmsGalleryItem = GalleryItem & {
  relatedImages?: string[]
}

export type PageSeoConfig = {
  path: string
  label: string
  title: string
  description: string
  keywords: string
  canonicalUrl: string
  noIndex: boolean
  schemaType: string
  schemaTypes?: string[]
  customSchema: string
  extraSchemas?: string[]
}

export type CmsData = {
  blogs: CmsBlog[]
  categories: CmsCategory[]
  gallery: CmsGalleryItem[]
  pages: PageSeoConfig[]
  globalSeo?: GlobalSeoConfig
}

const DATA_DIR = path.join(process.cwd(), 'data')
const DATA_FILE = path.join(DATA_DIR, 'cms.json')

const defaultPages: PageSeoConfig[] = [
  {
    path: '/',
    label: 'Home Page',
    title: 'SmartHouseRenovate | Home Improvement, DIY & Design Ideas',
    description:
      'Discover simple home renovation tips, creative DIY projects, and fresh interior design ideas to make every corner of your home feel special.',
    keywords: 'home improvement, diy projects, renovation, smart home, interior design',
    canonicalUrl: 'https://smarthouserenovate.com/',
    noIndex: false,
    schemaType: 'WebSite',
    customSchema: JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'SmartHouseRenovate',
        url: 'https://smarthouserenovate.com',
        description:
          'Home improvement tips, DIY projects, renovation planning, smart home upgrades, and room inspiration.',
      },
      null,
      2,
    ),
  },
  {
    path: '/gallery',
    label: 'Gallery Page',
    title: 'Home & Design Gallery | SmartHouseRenovate',
    description:
      'Explore room makeovers, kitchen upgrades, DIY transformations, and smart home spaces filtered by category.',
    keywords: 'home gallery, interior design photos, kitchen remodel before after, living room ideas',
    canonicalUrl: 'https://smarthouserenovate.com/gallery',
    noIndex: false,
    schemaType: 'ImageGallery',
    customSchema: JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'ImageGallery',
        name: 'SmartHouseRenovate Design & Renovation Gallery',
        url: 'https://smarthouserenovate.com/gallery',
      },
      null,
      2,
    ),
  },
  {
    path: '/about',
    label: 'About Page',
    title: 'About Us | SmartHouseRenovate',
    description:
      'SmartHouseRenovate is an independent, inspirational and simple home improvement platform for DIY projects and practical upgrades.',
    keywords: 'about smarthouserenovate, home improvement mission, editorial team',
    canonicalUrl: 'https://smarthouserenovate.com/about',
    noIndex: false,
    schemaType: 'AboutPage',
    customSchema: JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: 'About SmartHouseRenovate',
        url: 'https://smarthouserenovate.com/about',
      },
      null,
      2,
    ),
  },
  {
    path: '/contact',
    label: 'Contact Page',
    title: 'Contact Us | SmartHouseRenovate',
    description: 'Get in touch with the SmartHouseRenovate editorial team for story suggestions or general inquiries.',
    keywords: 'contact smarthouserenovate, editorial inquiry',
    canonicalUrl: 'https://smarthouserenovate.com/contact',
    noIndex: false,
    schemaType: 'ContactPage',
    customSchema: JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: 'Contact SmartHouseRenovate',
        url: 'https://smarthouserenovate.com/contact',
      },
      null,
      2,
    ),
  },
  {
    path: '/privacy-policy',
    label: 'Privacy Policy Page',
    title: 'Privacy Policy | SmartHouseRenovate',
    description: 'Read how SmartHouseRenovate handles visitor information, cookies, and privacy.',
    keywords: 'privacy policy, smarthouserenovate privacy',
    canonicalUrl: 'https://smarthouserenovate.com/privacy-policy',
    noIndex: false,
    schemaType: 'WebPage',
    customSchema: JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Privacy Policy | SmartHouseRenovate',
        url: 'https://smarthouserenovate.com/privacy-policy',
      },
      null,
      2,
    ),
  },
  {
    path: '/terms',
    label: 'Terms & Conditions Page',
    title: 'Terms & Conditions | SmartHouseRenovate',
    description: 'Review the Terms & Conditions for using SmartHouseRenovate guides and tutorials.',
    keywords: 'terms and conditions, smarthouserenovate terms',
    canonicalUrl: 'https://smarthouserenovate.com/terms',
    noIndex: false,
    schemaType: 'WebPage',
    customSchema: JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Terms & Conditions | SmartHouseRenovate',
        url: 'https://smarthouserenovate.com/terms',
      },
      null,
      2,
    ),
  },
]

const defaultGlobalSeo: GlobalSeoConfig = {
  siteName: 'SmartHouseRenovate',
  titleTemplate: '%s | SmartHouseRenovate',
  defaultTitle: 'SmartHouseRenovate | Home Improvement, DIY & Design Ideas',
  defaultDescription:
    'Discover simple home renovation tips, creative DIY projects, and fresh interior design ideas to make every corner of your home feel special.',
  baseUrl: 'https://smarthouserenovate.com',
  defaultOgImage: 'https://smarthouserenovate.com/editorial/hero.webp',
  twitterHandle: '@smarthousereno',
  robotsDirective: 'index, follow',
  gscCode: '',
  ga4Id: '',
}

function buildDefaultData(): CmsData {
  return {
    blogs: defaultArticles.map((a) => ({
      ...a,
      authorRole: 'Home Improvement Editor',
      updatedDate: a.date,
      tags: [a.category, a.room],
      seo: {
        seoTitle: `${a.title} | SmartHouseRenovate`,
        seoDescription: a.intro,
        seoKeywords: `${a.category.toLowerCase()}, ${a.room.toLowerCase()}, home improvement`,
        canonicalUrl: `https://smarthouserenovate.com/blog/${a.id}`,
        ogTitle: a.title,
        ogDescription: a.intro,
        robots: 'index, follow',
        noIndex: false,
        schemaType: 'BlogPosting',
      },
    })),
    categories: defaultCategories.map((c) => ({
      ...c,
      description: `Browse practical ${c.label.toLowerCase()} guides, tutorials, and home improvement articles.`,
      seoTitle: `${c.label} | SmartHouseRenovate`,
      seoDescription: `Explore ${c.label.toLowerCase()} tips, DIY guides, and inspiration.`,
    })),
    gallery: defaultGallery.map((g) => ({ ...g, relatedImages: [] })),
    pages: defaultPages,
    globalSeo: defaultGlobalSeo,
  }
}

export function readCmsData(): CmsData {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8')
      const parsed = JSON.parse(raw) as Partial<CmsData>
      const defaults = buildDefaultData()
      return {
        blogs: Array.isArray(parsed.blogs) ? parsed.blogs : defaults.blogs,
        categories: Array.isArray(parsed.categories) ? parsed.categories : defaults.categories,
        gallery: Array.isArray(parsed.gallery) ? parsed.gallery : defaults.gallery,
        pages: Array.isArray(parsed.pages) ? parsed.pages : defaults.pages,
        globalSeo: parsed.globalSeo ?? defaults.globalSeo,
      }
    }
  } catch {
    // Fall back to defaults if file read fails
  }
  return buildDefaultData()
}

export function writeCmsData(data: CmsData): boolean {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true })
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8')
    return true
  } catch {
    return false
  }
}

export function getPageSeo(pagePath: string): PageSeoConfig | undefined {
  const data = readCmsData()
  return data.pages.find((p) => p.path === pagePath)
}

export function buildBlogSchema(blog: CmsBlog): Record<string, unknown> {
  return buildBlogSchemas(blog)[0]
}

export function buildBlogSchemas(blog: CmsBlog): Record<string, unknown>[] {
  const types = blog.seo?.schemaTypes?.length
    ? blog.seo.schemaTypes
    : [blog.seo?.schemaType || 'BlogPosting']

  const list: Record<string, unknown>[] = types.map((t) => {
    if (t === 'BreadcrumbList') {
      return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://smarthouserenovate.com/' },
          { '@type': 'ListItem', position: 2, name: blog.category },
          { '@type': 'ListItem', position: 3, name: blog.title },
        ],
      }
    }
    if (t === 'HowTo') {
      return {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: blog.seo?.seoTitle || blog.title,
        description: blog.seo?.seoDescription || blog.intro,
        step: blog.tips.map((tip, i) => ({
          '@type': 'HowToStep',
          position: i + 1,
          text: tip,
        })),
      }
    }
    return {
      '@context': 'https://schema.org',
      '@type': t,
      headline: blog.seo?.seoTitle || blog.title,
      description: blog.seo?.seoDescription || blog.intro,
      keywords: blog.seo?.seoKeywords,
      author: { '@type': 'Person', name: blog.author },
      datePublished: blog.date,
      dateModified: blog.updatedDate || blog.date,
      articleSection: blog.category,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': blog.seo?.canonicalUrl || `https://smarthouserenovate.com/blog/${blog.id}`,
      },
    }
  })

  if (blog.seo?.customSchema?.trim()) {
    try {
      list.push(JSON.parse(blog.seo.customSchema) as Record<string, unknown>)
    } catch {
      // ignore invalid JSON
    }
  }
  for (const extra of blog.seo?.extraSchemas || []) {
    if (!extra.trim()) continue
    try {
      list.push(JSON.parse(extra) as Record<string, unknown>)
    } catch {
      // ignore invalid JSON
    }
  }
  return list
}
