'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import type {
  BlogSection,
  CmsBlog,
  CmsCategory,
  CmsData,
  CmsGalleryItem,
  GlobalSeoConfig,
  PageSeoConfig,
} from '@/lib/cms'
import { categorySlug } from '@/data/articles'
import { Brand, Icon } from '@/components/SiteShell'
import { eyebrow, solid, wrap } from '@/components/styles'

const RichTextEditor = dynamic(() => import('@/components/RichTextEditor'), {
  ssr: false,
  loading: () => <div className="min-h-[300px] border border-rule bg-ivory p-4 text-sm text-muted">Loading CKEditor 5...</div>,
})

const blogSchemaOptions = ['BlogPosting', 'Article', 'HowTo', 'NewsArticle', 'TechArticle', 'FAQPage', 'BreadcrumbList'] as const
const pageSchemaOptions = ['WebSite', 'WebPage', 'ImageGallery', 'AboutPage', 'ContactPage', 'Organization', 'BreadcrumbList'] as const

type NavView = 'dashboard' | 'blogs' | 'editor' | 'categories' | 'gallery' | 'global-seo' | 'page-seo'
type EditorMode = 'visual' | 'html' | 'sections' | 'preview'

type ContentImageItem = { index: number; src: string; alt: string }

function extractContentImages(html: string): ContentImageItem[] {
  const results: ContentImageItem[] = []
  const imgRegex = /<img\b([^>]*)>/gi
  let match: RegExpExecArray | null
  let idx = 0
  while ((match = imgRegex.exec(html)) !== null) {
    const attrs = match[1] || ''
    const srcMatch = attrs.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)
    const altMatch = attrs.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i)
    const src = srcMatch ? (srcMatch[1] ?? srcMatch[2] ?? srcMatch[3] ?? '') : ''
    const alt = altMatch ? (altMatch[1] ?? altMatch[2] ?? '') : ''
    if (src) {
      results.push({ index: idx, src, alt })
    }
    idx += 1
  }
  return results
}

function updateContentImageAlt(html: string, targetIndex: number, newAlt: string): string {
  const escapedAlt = newAlt.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  let idx = 0
  return html.replace(/<img\b([^>]*)>/gi, (full, attrs: string) => {
    const currentIdx = idx++
    if (currentIdx !== targetIndex) return full
    if (/\balt\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i.test(attrs)) {
      const updatedAttrs = attrs.replace(/\balt\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i, `alt="${escapedAlt}"`)
      return `<img${updatedAttrs}>`
    }
    const trimmed = attrs.replace(/\/\s*$/, '')
    const selfClosing = /\/\s*$/.test(attrs) ? ' /' : ''
    return `<img${trimmed} alt="${escapedAlt}"${selfClosing}>`
  })
}

const emptyBlog = (defaultCat: string): CmsBlog => ({
  id: '',
  title: '',
  category: defaultCat || 'DIY Projects',
  room: 'Living Room',
  image: 'living',
  imageAlt: '',
  imageCaption: '',
  time: 5,
  reads: 0,
  author: 'Editorial Team',
  authorRole: 'Home Improvement Editor',
  date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  updatedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  featured: false,
  tags: [],
  intro: '',
  tips: [''],
  bodyHtml: '<h2>Where to Start</h2><p>Write your detailed home improvement guide here...</p>',
  sections: [{ heading: '', paragraphs: '', takeaway: '', quote: '' }],
  ctaStrip: {
    title: 'Ready to Start Your Next Home Project?',
    description: 'Explore more practical DIY guides, renovation tips, and room-by-room inspiration.',
    buttonText: 'Explore All Guides',
    buttonLink: '/category/all',
  },
  seo: {
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
    canonicalUrl: '',
    ogTitle: '',
    ogDescription: '',
    ogImage: '',
    robots: 'index, follow',
    noIndex: false,
    schemaType: 'BlogPosting',
    schemaTypes: ['BlogPosting'],
    customSchema: '',
    extraSchemas: [],
  },
})

const emptyCategory: CmsCategory = {
  label: '',
  nav: '',
  icon: 'diy',
  slug: '',
  description: '',
  seoTitle: '',
  seoDescription: '',
}

const emptyGallery = (defaultCat: string): CmsGalleryItem => ({
  id: '',
  category: defaultCat || 'Home Decor',
  room: 'Living Room',
  src: '',
  alt: '',
  relatedImages: [],
})

export default function AdminClient({
  initialData,
  initialAuthed = false,
}: {
  initialData: CmsData
  initialAuthed?: boolean
}) {
  const [authed, setAuthed] = useState(initialAuthed)
  const [username, setUsername] = useState('')
  const [pass, setPass] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)
  const [authError, setAuthError] = useState('')
  const [view, setView] = useState<NavView>('dashboard')
  const [data, setData] = useState<CmsData>(initialData)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')

  // Blog list filter
  const [blogSearch, setBlogSearch] = useState('')
  const [blogCatFilter, setBlogCatFilter] = useState('All Categories')

  // Blog editor state
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null)
  const [blogForm, setBlogForm] = useState<CmsBlog>(() => emptyBlog(initialData.categories[0]?.label))
  const [editorMode, setEditorMode] = useState<EditorMode>('visual')
  const [tagInput, setTagInput] = useState('')

  // Category editor state
  const [editingCatSlug, setEditingCatSlug] = useState<string | null>(null)
  const [catForm, setCatForm] = useState<CmsCategory>(emptyCategory)

  // Gallery editor state
  const [editingGalId, setEditingGalId] = useState<string | null>(null)
  const [galForm, setGalForm] = useState<CmsGalleryItem>(() => emptyGallery(initialData.categories[0]?.label))
  const [newRelatedUrl, setNewRelatedUrl] = useState('')

  // Page SEO state
  const [selectedPagePath, setSelectedPagePath] = useState<string>(initialData.pages[0]?.path || '/')

  const saveCms = async (next: CmsData, message: string) => {
    setSaving(true)
    setStatus('')
    setData(next)
    try {
      const res = await fetch('/api/admin/cms', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      })
      const json = (await res.json()) as { ok?: boolean; persisted?: boolean }
      if (json.ok) {
        setStatus(json.persisted ? `${message} (Saved to server)` : `${message} (Updated in session)`)
      } else {
        setStatus('Save failed. Please try again.')
      }
    } catch {
      setStatus('Network error while saving.')
    } finally {
      setSaving(false)
    }
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setLoggingIn(true)
    setAuthError('')
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password: pass }),
      })
      const json = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok || !json.ok) {
        setAuthError(json.error || 'Invalid username or password.')
        return
      }
      const cmsRes = await fetch('/api/admin/cms')
      if (cmsRes.ok) {
        const cmsData = (await cmsRes.json()) as CmsData
        setData(cmsData)
        setBlogForm(emptyBlog(cmsData.categories[0]?.label))
        setGalForm(emptyGallery(cmsData.categories[0]?.label))
        setSelectedPagePath(cmsData.pages[0]?.path || '/')
      }
      setPass('')
      setAuthed(true)
    } catch {
      setAuthError('Unable to reach server. Please try again.')
    } finally {
      setLoggingIn(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' })
    } catch {
      // ignore
    }
    setAuthed(false)
  }

  const startNewArticle = () => {
    setEditingBlogId(null)
    setBlogForm(emptyBlog(data.categories[0]?.label))
    setEditorMode('visual')
    setView('editor')
  }

  const startEditArticle = (b: CmsBlog) => {
    setEditingBlogId(b.id)
    setBlogForm({
      ...emptyBlog(data.categories[0]?.label),
      ...b,
      ctaStrip: {
        title: b.ctaStrip?.title || 'Ready to Start Your Next Home Project?',
        description:
          b.ctaStrip?.description ||
          'Explore more practical DIY guides, renovation tips, and room-by-room inspiration.',
        buttonText: b.ctaStrip?.buttonText || 'Explore All Guides',
        buttonLink: b.ctaStrip?.buttonLink || '/category/all',
      },
      seo: { ...emptyBlog(data.categories[0]?.label).seo, ...b.seo },
      sections: b.sections?.length ? b.sections : [{ heading: '', paragraphs: '', takeaway: '', quote: '' }],
      bodyHtml:
        b.bodyHtml ||
        `<p>${b.intro}</p><h2>Step-by-Step Guide</h2><ol>${b.tips.map((t) => `<li>${t}</li>`).join('')}</ol>`,
    })
    setEditorMode('visual')
    setView('editor')
  }

  const handleSaveBlog = async (e: FormEvent) => {
    e.preventDefault()
    const slugId = (blogForm.id || categorySlug(blogForm.title) || `post-${Date.now()}`).trim()
    const cleanBlog: CmsBlog = {
      ...blogForm,
      id: slugId,
      bodyHtml: blogForm.bodyHtml,
      tips: blogForm.tips.map((t) => t.trim()).filter(Boolean),
      sections: (blogForm.sections || []).filter((s) => s.heading.trim() || s.paragraphs.trim()),
      seo: {
        ...blogForm.seo,
        noIndex: blogForm.seo?.robots?.startsWith('noindex') ?? blogForm.seo?.noIndex,
      },
    }
    const exists = data.blogs.some((b) => b.id === (editingBlogId ?? slugId))
    const blogs = exists
      ? data.blogs.map((b) => (b.id === (editingBlogId ?? slugId) ? cleanBlog : b))
      : [cleanBlog, ...data.blogs]
    await saveCms({ ...data, blogs }, `Article "${cleanBlog.title}" saved`)
    setView('blogs')
  }

  const handleDeleteBlog = async (id: string) => {
    const blogs = data.blogs.filter((b) => b.id !== id)
    await saveCms({ ...data, blogs }, 'Article deleted')
  }

  // Category handlers
  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault()
    const slug = (catForm.slug || categorySlug(catForm.label)).trim()
    const cleanCat: CmsCategory = { ...catForm, nav: catForm.nav || catForm.label, slug }
    const exists = data.categories.some((c) => c.slug === (editingCatSlug ?? slug))
    const categories = exists
      ? data.categories.map((c) => (c.slug === (editingCatSlug ?? slug) ? cleanCat : c))
      : [...data.categories, cleanCat]
    await saveCms({ ...data, categories }, `Category "${cleanCat.label}" saved`)
    setEditingCatSlug(null)
    setCatForm(emptyCategory)
  }

  const handleDeleteCategory = async (slug: string) => {
    const categories = data.categories.filter((c) => c.slug !== slug)
    await saveCms({ ...data, categories }, 'Category deleted')
  }

  // Gallery handlers
  const handleAddRelatedUrl = () => {
    const trimmed = newRelatedUrl.trim()
    if (!trimmed) return
    setGalForm((prev) => ({ ...prev, relatedImages: [...(prev.relatedImages || []), trimmed] }))
    setNewRelatedUrl('')
  }

  const handleSaveGallery = async (e: FormEvent) => {
    e.preventDefault()
    if (!galForm.src.trim()) return
    const itemId = galForm.id || `gal-${Date.now()}`
    const cleanItem: CmsGalleryItem = {
      ...galForm,
      id: itemId,
      alt: galForm.alt || `${galForm.category} ${galForm.room}`,
      relatedImages: (galForm.relatedImages || []).filter(Boolean),
    }
    const exists = data.gallery.some((g) => g.id === (editingGalId ?? itemId))
    const gallery = exists
      ? data.gallery.map((g) => (g.id === (editingGalId ?? itemId) ? cleanItem : g))
      : [cleanItem, ...data.gallery]
    await saveCms({ ...data, gallery }, 'Gallery image saved')
    setEditingGalId(null)
    setGalForm(emptyGallery(data.categories[0]?.label))
    setNewRelatedUrl('')
  }

  const handleDeleteGallery = async (id: string) => {
    const gallery = data.gallery.filter((g) => g.id !== id)
    await saveCms({ ...data, gallery }, 'Gallery image deleted')
  }

  // Word, Heading & Content Image stats for blog editor
  const plainText = (blogForm.bodyHtml || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  const wordCount = plainText ? plainText.split(' ').length : 0
  const headingCount = ((blogForm.bodyHtml || '').match(/<h[2-4]\b/gi) || []).length
  const contentImages = useMemo(() => extractContentImages(blogForm.bodyHtml || ''), [blogForm.bodyHtml])
  const customJsonValid = useMemo(() => {
    const raw = blogForm.seo?.customSchema?.trim()
    if (!raw) return true
    try {
      JSON.parse(raw)
      return true
    } catch {
      return false
    }
  }, [blogForm.seo?.customSchema])

  const filteredBlogs = useMemo(() => {
    const q = blogSearch.toLowerCase().trim()
    return data.blogs.filter((b) => {
      const catOk = blogCatFilter === 'All Categories' || b.category === blogCatFilter
      const qOk = !q || b.title.toLowerCase().includes(q) || b.id.toLowerCase().includes(q)
      return catOk && qOk
    })
  }, [data.blogs, blogSearch, blogCatFilter])

  const currentPage = data.pages.find((p) => p.path === selectedPagePath) || data.pages[0]
  const updateCurrentPage = (patch: Partial<PageSeoConfig>) => {
    const pages = data.pages.map((p) => (p.path === currentPage.path ? { ...p, ...patch } : p))
    setData((prev) => ({ ...prev, pages }))
  }

  const globalSeo: GlobalSeoConfig = data.globalSeo || {
    siteName: 'SmartHouseRenovate',
    titleTemplate: '%s | SmartHouseRenovate',
    defaultTitle: 'SmartHouseRenovate | Home Improvement, DIY & Design Ideas',
    defaultDescription: '',
    baseUrl: 'https://smarthouserenovate.com',
    defaultOgImage: '',
    twitterHandle: '',
    robotsDirective: 'index, follow',
    gscCode: '',
    ga4Id: '',
  }

  const updateGlobalSeo = (patch: Partial<GlobalSeoConfig>) => {
    setData((prev) => ({ ...prev, globalSeo: { ...globalSeo, ...patch } }))
  }

  const handleImageFileUpload = async (file: File | undefined, onDone: (url: string) => void) => {
    if (!file) return
    setSaving(true)
    setStatus('Uploading image to /uploads...')
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/admin/upload', { method: 'POST', body: formData })
      const json = (await res.json()) as { ok?: boolean; url?: string; error?: string }
      if (json.ok && json.url) {
        onDone(json.url)
        setStatus(`Image uploaded: ${json.url}`)
      } else {
        setStatus(`Upload failed: ${json.error || 'Unknown error'}`)
      }
    } catch {
      setStatus('Upload failed due to network error.')
    } finally {
      setSaving(false)
    }
  }

  const handleMultiRelatedUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    for (const file of Array.from(files)) {
      await handleImageFileUpload(file, (url) => {
        setGalForm((prev) => ({ ...prev, relatedImages: [...(prev.relatedImages || []), url] }))
      })
    }
  }

  if (!authed) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-ivory px-5">
        <div className="w-full max-w-[440px] border border-rule bg-white p-7 sm:p-9">
          <Brand />
          <p className={`${eyebrow} mt-6`}>Protected Area</p>
          <h1 className="mt-2 font-display text-[28px] text-forest">Admin Suite Sign In</h1>
          <p className="mt-2 text-sm text-muted">
            Sign in with your administrator credentials to manage content, gallery, and SEO.
          </p>
          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-user" className="mb-1.5 block text-sm font-semibold text-forest">Username</label>
              <input
                id="admin-user"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="min-h-12 w-full border border-rule bg-ivory px-4 text-sm text-charcoal"
              />
            </div>
            <div>
              <label htmlFor="admin-pass" className="mb-1.5 block text-sm font-semibold text-forest">Password</label>
              <input
                id="admin-pass"
                type="password"
                required
                autoComplete="current-password"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                placeholder="Enter password"
                className="min-h-12 w-full border border-rule bg-ivory px-4 text-sm text-charcoal"
              />
            </div>
            {authError && <p role="alert" className="text-sm font-medium text-red-700">{authError}</p>}
            <button type="submit" disabled={loggingIn} className={`${solid} w-full`}>
              {loggingIn ? 'Signing In...' : 'Sign In to Admin Suite'} <Icon name="arrow" size={18} />
            </button>
          </form>
          <Link href="/" className="mt-5 inline-block text-sm font-semibold text-forest underline">← Back to Home</Link>
        </div>
      </div>
    )
  }

  const totalRelated = data.gallery.reduce((acc, item) => acc + (item.relatedImages?.length || 0), 0)
  const previewSlug = blogForm.id || categorySlug(blogForm.title) || 'article-slug'
  const previewCatSlug = categorySlug(blogForm.category)
  const previewHeroSrc =
    blogForm.image.startsWith('http') || blogForm.image.startsWith('/') || blogForm.image.startsWith('data:')
      ? blogForm.image
      : blogForm.image === 'renovation-before-after'
        ? '/editorial/renovation-before-after.jpg'
        : `/editorial/${blogForm.image || 'living'}.webp`

  return (
    <div className="flex min-h-screen flex-col bg-[#f3f1ea]">
      {/* Top Dark Header Bar */}
      <header className="sticky top-0 z-30 border-b border-white/15 bg-deep text-ivory">
        <div className={`${wrap} flex min-h-[64px] flex-wrap items-center justify-between gap-4 py-2`}>
          <div className="flex items-center gap-3">
            <Brand light />
            <span className="border border-[#ddb48d]/40 bg-forest px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f0cfaa]">
              ADMIN SUITE
            </span>
          </div>
          <div className="flex items-center gap-3">
            {status && <span role="status" className="hidden text-xs font-medium text-[#f0cfaa] md:inline">{status}</span>}
            <Link href="/" className="border border-white/25 px-3.5 py-1.5 text-xs font-semibold text-ivory hover:bg-forest">
              ↗ View Live Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="border border-red-300/40 bg-red-950/40 px-3.5 py-1.5 text-xs font-semibold text-red-100 hover:bg-red-900/60"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1440px] grow flex-col lg:flex-row">
        {/* Left Sidebar */}
        <aside className="w-full shrink-0 border-b border-rule bg-white p-4 lg:w-[260px] lg:border-r lg:border-b-0 lg:p-5">
          <div className="space-y-6">
            <div>
              <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Overview &amp; Blog</p>
              <nav className="space-y-1">
                <button type="button" onClick={() => setView('dashboard')} className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-sm font-medium transition-colors ${view === 'dashboard' ? 'bg-[#eeeae0] font-semibold text-forest' : 'text-charcoal hover:bg-ivory'}`}>
                  <span>Dashboard</span>
                </button>
                <button type="button" onClick={() => setView('blogs')} className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-sm font-medium transition-colors ${view === 'blogs' ? 'bg-[#eeeae0] font-semibold text-forest' : 'text-charcoal hover:bg-ivory'}`}>
                  <span>Blog Articles</span>
                  <span className="border border-rule bg-ivory px-2 py-0.5 text-xs font-semibold text-forest">{data.blogs.length}</span>
                </button>
                <button type="button" onClick={startNewArticle} className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-sm font-medium transition-colors ${view === 'editor' && !editingBlogId ? 'bg-[#eeeae0] font-semibold text-forest' : 'text-charcoal hover:bg-ivory'}`}>
                  <span>+ Write New Article</span>
                </button>
              </nav>
            </div>

            <div className="border-t border-rule pt-4">
              <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Content &amp; Media</p>
              <nav className="space-y-1">
                <button type="button" onClick={() => setView('categories')} className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-sm font-medium transition-colors ${view === 'categories' ? 'bg-[#eeeae0] font-semibold text-forest' : 'text-charcoal hover:bg-ivory'}`}>
                  <span>Categories CRUD</span>
                  <span className="border border-rule bg-ivory px-2 py-0.5 text-xs font-semibold text-forest">{data.categories.length}</span>
                </button>
                <button type="button" onClick={() => setView('gallery')} className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-sm font-medium transition-colors ${view === 'gallery' ? 'bg-[#eeeae0] font-semibold text-forest' : 'text-charcoal hover:bg-ivory'}`}>
                  <span>Gallery &amp; Shots</span>
                  <span className="border border-rule bg-ivory px-2 py-0.5 text-xs font-semibold text-forest">{data.gallery.length}</span>
                </button>
              </nav>
            </div>

            <div className="border-t border-rule pt-4">
              <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">SEO &amp; Schema</p>
              <nav className="space-y-1">
                <button type="button" onClick={() => setView('global-seo')} className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-sm font-medium transition-colors ${view === 'global-seo' ? 'bg-[#eeeae0] font-semibold text-forest' : 'text-charcoal hover:bg-ivory'}`}>
                  <span>Global Site SEO</span>
                </button>
                <button type="button" onClick={() => setView('page-seo')} className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-sm font-medium transition-colors ${view === 'page-seo' ? 'bg-[#eeeae0] font-semibold text-forest' : 'text-charcoal hover:bg-ivory'}`}>
                  <span>Page-by-Page SEO</span>
                  <span className="border border-rule bg-ivory px-2 py-0.5 text-xs font-semibold text-forest">{data.pages.length}</span>
                </button>
              </nav>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="min-w-0 flex-1 p-5 sm:p-8">
          {status && (
            <div role="status" className="mb-5 border border-forest bg-[#eeeae0] px-4 py-3 text-sm font-semibold text-forest">
              {status}
            </div>
          )}

          {/* DASHBOARD VIEW */}
          {view === 'dashboard' && (
            <div className="space-y-7">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-[28px] text-forest sm:text-[34px]">Welcome to SmartHouse Admin</h1>
                  <p className="mt-1 text-sm text-muted">Manage blog publications, structured content, gallery shots, and search engine optimization.</p>
                </div>
                <button type="button" onClick={startNewArticle} className={solid}>+ Write New Article</button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Published Articles', value: data.blogs.length },
                  { label: 'Categories', value: data.categories.length },
                  { label: 'Gallery Images', value: `${data.gallery.length} (+${totalRelated} hidden)` },
                  { label: 'SEO Configured Pages', value: data.pages.length },
                ].map((m) => (
                  <div key={m.label} className="border border-rule bg-white p-5">
                    <p className={eyebrow}>{m.label}</p>
                    <p className="mt-2 font-display text-[28px] text-forest">{m.value}</p>
                  </div>
                ))}
              </div>

              <div className="border border-rule bg-white">
                <div className="flex items-center justify-between border-b border-rule px-5 py-4">
                  <h2 className="font-display text-[20px] text-forest">Recent Blog Articles</h2>
                  <button type="button" onClick={() => setView('blogs')} className="text-sm font-semibold text-forest underline">View All Articles →</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-rule bg-ivory text-xs uppercase text-muted">
                      <tr>
                        <th className="px-5 py-3">Title</th>
                        <th className="px-5 py-3">Category</th>
                        <th className="px-5 py-3">Date</th>
                        <th className="px-5 py-3">Read Time</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rule">
                      {data.blogs.slice(0, 6).map((b) => (
                        <tr key={b.id} className="hover:bg-ivory/60">
                          <td className="px-5 py-3 font-semibold text-forest">{b.title}</td>
                          <td className="px-5 py-3 text-muted">{b.category}</td>
                          <td className="px-5 py-3 text-muted">{b.date}</td>
                          <td className="px-5 py-3 text-muted">{b.time} min</td>
                          <td className="px-5 py-3 text-right">
                            <div className="inline-flex gap-2">
                              <button type="button" onClick={() => startEditArticle(b)} className="border border-rule px-3 py-1 text-xs font-semibold text-forest hover:bg-ivory">
                                Edit Content &amp; SEO
                              </button>
                              <Link href={`/blog/${categorySlug(b.category)}/${b.id}`} className="border border-rule px-3 py-1 text-xs font-semibold text-muted hover:text-forest">
                                View
                              </Link>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* BLOG ARTICLES LIST VIEW */}
          {view === 'blogs' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-[28px] text-forest">Blog Articles</h1>
                  <p className="text-sm text-muted">Showing {filteredBlogs.length} of {data.blogs.length} articles</p>
                </div>
                <button type="button" onClick={startNewArticle} className={solid}>+ Write New Article</button>
              </div>

              <div className="flex flex-wrap items-center gap-3 border border-rule bg-white p-4">
                <input
                  type="search"
                  value={blogSearch}
                  onChange={(e) => setBlogSearch(e.target.value)}
                  placeholder="Search articles by title or slug..."
                  className="min-h-10 min-w-[240px] flex-1 border border-rule bg-ivory px-3 text-sm"
                />
                <select
                  value={blogCatFilter}
                  onChange={(e) => setBlogCatFilter(e.target.value)}
                  className="min-h-10 border border-rule bg-ivory px-3 text-sm"
                >
                  <option value="All Categories">All Categories</option>
                  {data.categories.map((c) => <option key={c.slug} value={c.label}>{c.label}</option>)}
                </select>
                <button type="button" onClick={() => setView('categories')} className="border border-rule bg-ivory px-3.5 py-2 text-xs font-semibold text-forest hover:border-beige">
                  Manage Categories
                </button>
              </div>

              <div className="overflow-x-auto border border-rule bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-rule bg-ivory text-xs uppercase text-muted">
                    <tr>
                      <th className="px-5 py-3">Title &amp; URL Slug</th>
                      <th className="px-5 py-3">Category</th>
                      <th className="px-5 py-3">Author</th>
                      <th className="px-5 py-3">SEO Health</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule">
                    {filteredBlogs.map((b) => {
                      const seoOk = Boolean((b.seo?.seoTitle || b.title) && (b.seo?.seoDescription || b.intro))
                      return (
                        <tr key={b.id} className="hover:bg-ivory/60">
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-forest">{b.title}</p>
                            <p className="text-xs text-muted">/blog/{categorySlug(b.category)}/{b.id}</p>
                          </td>
                          <td className="px-5 py-3.5 text-muted">{b.category}</td>
                          <td className="px-5 py-3.5 text-muted">{b.author}</td>
                          <td className="px-5 py-3.5">
                            <span className={`inline-block px-2 py-0.5 text-xs font-semibold ${seoOk ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
                              {seoOk ? '✔ Optimized' : 'Needs SEO'} · {b.seo?.schemaType || 'BlogPosting'}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex gap-2">
                              <button type="button" onClick={() => startEditArticle(b)} className="border border-rule px-3 py-1 text-xs font-semibold text-forest hover:bg-ivory">
                                Edit Content &amp; SEO
                              </button>
                              <Link href={`/blog/${categorySlug(b.category)}/${b.id}`} className="border border-rule px-3 py-1 text-xs font-semibold text-muted hover:text-forest">
                                View Live
                              </Link>
                              <button type="button" onClick={() => handleDeleteBlog(b.id)} className="border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50">
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4-SECTION BLOG CREATE / EDIT SCREEN */}
          {view === 'editor' && (
            <form onSubmit={handleSaveBlog} className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border border-rule bg-white p-4 sm:px-6">
                <div>
                  <button type="button" onClick={() => setView('blogs')} className="text-xs font-semibold text-forest hover:underline">
                    ← Back to Articles List
                  </button>
                  <h1 className="mt-1 font-display text-[26px] text-forest">
                    {editingBlogId ? `Edit Article: ${blogForm.title}` : 'Create New Blog Article'}
                  </h1>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setView('blogs')} className="border border-rule px-4 py-2.5 text-sm font-semibold text-muted hover:text-forest">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving} className={solid}>
                    {saving ? 'Saving...' : 'Save Article & SEO'}
                  </button>
                </div>
              </div>

              {/* SECTION 1: BASIC ARTICLE INFORMATION */}
              <section className="border border-rule bg-white p-6">
                <h2 className="border-b border-rule pb-3 font-display text-[21px] text-forest">1. Basic Article Information</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Article Title *</label>
                    <input
                      required
                      value={blogForm.title}
                      onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                      placeholder="e.g., How to Remodel a Small Kitchen on a Budget"
                      className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">URL Slug *</label>
                    <input
                      value={blogForm.id}
                      onChange={(e) => setBlogForm({ ...blogForm, id: e.target.value })}
                      placeholder="auto-generated-from-title"
                      className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm"
                    />
                    <p className="mt-1 text-xs text-muted">Live URL: <code>/blog/{previewCatSlug}/{previewSlug}</code> (Category: <code>/category/{previewCatSlug}</code>)</p>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Subtitle / Excerpt *</label>
                    <textarea
                      required
                      rows={2}
                      value={blogForm.intro}
                      onChange={(e) => setBlogForm({ ...blogForm, intro: e.target.value })}
                      className="w-full border border-rule bg-ivory p-3 text-sm"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="text-xs font-semibold uppercase text-forest">Category</label>
                      <button type="button" onClick={() => setView('categories')} className="text-xs font-semibold text-forest underline">
                        + Add / Manage Categories
                      </button>
                    </div>
                    <select
                      value={blogForm.category}
                      onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                      className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm"
                    >
                      {data.categories.map((c) => <option key={c.slug} value={c.label}>{c.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Room</label>
                    <input value={blogForm.room} onChange={(e) => setBlogForm({ ...blogForm, room: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Read Time (minutes)</label>
                    <input type="number" min={1} value={blogForm.time} onChange={(e) => setBlogForm({ ...blogForm, time: Number(e.target.value) || 5 })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Publish Date</label>
                    <input value={blogForm.date} onChange={(e) => setBlogForm({ ...blogForm, date: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="text-xs font-semibold uppercase text-forest">Modified / Updated Date</label>
                      <button
                        type="button"
                        onClick={() =>
                          setBlogForm({
                            ...blogForm,
                            updatedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                          })
                        }
                        className="text-xs font-semibold text-forest underline"
                      >
                        Set to Today
                      </button>
                    </div>
                    <input value={blogForm.updatedDate || ''} onChange={(e) => setBlogForm({ ...blogForm, updatedDate: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="flex items-center gap-2 text-sm font-semibold text-forest">
                      <input type="checkbox" checked={Boolean(blogForm.featured)} onChange={(e) => setBlogForm({ ...blogForm, featured: e.target.checked })} />
                      Featured Post on Blog Home
                    </label>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Article Tags</label>
                    <div className="flex gap-2">
                      <input
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            const t = tagInput.trim()
                            if (t) {
                              setBlogForm({ ...blogForm, tags: [...(blogForm.tags || []), t] })
                              setTagInput('')
                            }
                          }
                        }}
                        placeholder="Add tag (e.g., Kitchen, Budget DIY)"
                        className="min-h-10 flex-1 border border-rule bg-ivory px-3 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const t = tagInput.trim()
                          if (t) {
                            setBlogForm({ ...blogForm, tags: [...(blogForm.tags || []), t] })
                            setTagInput('')
                          }
                        }}
                        className="border border-forest bg-forest px-4 text-xs font-semibold text-white"
                      >
                        + Add Tag
                      </button>
                    </div>
                    {(blogForm.tags || []).length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(blogForm.tags || []).map((tag, i) => (
                          <span key={`${tag}-${i}`} className="inline-flex items-center gap-1.5 border border-rule bg-[#eeeae0] px-2.5 py-1 text-xs font-semibold text-forest">
                            # {tag}
                            <button type="button" onClick={() => setBlogForm({ ...blogForm, tags: (blogForm.tags || []).filter((_, idx) => idx !== i) })} className="text-red-700">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* SECTION 2: BLOG ARTICLE BODY & CONTENT (4 MODES) */}
              <section className="border border-rule bg-white p-6">
                <h2 className="border-b border-rule pb-3 font-display text-[21px] text-forest">2. Blog Article Body &amp; Content</h2>
                <p className="mt-2 text-xs text-muted">
                  Powered by CKEditor 5 — format headings (H2/H3/H4), tables, blockquotes, links, or switch to HTML / Sections Builder / Live Preview.
                </p>

                <div className="mt-4 flex flex-wrap gap-2 border-b border-rule pb-3">
                  {(
                    [
                      { id: 'visual', label: 'Full Article Editor' },
                      { id: 'html', label: '</> Direct Code / HTML Mode' },
                      { id: 'sections', label: `Sections Builder (${(blogForm.sections || []).length})` },
                      { id: 'preview', label: 'Live Article Preview' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setEditorMode(m.id)}
                      className={`border px-3.5 py-2 text-xs font-semibold transition-colors ${
                        editorMode === m.id ? 'border-forest bg-forest text-white' : 'border-rule bg-ivory text-forest hover:border-beige'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {editorMode === 'visual' && (
                  <div className="mt-4">
                    <RichTextEditor
                      value={blogForm.bodyHtml || ''}
                      onChange={(html) => setBlogForm((prev) => ({ ...prev, bodyHtml: html }))}
                    />
                  </div>
                )}

                {editorMode === 'html' && (
                  <div className="mt-4 space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setBlogForm({
                            ...blogForm,
                            bodyHtml:
                              '<h2>Project Overview</h2>\n<p>Explain the goal, budget, and timeline.</p>\n<h3>Tools &amp; Materials</h3>\n<ul>\n  <li>Item 1</li>\n  <li>Item 2</li>\n</ul>',
                          })
                        }
                        className="border border-rule bg-ivory px-3 py-1.5 text-xs font-semibold text-forest"
                      >
                        Load Template
                      </button>
                      <button
                        type="button"
                        onClick={() => setBlogForm({ ...blogForm, bodyHtml: (blogForm.bodyHtml || '').replace(/\s+/g, ' ').trim() })}
                        className="border border-rule bg-ivory px-3 py-1.5 text-xs font-semibold text-forest"
                      >
                        Clean Spaces
                      </button>
                      <button type="button" onClick={() => setEditorMode('preview')} className="border border-rule bg-ivory px-3 py-1.5 text-xs font-semibold text-forest">
                        Preview Output
                      </button>
                    </div>
                    <textarea
                      rows={12}
                      value={blogForm.bodyHtml || ''}
                      onChange={(e) => setBlogForm({ ...blogForm, bodyHtml: e.target.value })}
                      className="w-full border border-rule bg-ivory p-4 font-mono text-xs text-charcoal"
                    />
                  </div>
                )}

                {editorMode === 'sections' && (
                  <div className="mt-4 space-y-4">
                    {(blogForm.sections || []).map((sec, idx) => (
                      <div key={idx} className="space-y-3 border border-rule bg-ivory p-4">
                        <div className="flex items-center justify-between">
                          <span className={eyebrow}>Section {idx + 1}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setBlogForm({
                                ...blogForm,
                                sections: (blogForm.sections || []).filter((_, i) => i !== idx),
                              })
                            }
                            className="text-xs font-semibold text-red-700 underline"
                          >
                            Remove Section
                          </button>
                        </div>
                        <input
                          value={sec.heading}
                          onChange={(e) => {
                            const next = [...(blogForm.sections || [])]
                            next[idx] = { ...sec, heading: e.target.value }
                            setBlogForm({ ...blogForm, sections: next })
                          }}
                          placeholder="Section Heading"
                          className="min-h-10 w-full border border-rule bg-white px-3 text-sm"
                        />
                        <textarea
                          rows={3}
                          value={sec.paragraphs}
                          onChange={(e) => {
                            const next = [...(blogForm.sections || [])]
                            next[idx] = { ...sec, paragraphs: e.target.value }
                            setBlogForm({ ...blogForm, sections: next })
                          }}
                          placeholder="Paragraphs..."
                          className="w-full border border-rule bg-white p-3 text-sm"
                        />
                        <div className="grid gap-3 sm:grid-cols-2">
                          <input
                            value={sec.takeaway || ''}
                            onChange={(e) => {
                              const next = [...(blogForm.sections || [])]
                              next[idx] = { ...sec, takeaway: e.target.value }
                              setBlogForm({ ...blogForm, sections: next })
                            }}
                            placeholder="Key Takeaway Box (Optional)"
                            className="min-h-10 w-full border border-rule bg-white px-3 text-sm"
                          />
                          <input
                            value={sec.quote || ''}
                            onChange={(e) => {
                              const next = [...(blogForm.sections || [])]
                              next[idx] = { ...sec, quote: e.target.value }
                              setBlogForm({ ...blogForm, sections: next })
                            }}
                            placeholder="Callout Quote (Optional)"
                            className="min-h-10 w-full border border-rule bg-white px-3 text-sm"
                          />
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setBlogForm({
                          ...blogForm,
                          sections: [...(blogForm.sections || []), { heading: '', paragraphs: '', takeaway: '', quote: '' }],
                        })
                      }
                      className="border border-forest bg-forest px-4 py-2 text-xs font-semibold text-white"
                    >
                      + Add Section
                    </button>
                  </div>
                )}

                {editorMode === 'preview' && (
                  <div className="mt-4 border border-rule bg-ivory p-6">
                    <p className={eyebrow}>{blogForm.category} · {blogForm.time} min read</p>
                    <h3 className="mt-2 font-display text-[28px] text-forest">{blogForm.title || 'Article Title Preview'}</h3>
                    <p className="mt-2 text-sm text-muted">{blogForm.intro}</p>
                    <div
                      className="mt-5 space-y-3 text-sm leading-7 text-charcoal [&_h2]:mt-5 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:text-forest [&_h3]:mt-4 [&_h3]:font-display [&_h3]:text-xl [&_h3]:text-forest [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6"
                      dangerouslySetInnerHTML={{ __html: blogForm.bodyHtml || '' }}
                    />
                  </div>
                )}

                <div className="mt-3 flex flex-wrap gap-4 border-t border-rule pt-3 text-xs text-muted">
                  <span>Word Count: <strong className="text-forest">{wordCount}</strong></span>
                  <span>Headings Detected: <strong className="text-forest">{headingCount}</strong></span>
                  <span>Content Images: <strong className="text-forest">{contentImages.length}</strong></span>
                </div>

                {contentImages.length > 0 && (
                  <div className="mt-4 border border-rule bg-[#fbfaf7] p-4">
                    <p className={eyebrow}>Content Images — Alt Tags ({contentImages.length})</p>
                    <p className="mt-1 text-xs text-muted">
                      Set SEO alt text for each image inserted inside your article content.
                    </p>
                    <div className="mt-3 space-y-3">
                      {contentImages.map((img, i) => (
                        <div key={`${img.index}-${img.src}`} className="flex flex-col gap-3 border border-rule bg-white p-3 sm:flex-row sm:items-center">
                          <img
                            src={img.src}
                            alt={img.alt || `Content image ${i + 1}`}
                            className="h-16 w-24 shrink-0 border border-rule bg-[#eeeae0] object-cover"
                          />
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <p className="truncate text-xs font-semibold text-forest">
                              Image #{i + 1} · <span className="font-normal text-muted">{img.src}</span>
                            </p>
                            <input
                              type="text"
                              value={img.alt}
                              onChange={(e) =>
                                setBlogForm((prev) => ({
                                  ...prev,
                                  bodyHtml: updateContentImageAlt(prev.bodyHtml || '', img.index, e.target.value),
                                }))
                              }
                              placeholder={`Enter alt tag for image #${i + 1} (e.g. Modern kitchen island with pendant lights)`}
                              className="min-h-10 w-full border border-rule bg-ivory px-3 text-sm"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-4">
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Quick Step-by-Step Tips (one per line)</label>
                  <textarea
                    rows={3}
                    value={blogForm.tips.join('\n')}
                    onChange={(e) => setBlogForm({ ...blogForm, tips: e.target.value.split('\n') })}
                    className="w-full border border-rule bg-ivory p-3 text-sm"
                  />
                </div>

                <div className="mt-6 border-t border-rule pt-5">
                  <p className={eyebrow}>Bottom CTA Strip (Shown at Bottom of Blog Detail Page)</p>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold uppercase text-forest">Strip Title</label>
                      <input
                        value={blogForm.ctaStrip?.title || ''}
                        onChange={(e) => setBlogForm({ ...blogForm, ctaStrip: { ...blogForm.ctaStrip, title: e.target.value } })}
                        placeholder="Ready to Start Your Next Home Project?"
                        className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold uppercase text-forest">Strip Description / Content</label>
                      <textarea
                        rows={2}
                        value={blogForm.ctaStrip?.description || ''}
                        onChange={(e) => setBlogForm({ ...blogForm, ctaStrip: { ...blogForm.ctaStrip, description: e.target.value } })}
                        placeholder="Explore more practical DIY guides, renovation tips, and room-by-room inspiration."
                        className="w-full border border-rule bg-ivory p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold uppercase text-forest">CTA Button Text</label>
                      <input
                        value={blogForm.ctaStrip?.buttonText || ''}
                        onChange={(e) => setBlogForm({ ...blogForm, ctaStrip: { ...blogForm.ctaStrip, buttonText: e.target.value } })}
                        placeholder="Explore All Guides"
                        className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold uppercase text-forest">CTA Button Link</label>
                      <input
                        value={blogForm.ctaStrip?.buttonLink || ''}
                        onChange={(e) => setBlogForm({ ...blogForm, ctaStrip: { ...blogForm.ctaStrip, buttonLink: e.target.value } })}
                        placeholder="/category/all or https://..."
                        className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* SECTION 3: AUTHOR & FEATURED MEDIA */}
              <section className="border border-rule bg-white p-6">
                <h2 className="border-b border-rule pb-3 font-display text-[21px] text-forest">3. Author &amp; Featured Media</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Author Name</label>
                    <input value={blogForm.author} onChange={(e) => setBlogForm({ ...blogForm, author: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Author Role / Title</label>
                    <input value={blogForm.authorRole || ''} onChange={(e) => setBlogForm({ ...blogForm, authorRole: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Featured Hero Image URL / Key</label>
                    <div className="flex gap-2">
                      <input value={blogForm.image} onChange={(e) => setBlogForm({ ...blogForm, image: e.target.value })} className="min-h-11 flex-1 border border-rule bg-ivory px-3 text-sm" />
                      <label className="inline-flex cursor-pointer items-center border border-forest bg-forest px-3 text-xs font-semibold text-white">
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageFileUpload(e.target.files?.[0], (url) => setBlogForm((prev) => ({ ...prev, image: url })))}
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Image Alt Text (SEO &amp; Accessibility)</label>
                    <input value={blogForm.imageAlt || ''} onChange={(e) => setBlogForm({ ...blogForm, imageAlt: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Image Caption</label>
                    <input value={blogForm.imageCaption || ''} onChange={(e) => setBlogForm({ ...blogForm, imageCaption: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <p className="mb-2 text-xs font-semibold uppercase text-muted">Hero Image Visual Preview</p>
                    <img src={previewHeroSrc} alt={blogForm.imageAlt || blogForm.title} className="h-[200px] w-full max-w-[420px] border border-rule object-cover" />
                  </div>
                </div>
              </section>

              {/* SECTION 4: ARTICLE SEO & SEARCH ENGINE OPTIMIZATION */}
              <section className="border border-rule bg-white p-6">
                <h2 className="border-b border-rule pb-3 font-display text-[21px] text-forest">4. Article SEO &amp; Search Engine Optimization</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Robots Meta Tag</label>
                    <select
                      value={blogForm.seo?.robots || 'index, follow'}
                      onChange={(e) => setBlogForm({ ...blogForm, seo: { ...blogForm.seo, robots: e.target.value, noIndex: e.target.value.startsWith('noindex') } })}
                      className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm"
                    >
                      <option value="index, follow">index, follow</option>
                      <option value="noindex, follow">noindex, follow</option>
                      <option value="index, nofollow">index, nofollow</option>
                      <option value="noindex, nofollow">noindex, nofollow</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold uppercase text-forest">
                      Multiple Schemas (Active in &lt;head&gt;) — Select one or more
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {blogSchemaOptions.map((opt) => {
                        const selectedList = blogForm.seo?.schemaTypes?.length
                          ? blogForm.seo.schemaTypes
                          : [blogForm.seo?.schemaType || 'BlogPosting']
                        const active = selectedList.includes(opt)
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              const next = active
                                ? selectedList.filter((s) => s !== opt)
                                : [...selectedList, opt]
                              setBlogForm({
                                ...blogForm,
                                seo: {
                                  ...blogForm.seo,
                                  schemaTypes: next.length ? next : ['BlogPosting'],
                                  schemaType: (next[0] || 'BlogPosting') as NonNullable<CmsBlog['seo']>['schemaType'],
                                },
                              })
                            }}
                            className={`border px-3 py-1.5 text-xs font-semibold transition-colors ${
                              active ? 'border-forest bg-forest text-white' : 'border-rule bg-ivory text-forest hover:border-beige'
                            }`}
                          >
                            {active ? '✓ ' : '+ '}
                            {opt}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">
                      SEO Meta Title ({(blogForm.seo?.seoTitle || '').length} / 60 chars)
                    </label>
                    <input value={blogForm.seo?.seoTitle || ''} onChange={(e) => setBlogForm({ ...blogForm, seo: { ...blogForm.seo, seoTitle: e.target.value } })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">
                      SEO Meta Description ({(blogForm.seo?.seoDescription || '').length} / 160 chars)
                    </label>
                    <textarea rows={2} value={blogForm.seo?.seoDescription || ''} onChange={(e) => setBlogForm({ ...blogForm, seo: { ...blogForm.seo, seoDescription: e.target.value } })} className="w-full border border-rule bg-ivory p-3 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">
                      SEO Keywords (Comma-Separated: keyword 1, keyword 2, ...)
                    </label>
                    <input
                      value={blogForm.seo?.seoKeywords || ''}
                      onChange={(e) => setBlogForm({ ...blogForm, seo: { ...blogForm.seo, seoKeywords: e.target.value } })}
                      placeholder="kitchen remodel, budget diy, home improvement"
                      className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm"
                    />
                    {(blogForm.seo?.seoKeywords || '').trim() && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {(blogForm.seo?.seoKeywords || '')
                          .split(',')
                          .map((k) => k.trim())
                          .filter(Boolean)
                          .map((kw, idx) => (
                            <span key={`${kw}-${idx}`} className="border border-rule bg-[#eeeae0] px-2 py-0.5 text-xs font-medium text-forest">
                              {kw}
                            </span>
                          ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Canonical URL Override</label>
                    <input value={blogForm.seo?.canonicalUrl || ''} onChange={(e) => setBlogForm({ ...blogForm, seo: { ...blogForm.seo, canonicalUrl: e.target.value } })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">OpenGraph Title ({(blogForm.seo?.ogTitle || '').length} / 65)</label>
                    <input value={blogForm.seo?.ogTitle || ''} onChange={(e) => setBlogForm({ ...blogForm, seo: { ...blogForm.seo, ogTitle: e.target.value } })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Social Share Image (OG:Image)</label>
                    <input value={blogForm.seo?.ogImage || ''} onChange={(e) => setBlogForm({ ...blogForm, seo: { ...blogForm.seo, ogImage: e.target.value } })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">OpenGraph Description ({(blogForm.seo?.ogDescription || '').length} / 155)</label>
                    <textarea rows={2} value={blogForm.seo?.ogDescription || ''} onChange={(e) => setBlogForm({ ...blogForm, seo: { ...blogForm.seo, ogDescription: e.target.value } })} className="w-full border border-rule bg-ivory p-3 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <div className="mb-1 flex items-center justify-between">
                      <label className="text-xs font-semibold uppercase text-forest">Custom Schema JSON-LD (Optional Override)</label>
                      <span className={`text-xs font-semibold ${customJsonValid ? 'text-emerald-700' : 'text-red-700'}`}>
                        {customJsonValid ? 'Valid JSON' : 'Invalid JSON'}
                      </span>
                    </div>
                    <textarea rows={4} value={blogForm.seo?.customSchema || ''} onChange={(e) => setBlogForm({ ...blogForm, seo: { ...blogForm.seo, customSchema: e.target.value } })} placeholder='{"@context":"https://schema.org","@type":"BlogPosting",...}' className="w-full border border-rule bg-ivory p-3 font-mono text-xs" />
                  </div>
                  <div className="sm:col-span-2 space-y-2 border-t border-rule pt-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold uppercase text-forest">Additional JSON-LD Schema Blocks</label>
                      <button
                        type="button"
                        onClick={() =>
                          setBlogForm({
                            ...blogForm,
                            seo: {
                              ...blogForm.seo,
                              extraSchemas: [...(blogForm.seo?.extraSchemas || []), '{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[]}'],
                            },
                          })
                        }
                        className="border border-forest bg-forest px-3 py-1 text-xs font-semibold text-white"
                      >
                        + Add Schema Block
                      </button>
                    </div>
                    {(blogForm.seo?.extraSchemas || []).map((block, idx) => (
                      <div key={idx} className="space-y-1 border border-rule bg-ivory p-2.5">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-forest">Extra Schema #{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setBlogForm({
                                ...blogForm,
                                seo: {
                                  ...blogForm.seo,
                                  extraSchemas: (blogForm.seo?.extraSchemas || []).filter((_, i) => i !== idx),
                                },
                              })
                            }
                            className="font-semibold text-red-700 underline"
                          >
                            Remove
                          </button>
                        </div>
                        <textarea
                          rows={3}
                          value={block}
                          onChange={(e) => {
                            const next = [...(blogForm.seo?.extraSchemas || [])]
                            next[idx] = e.target.value
                            setBlogForm({ ...blogForm, seo: { ...blogForm.seo, extraSchemas: next } })
                          }}
                          className="w-full border border-rule bg-white p-2 font-mono text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Real-Time Google & Social Previews */}
                <div className="mt-6 grid gap-5 border-t border-rule pt-5 lg:grid-cols-2">
                  <div className="border border-rule bg-ivory p-4">
                    <p className={eyebrow}>Real-Time Google Search Result Preview</p>
                    <p className="mt-2 text-xs text-emerald-800">smarthouserenovate.com › blog › {previewSlug}</p>
                    <p className="mt-1 text-lg font-medium text-[#1a0dab]">{blogForm.seo?.seoTitle || blogForm.title || 'Article Title Preview'}</p>
                    <p className="mt-1 text-xs leading-5 text-muted">{blogForm.seo?.seoDescription || blogForm.intro || 'Meta description preview will appear here...'}</p>
                  </div>
                  <div className="border border-rule bg-ivory p-4">
                    <p className={eyebrow}>Social Media Card Preview (OG)</p>
                    <div className="mt-2 overflow-hidden border border-rule bg-white">
                      <img src={blogForm.seo?.ogImage || previewHeroSrc} alt="" className="h-[110px] w-full object-cover" />
                      <div className="p-3">
                        <p className="text-[11px] uppercase text-muted">smarthouserenovate.com</p>
                        <p className="font-semibold text-forest">{blogForm.seo?.ogTitle || blogForm.title || 'Social Share Title'}</p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-muted">{blogForm.seo?.ogDescription || blogForm.intro}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <div className="flex justify-end gap-3 border border-rule bg-white p-4">
                <button type="button" onClick={() => setView('blogs')} className="border border-rule px-5 py-2.5 text-sm font-semibold text-muted hover:text-forest">Cancel</button>
                <button type="submit" disabled={saving} className={solid}>{saving ? 'Saving...' : 'Save Article & SEO'}</button>
              </div>
            </form>
          )}

          {/* CATEGORIES CRUD VIEW */}
          {view === 'categories' && (
            <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
              <form onSubmit={handleSaveCategory} className="space-y-4 border border-rule bg-white p-6">
                <h2 className="font-display text-[24px] text-forest">{editingCatSlug ? 'Edit Category' : 'Add Category'}</h2>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Category Name *</label>
                  <input required value={catForm.label} onChange={(e) => setCatForm({ ...catForm, label: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Slug</label>
                    <input value={catForm.slug} onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })} placeholder="auto-from-name" className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Icon</label>
                    <select value={catForm.icon} onChange={(e) => setCatForm({ ...catForm, icon: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm">
                      <option value="diy">DIY Tools</option>
                      <option value="renovation">Renovation</option>
                      <option value="kitchen">Kitchen</option>
                      <option value="decor">Decor</option>
                      <option value="improvement">Improvement</option>
                      <option value="smart">Smart Home</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Category SEO Title</label>
                  <input value={catForm.seoTitle || ''} onChange={(e) => setCatForm({ ...catForm, seoTitle: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Category SEO Description</label>
                  <textarea rows={2} value={catForm.seoDescription || ''} onChange={(e) => setCatForm({ ...catForm, seoDescription: e.target.value })} className="w-full border border-rule bg-ivory p-3 text-sm" />
                </div>
                <button type="submit" disabled={saving} className={solid}>{editingCatSlug ? 'Update Category' : 'Add Category'}</button>
              </form>

              <div className="space-y-3">
                <h2 className="font-display text-[22px] text-forest">Categories ({data.categories.length})</h2>
                {data.categories.map((c) => (
                  <div key={c.slug} className="flex items-center justify-between gap-3 border border-rule bg-white p-4">
                    <div>
                      <p className="font-display text-[19px] text-forest">{c.label}</p>
                      <p className="text-xs text-muted">/category/{c.slug}</p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => { setEditingCatSlug(c.slug); setCatForm(c) }} className="border border-rule px-3 py-1.5 text-xs font-semibold text-forest hover:bg-ivory">Edit</button>
                      <button type="button" onClick={() => handleDeleteCategory(c.slug)} className="border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GALLERY & HIDDEN RELATED SHOTS VIEW */}
          {view === 'gallery' && (
            <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
              <form onSubmit={handleSaveGallery} className="space-y-4 border border-rule bg-white p-6">
                <div className="flex items-center justify-between border-b border-rule pb-3">
                  <h2 className="font-display text-[24px] text-forest">{editingGalId ? 'Edit Gallery Image' : 'Add Gallery Image'}</h2>
                  {editingGalId && (
                    <button type="button" onClick={() => { setEditingGalId(null); setGalForm(emptyGallery(data.categories[0]?.label)) }} className="text-xs font-semibold text-muted underline">+ New Image</button>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Main Image URL *</label>
                  <div className="flex gap-2">
                    <input required value={galForm.src} onChange={(e) => setGalForm({ ...galForm, src: e.target.value })} placeholder="https://... or /editorial/kitchen.webp" className="min-h-11 flex-1 border border-rule bg-ivory px-3 text-sm" />
                    <label className="inline-flex cursor-pointer items-center border border-forest bg-forest px-3 text-xs font-semibold text-white">
                      Upload
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageFileUpload(e.target.files?.[0], (url) => setGalForm((prev) => ({ ...prev, src: url })))} />
                    </label>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Category</label>
                    <select value={galForm.category} onChange={(e) => setGalForm({ ...galForm, category: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm">
                      {data.categories.map((c) => <option key={c.slug} value={c.label}>{c.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Room</label>
                    <input value={galForm.room} onChange={(e) => setGalForm({ ...galForm, room: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Alt / Description</label>
                  <input value={galForm.alt} onChange={(e) => setGalForm({ ...galForm, alt: e.target.value })} placeholder="Modern kitchen island with pendant lights" className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                </div>

                <div className="border-t border-rule pt-4">
                  <p className={eyebrow}>Related Shots (Hidden from Outer Grid)</p>
                  <p className="mt-1 text-xs text-muted">
                    Add as many related image URLs as you want. These stay hidden from the main Gallery grid and only appear inside the lightbox Related Shots panel.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <input
                      value={newRelatedUrl}
                      onChange={(e) => setNewRelatedUrl(e.target.value)}
                      placeholder="Paste related image URL (https://...)"
                      className="min-h-10 min-w-[200px] flex-1 border border-rule bg-ivory px-3 text-sm"
                    />
                    <button type="button" onClick={handleAddRelatedUrl} className="border border-forest bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-deep">
                      + Add Shot
                    </button>
                    <label className="inline-flex cursor-pointer items-center border border-forest bg-white px-3 py-2 text-xs font-semibold text-forest hover:bg-ivory">
                      Upload Shots
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          void handleMultiRelatedUpload(e.target.files)
                          e.target.value = ''
                        }}
                      />
                    </label>
                  </div>
                  {(galForm.relatedImages || []).length > 0 && (
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {(galForm.relatedImages || []).map((url, idx) => (
                        <div key={`${url}-${idx}`} className="relative border border-rule bg-[#eeeae0]">
                          <img src={url} alt="" className="aspect-[1.3] w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setGalForm((prev) => ({ ...prev, relatedImages: (prev.relatedImages || []).filter((_, i) => i !== idx) }))}
                            aria-label="Remove related image"
                            className="absolute top-1 right-1 grid size-6 place-items-center bg-ivory text-xs font-bold text-red-700"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button type="submit" disabled={saving} className={solid}>{editingGalId ? 'Update Gallery Item' : 'Add to Gallery'}</button>
              </form>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-[22px] text-forest">Gallery Items ({data.gallery.length})</h2>
                  <Link href="/gallery" className="text-xs font-semibold text-forest underline">View Gallery ↗</Link>
                </div>
                <div className="grid max-h-[760px] gap-3 overflow-auto pr-1 sm:grid-cols-2">
                  {data.gallery.map((item) => (
                    <div key={item.id} className="flex flex-col border border-rule bg-white p-3">
                      <img src={item.src} alt={item.alt} className="aspect-[1.4] w-full object-cover" />
                      <p className={`${eyebrow} mt-2`}>{item.category}</p>
                      <p className="text-xs text-muted">{item.room} · {(item.relatedImages || []).length} hidden related shots</p>
                      <div className="mt-2 flex gap-2">
                        <button type="button" onClick={() => { setEditingGalId(item.id); setGalForm(item) }} className="flex-1 border border-rule py-1.5 text-xs font-semibold text-forest hover:bg-ivory">Edit</button>
                        <button type="button" onClick={() => handleDeleteGallery(item.id)} className="border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* GLOBAL SITE SEO VIEW */}
          {view === 'global-seo' && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                saveCms({ ...data, globalSeo }, 'Global Site SEO settings saved')
              }}
              className="max-w-[820px] space-y-5 border border-rule bg-white p-6"
            >
              <h2 className="font-display text-[26px] text-forest">Global Site SEO Defaults</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Site Name</label>
                  <input value={globalSeo.siteName} onChange={(e) => updateGlobalSeo({ siteName: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Title Template</label>
                  <input value={globalSeo.titleTemplate} onChange={(e) => updateGlobalSeo({ titleTemplate: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Default Meta Title</label>
                  <input value={globalSeo.defaultTitle} onChange={(e) => updateGlobalSeo({ defaultTitle: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Default Meta Description</label>
                  <textarea rows={2} value={globalSeo.defaultDescription} onChange={(e) => updateGlobalSeo({ defaultDescription: e.target.value })} className="w-full border border-rule bg-ivory p-3 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Canonical Base URL</label>
                  <input value={globalSeo.baseUrl} onChange={(e) => updateGlobalSeo({ baseUrl: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Default OG Image URL</label>
                  <input value={globalSeo.defaultOgImage} onChange={(e) => updateGlobalSeo({ defaultOgImage: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Google Search Console Code</label>
                  <input value={globalSeo.gscCode} onChange={(e) => updateGlobalSeo({ gscCode: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">GA4 Measurement ID</label>
                  <input value={globalSeo.ga4Id} onChange={(e) => updateGlobalSeo({ ga4Id: e.target.value })} placeholder="G-XXXXXXXXXX" className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                </div>
              </div>
              <button type="submit" disabled={saving} className={solid}>{saving ? 'Saving...' : 'Save Global SEO Settings'}</button>
            </form>
          )}

          {/* PAGE-BY-PAGE SEO & SCHEMA VIEW */}
          {view === 'page-seo' && currentPage && (
            <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr]">
              <div className="space-y-2">
                <h2 className="font-display text-[22px] text-forest">Select Page</h2>
                {data.pages.map((p) => (
                  <button
                    key={p.path}
                    type="button"
                    onClick={() => setSelectedPagePath(p.path)}
                    className={`flex w-full items-center justify-between border p-4 text-left ${
                      p.path === currentPage.path ? 'border-forest bg-forest text-white' : 'border-rule bg-white text-forest hover:border-beige'
                    }`}
                  >
                    <span>
                      <span className="block font-semibold">{p.label}</span>
                      <span className={`text-xs ${p.path === currentPage.path ? 'text-white/80' : 'text-muted'}`}>{p.path} · {p.schemaType}</span>
                    </span>
                    <Icon name="arrow" size={16} />
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  saveCms(data, `SEO & Schema updated for ${currentPage.label}`)
                }}
                className="space-y-4 border border-rule bg-white p-6"
              >
                <h2 className="font-display text-[24px] text-forest">{currentPage.label} — SEO &amp; Schema</h2>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Meta Title ({currentPage.title.length}/60)</label>
                  <input value={currentPage.title} onChange={(e) => updateCurrentPage({ title: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Meta Description ({currentPage.description.length}/160)</label>
                  <textarea rows={3} value={currentPage.description} onChange={(e) => updateCurrentPage({ description: e.target.value })} className="w-full border border-rule bg-ivory p-3 text-sm" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold uppercase text-forest">Multiple Page Schema Types</label>
                    <div className="flex flex-wrap gap-2">
                      {pageSchemaOptions.map((opt) => {
                        const selected = currentPage.schemaTypes?.length ? currentPage.schemaTypes : [currentPage.schemaType]
                        const active = selected.includes(opt)
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              const next = active ? selected.filter((s) => s !== opt) : [...selected, opt]
                              updateCurrentPage({
                                schemaTypes: next.length ? next : ['WebPage'],
                                schemaType: next[0] || 'WebPage',
                              })
                            }}
                            className={`border px-3 py-1.5 text-xs font-semibold ${
                              active ? 'border-forest bg-forest text-white' : 'border-rule bg-ivory text-forest'
                            }`}
                          >
                            {active ? '✓ ' : '+ '}
                            {opt}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Keywords (Comma-Separated)</label>
                    <input value={currentPage.keywords} onChange={(e) => updateCurrentPage({ keywords: e.target.value })} placeholder="home improvement, diy, renovation" className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                    {currentPage.keywords.trim() && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {currentPage.keywords.split(',').map((k) => k.trim()).filter(Boolean).map((kw, idx) => (
                          <span key={`${kw}-${idx}`} className="border border-rule bg-[#eeeae0] px-2 py-0.5 text-xs font-medium text-forest">{kw}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-forest">Canonical URL</label>
                    <input value={currentPage.canonicalUrl} onChange={(e) => updateCurrentPage({ canonicalUrl: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="flex items-center gap-2 text-xs font-semibold text-forest">
                      <input type="checkbox" checked={currentPage.noIndex} onChange={(e) => updateCurrentPage({ noIndex: e.target.checked })} />
                      NoIndex this page
                    </label>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">JSON-LD Page Schema</label>
                  <textarea rows={8} value={currentPage.customSchema} onChange={(e) => updateCurrentPage({ customSchema: e.target.value })} className="w-full border border-rule bg-ivory p-3 font-mono text-xs" />
                </div>
                <button type="submit" disabled={saving} className={solid}>{saving ? 'Saving...' : 'Save Page SEO & Schema'}</button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
