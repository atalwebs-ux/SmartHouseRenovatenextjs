import fs from 'node:fs'
import path from 'node:path'
import type { RowDataPacket } from 'mysql2'
import {
  categories as defaultCategories,
  uniqueLibrary as defaultArticles,
  type Article,
} from '@/data/articles'
import { galleryItems as defaultGallery, type GalleryItem } from '@/data/gallery'
import { getPool } from '@/lib/db'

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

export type BlogCtaStrip = {
  title?: string
  description?: string
  buttonText?: string
  buttonLink?: string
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
  ctaStrip?: BlogCtaStrip
  body?: string
  seo?: BlogSeo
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
        canonicalUrl: `https://smarthouserenovate.com/blog/${a.category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}/${a.id}`,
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

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .trim()
}

function cleanWpHtml(raw: string): string {
  return raw
    .replace(/<!--\s*\/?wp:[^>]*-->/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '))
}

function guessIcon(slug: string): string {
  if (slug.includes('diy')) return 'diy'
  if (slug.includes('renovat')) return 'renovation'
  if (slug.includes('kitchen')) return 'kitchen'
  if (slug.includes('decor')) return 'decor'
  if (slug.includes('smart')) return 'smart'
  return 'improvement'
}

function guessRoom(title: string): string {
  const t = title.toLowerCase()
  if (t.includes('kitchen') || t.includes('island')) return 'Kitchen'
  if (t.includes('bath') || t.includes('shower') || t.includes('vanity') || t.includes('sink')) return 'Bathroom'
  if (t.includes('bed')) return 'Bedroom'
  if (t.includes('living') || t.includes('wall') || t.includes('floor') || t.includes('drywall')) return 'Living Room'
  if (t.includes('patio') || t.includes('backyard')) return 'Backyard'
  if (t.includes('basement')) return 'Basement'
  return 'Home'
}

function fallbackLocalImage(room: string): string {
  if (room === 'Kitchen') return 'kitchen'
  if (room === 'Bathroom') return 'bathroom'
  if (room === 'Bedroom') return 'bedroom'
  if (room === 'Backyard') return 'backyard'
  return 'living'
}

async function importFromWordPressTables(): Promise<CmsData | null> {
  const pool = getPool()
  const [tables] = await pool.query<RowDataPacket[]>("SHOW TABLES LIKE 'wp_posts'")
  if (!tables.length) return null

  const [catRows] = await pool.query<RowDataPacket[]>(
    "SELECT t.term_id, t.name, t.slug, tt.description FROM wp_terms t JOIN wp_term_taxonomy tt ON t.term_id = tt.term_id WHERE tt.taxonomy = 'category' ORDER BY tt.count DESC",
  )

  const wpCategories: CmsCategory[] = catRows.map((c) => {
    const label = decodeHtmlEntities(String(c.name))
    const slug = String(c.slug)
    return {
      label,
      nav: label,
      icon: guessIcon(slug),
      slug,
      description: String(c.description || '') || `Browse practical ${label.toLowerCase()} guides and ideas.`,
      seoTitle: `${label} | SmartHouseRenovate`,
      seoDescription: `Explore ${label.toLowerCase()} guides, tips, and inspiration.`,
    }
  })

  if (!wpCategories.some((c) => c.slug === 'smart-home')) {
    wpCategories.push({
      label: 'Smart Home',
      nav: 'Smart Home',
      icon: 'smart',
      slug: 'smart-home',
      description: 'Smart lighting, home security, automation, and energy efficiency.',
      seoTitle: 'Smart Home | SmartHouseRenovate',
      seoDescription: 'Smart home lighting, security, and energy efficiency ideas.',
    })
  }

  const [postRows] = await pool.query<RowDataPacket[]>(
    "SELECT p.ID, p.post_title, p.post_name, p.post_excerpt, p.post_content, p.post_date, p.post_modified, u.display_name AS author_name FROM wp_posts p LEFT JOIN wp_users u ON p.post_author = u.ID WHERE p.post_status = 'publish' AND p.post_type = 'post' ORDER BY p.post_date DESC",
  )

  const [relRows] = await pool.query<RowDataPacket[]>(
    "SELECT tr.object_id, t.name FROM wp_term_relationships tr JOIN wp_term_taxonomy tt ON tr.term_taxonomy_id = tt.term_taxonomy_id JOIN wp_terms t ON tt.term_id = t.term_id WHERE tt.taxonomy = 'category'",
  )
  const catByPost = new Map<number, string>()
  for (const r of relRows) {
    if (!catByPost.has(Number(r.object_id))) {
      catByPost.set(Number(r.object_id), decodeHtmlEntities(String(r.name)))
    }
  }

  const [metaRows] = await pool.query<RowDataPacket[]>(
    "SELECT post_id, meta_key, meta_value FROM wp_postmeta WHERE meta_key IN ('_thumbnail_id', 'rank_math_title', 'rank_math_description', 'rank_math_focus_keyword')",
  )
  const metaByPost = new Map<number, Record<string, string>>()
  const thumbIds = new Set<number>()
  for (const m of metaRows) {
    const pid = Number(m.post_id)
    const entry = metaByPost.get(pid) || {}
    entry[String(m.meta_key)] = String(m.meta_value || '')
    metaByPost.set(pid, entry)
    if (m.meta_key === '_thumbnail_id' && m.meta_value) {
      thumbIds.add(Number(m.meta_value))
    }
  }

  const thumbUrlById = new Map<number, string>()
  if (thumbIds.size > 0) {
    const ids = Array.from(thumbIds).join(',')
    const [attRows] = await pool.query<RowDataPacket[]>(
      `SELECT ID, guid FROM wp_posts WHERE ID IN (${ids})`,
    )
    for (const a of attRows) {
      const url = String(a.guid || '').replace(/^http:\/\//i, 'https://')
      if (url) thumbUrlById.set(Number(a.ID), url)
    }
  }

  const wpBlogs: CmsBlog[] = postRows.map((p, index) => {
    const pid = Number(p.ID)
    const title = decodeHtmlEntities(String(p.post_title))
    const slug = String(p.post_name || `post-${pid}`)
    const bodyHtml = cleanWpHtml(String(p.post_content || ''))
    const plain = stripTags(bodyHtml)
    const meta = metaByPost.get(pid) || {}
    const excerpt = decodeHtmlEntities(String(p.post_excerpt || '')) || meta.rank_math_description || `${plain.slice(0, 165).trim()}...`
    const category = catByPost.get(pid) || 'Home Improvement'
    const room = guessRoom(title)
    const thumbId = Number(meta._thumbnail_id || 0)
    const image = thumbUrlById.get(thumbId) || fallbackLocalImage(room)
    const words = plain ? plain.split(' ').length : 600
    const time = Math.max(3, Math.round(words / 220))
    const date = new Date(String(p.post_date)).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
    const updatedDate = new Date(String(p.post_modified || p.post_date)).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })

    return {
      id: slug,
      title,
      category,
      room,
      image,
      imageAlt: title,
      time,
      reads: Math.max(1200, 5200 - index * 210),
      author: String(p.author_name || 'SmartHouseRenovate Team'),
      authorRole: 'Home Improvement Editor',
      date,
      updatedDate,
      featured: index < 3,
      tags: [category, room],
      intro: excerpt,
      tips: [],
      bodyHtml,
      seo: {
        seoTitle: decodeHtmlEntities(meta.rank_math_title || `${title} | SmartHouseRenovate`),
        seoDescription: decodeHtmlEntities(meta.rank_math_description || excerpt),
        seoKeywords: meta.rank_math_focus_keyword || `${category.toLowerCase()}, ${room.toLowerCase()}`,
        canonicalUrl: `https://smarthouserenovate.com/blog/${category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}/${slug}`,
        ogTitle: decodeHtmlEntities(meta.rank_math_title || title),
        ogDescription: decodeHtmlEntities(meta.rank_math_description || excerpt),
        ogImage: image.startsWith('http') ? image : undefined,
        robots: 'index, follow',
        noIndex: false,
        schemaType: 'BlogPosting',
        schemaTypes: ['BlogPosting'],
      },
    }
  })

  const defaults = buildDefaultData()
  return {
    blogs: wpBlogs.length > 0 ? wpBlogs : defaults.blogs,
    categories: wpCategories.length > 0 ? wpCategories : defaults.categories,
    gallery: defaults.gallery,
    pages: defaults.pages,
    globalSeo: defaults.globalSeo,
  }
}

export async function readCmsDataAsync(): Promise<CmsData> {
  try {
    const pool = getPool()
    await pool.query(
      'CREATE TABLE IF NOT EXISTS shr_cms_store (id VARCHAR(64) PRIMARY KEY, payload LONGTEXT NOT NULL, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)',
    )
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT payload FROM shr_cms_store WHERE id = 'main' LIMIT 1",
    )
    if (rows.length > 0 && rows[0].payload) {
      const parsed = JSON.parse(String(rows[0].payload)) as Partial<CmsData>
      const defaults = buildDefaultData()
      return {
        blogs: Array.isArray(parsed.blogs) ? parsed.blogs : defaults.blogs,
        categories: Array.isArray(parsed.categories) ? parsed.categories : defaults.categories,
        gallery: Array.isArray(parsed.gallery) ? parsed.gallery : defaults.gallery,
        pages: Array.isArray(parsed.pages) ? parsed.pages : defaults.pages,
        globalSeo: parsed.globalSeo ?? defaults.globalSeo,
      }
    }

    // First-time non-destructive seed: preserve existing WordPress blogs & categories if present!
    const imported = await importFromWordPressTables()
    const seed = imported ?? readCmsData()
    await pool.query(
      "INSERT IGNORE INTO shr_cms_store (id, payload) VALUES ('main', ?)",
      [JSON.stringify(seed)],
    )
    writeCmsData(seed)
    return seed
  } catch {
    return readCmsData()
  }
}

export async function writeCmsDataAsync(data: CmsData): Promise<boolean> {
  let dbSaved = false
  try {
    const pool = getPool()
    await pool.query(
      'CREATE TABLE IF NOT EXISTS shr_cms_store (id VARCHAR(64) PRIMARY KEY, payload LONGTEXT NOT NULL, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)',
    )
    await pool.query(
      "INSERT INTO shr_cms_store (id, payload) VALUES ('main', ?) ON DUPLICATE KEY UPDATE payload = VALUES(payload)",
      [JSON.stringify(data)],
    )
    dbSaved = true
  } catch {
    dbSaved = false
  }
  const fileSaved = writeCmsData(data)
  return dbSaved || fileSaved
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

export async function getPageSeoAsync(pagePath: string): Promise<PageSeoConfig | undefined> {
  const data = await readCmsDataAsync()
  return data.pages.find((p) => p.path === pagePath)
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
        '@id': blog.seo?.canonicalUrl && blog.seo.canonicalUrl !== `https://smarthouserenovate.com/blog/${blog.id}`
          ? blog.seo.canonicalUrl
          : `https://smarthouserenovate.com/blog/${blog.category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}/${blog.id}`,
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

export function parseRobotsMeta(robots?: string, noIndex?: boolean): { index: boolean; follow: boolean } {
  const raw = (robots || '').toLowerCase()
  return {
    index: !noIndex && !raw.includes('noindex'),
    follow: !raw.includes('nofollow'),
  }
}
