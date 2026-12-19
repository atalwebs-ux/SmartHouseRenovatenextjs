'use client'

import Link from 'next/link'
import { useEffect, useState, type FormEvent } from 'react'
import type { CmsBlog, CmsCategory, CmsData, CmsGalleryItem, PageSeoConfig } from '@/lib/cms'
import { categorySlug } from '@/data/articles'
import { Brand, Icon } from '@/components/SiteShell'
import { eyebrow, solid, wrap } from '@/components/styles'

type Tab = 'blogs' | 'categories' | 'gallery' | 'pages'

const emptyBlog = (defaultCat: string): CmsBlog => ({
  id: '',
  title: '',
  category: defaultCat || 'DIY Projects',
  room: 'Living Room',
  image: 'living',
  time: 5,
  reads: 0,
  author: 'Clara Bennett',
  date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  intro: '',
  tips: [''],
  body: '',
  seo: {
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
    canonicalUrl: '',
    ogTitle: '',
    ogDescription: '',
    ogImage: '',
    noIndex: false,
    schemaType: 'BlogPosting',
    customSchema: '',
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

export default function AdminClient({ initialData }: { initialData: CmsData }) {
  const [authed, setAuthed] = useState(false)
  const [pass, setPass] = useState('')
  const [authError, setAuthError] = useState('')
  const [tab, setTab] = useState<Tab>('blogs')
  const [data, setData] = useState<CmsData>(initialData)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')

  // Blog editor state
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null)
  const [blogForm, setBlogForm] = useState<CmsBlog>(() => emptyBlog(initialData.categories[0]?.label))

  // Category editor state
  const [editingCatSlug, setEditingCatSlug] = useState<string | null>(null)
  const [catForm, setCatForm] = useState<CmsCategory>(emptyCategory)

  // Gallery editor state
  const [editingGalId, setEditingGalId] = useState<string | null>(null)
  const [galForm, setGalForm] = useState<CmsGalleryItem>(() => emptyGallery(initialData.categories[0]?.label))
  const [newRelatedUrl, setNewRelatedUrl] = useState('')

  // Page SEO editor state
  const [selectedPagePath, setSelectedPagePath] = useState<string>(initialData.pages[0]?.path || '/')

  useEffect(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem('shr_admin') === '1') {
      setAuthed(true)
    }
  }, [])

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

  const handleLogin = (e: FormEvent) => {
    e.preventDefault()
    if (pass === 'admin123' || pass === 'smarthouse') {
      sessionStorage.setItem('shr_admin', '1')
      setAuthed(true)
      setAuthError('')
    } else {
      setAuthError('Invalid passcode. Use admin123 for demo access.')
    }
  }

  // Blog handlers
  const handleSaveBlog = async (e: FormEvent) => {
    e.preventDefault()
    const slugId = (blogForm.id || categorySlug(blogForm.title) || `post-${Date.now()}`).trim()
    const cleanBlog: CmsBlog = {
      ...blogForm,
      id: slugId,
      tips: blogForm.tips.map((t) => t.trim()).filter(Boolean),
    }
    const exists = data.blogs.some((b) => b.id === (editingBlogId ?? slugId))
    const blogs = exists
      ? data.blogs.map((b) => (b.id === (editingBlogId ?? slugId) ? cleanBlog : b))
      : [cleanBlog, ...data.blogs]
    await saveCms({ ...data, blogs }, `Blog "${cleanBlog.title}" saved`)
    setEditingBlogId(null)
    setBlogForm(emptyBlog(data.categories[0]?.label))
  }

  const handleDeleteBlog = async (id: string) => {
    const blogs = data.blogs.filter((b) => b.id !== id)
    await saveCms({ ...data, blogs }, 'Blog deleted')
  }

  // Category handlers
  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault()
    const slug = (catForm.slug || categorySlug(catForm.label)).trim()
    const cleanCat: CmsCategory = {
      ...catForm,
      nav: catForm.nav || catForm.label,
      slug,
    }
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
    setGalForm((prev) => ({
      ...prev,
      relatedImages: [...(prev.relatedImages || []), trimmed],
    }))
    setNewRelatedUrl('')
  }

  const handleRemoveRelatedUrl = (idx: number) => {
    setGalForm((prev) => ({
      ...prev,
      relatedImages: (prev.relatedImages || []).filter((_, i) => i !== idx),
    }))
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

  // Page SEO & Schema handler
  const currentPage = data.pages.find((p) => p.path === selectedPagePath) || data.pages[0]
  const updateCurrentPage = (patch: Partial<PageSeoConfig>) => {
    const pages = data.pages.map((p) => (p.path === currentPage.path ? { ...p, ...patch } : p))
    setData((prev) => ({ ...prev, pages }))
  }

  if (!authed) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-ivory px-5">
        <div className="w-full max-w-[440px] border border-rule bg-white p-7 sm:p-9">
          <Brand />
          <p className={`${eyebrow} mt-6`}>CMS &amp; SEO Control</p>
          <h1 className="mt-2 font-display text-[28px] text-forest">Admin Sign In</h1>
          <p className="mt-2 text-sm text-muted">Enter passcode (<code className="bg-[#eeeae0] px-1.5 py-0.5 text-forest">admin123</code>) to manage blogs, categories, gallery, SEO, and schema.</p>
          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-pass" className="mb-1.5 block text-sm font-semibold text-forest">Passcode</label>
              <input
                id="admin-pass"
                type="password"
                required
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                placeholder="admin123"
                className="min-h-12 w-full border border-rule bg-ivory px-4 text-sm text-charcoal"
              />
            </div>
            {authError && <p className="text-sm text-red-700">{authError}</p>}
            <button type="submit" className={`${solid} w-full`}>Sign In to Admin <Icon name="arrow" size={18} /></button>
          </form>
          <Link href="/" className="mt-5 inline-block text-sm font-semibold text-forest underline">← Back to Home</Link>
        </div>
      </div>
    )
  }

  const totalRelated = data.gallery.reduce((acc, item) => acc + (item.relatedImages?.length || 0), 0)

  return (
    <div className="min-h-screen bg-ivory">
      <header className="border-b border-rule bg-white">
        <div className={`${wrap} flex min-h-[72px] flex-wrap items-center justify-between gap-4 py-3`}>
          <div className="flex items-center gap-4">
            <Brand />
            <span className="border border-rule bg-[#eeeae0] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-forest">
              Admin CMS
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/" className="border border-rule px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-forest hover:bg-ivory">
              View Site ↗
            </Link>
            <button
              type="button"
              onClick={() => { sessionStorage.removeItem('shr_admin'); setAuthed(false) }}
              className="border border-rule px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted hover:text-forest"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className={`${wrap} py-8 sm:py-10`}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total Blogs', value: data.blogs.length },
            { label: 'Categories', value: data.categories.length },
            { label: 'Gallery Images', value: `${data.gallery.length} (+${totalRelated} hidden related)` },
            { label: 'Page Schemas', value: data.pages.length },
          ].map((stat) => (
            <div key={stat.label} className="border border-rule bg-white p-5">
              <p className={eyebrow}>{stat.label}</p>
              <p className="mt-2 font-display text-[26px] text-forest">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'blogs', label: 'Blogs & Blog SEO' },
                { id: 'categories', label: 'Categories CRUD' },
                { id: 'gallery', label: 'Gallery & Related Shots' },
                { id: 'pages', label: 'Page SEO & Schema' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                  tab === t.id ? 'border-forest bg-forest text-white' : 'border-rule bg-white text-forest hover:border-beige'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          {status && <p role="status" className="text-sm font-semibold text-forest">{status}</p>}
        </div>

        {tab === 'blogs' && (
          <div className="mt-7 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <form onSubmit={handleSaveBlog} className="space-y-4 border border-rule bg-white p-6">
              <div className="flex items-center justify-between border-b border-rule pb-3">
                <h2 className="font-display text-[24px] text-forest">{editingBlogId ? 'Edit Blog & SEO' : 'Add New Blog'}</h2>
                {editingBlogId && (
                  <button
                    type="button"
                    onClick={() => { setEditingBlogId(null); setBlogForm(emptyBlog(data.categories[0]?.label)) }}
                    className="text-xs font-semibold text-muted underline"
                  >
                    + New Blog
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Title *</label>
                  <input required value={blogForm.title} onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Slug / ID</label>
                  <input value={blogForm.id} onChange={(e) => setBlogForm({ ...blogForm, id: e.target.value })} placeholder="auto-from-title" className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Category</label>
                  <select value={blogForm.category} onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm">
                    {data.categories.map((c) => <option key={c.slug} value={c.label}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Room</label>
                  <input value={blogForm.room} onChange={(e) => setBlogForm({ ...blogForm, room: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Author</label>
                  <input value={blogForm.author} onChange={(e) => setBlogForm({ ...blogForm, author: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Image URL or Key</label>
                  <input value={blogForm.image} onChange={(e) => setBlogForm({ ...blogForm, image: e.target.value })} placeholder="kitchen, living, or https://..." className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-forest">Short Intro / Excerpt *</label>
                <textarea required rows={2} value={blogForm.intro} onChange={(e) => setBlogForm({ ...blogForm, intro: e.target.value })} className="w-full border border-rule bg-ivory p-3 text-sm" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-forest">Step-by-Step Tips (one per line)</label>
                <textarea
                  rows={4}
                  value={blogForm.tips.join('\n')}
                  onChange={(e) => setBlogForm({ ...blogForm, tips: e.target.value.split('\n') })}
                  className="w-full border border-rule bg-ivory p-3 text-sm"
                />
              </div>

              <div className="border-t border-rule pt-4">
                <p className={eyebrow}>Blog SEO &amp; Schema (JSON-LD)</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-forest">Meta Title ({(blogForm.seo?.seoTitle || '').length}/60)</label>
                    <input value={blogForm.seo?.seoTitle || ''} onChange={(e) => setBlogForm({ ...blogForm, seo: { ...blogForm.seo, seoTitle: e.target.value } })} className="min-h-10 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-forest">Schema Type</label>
                    <select
                      value={blogForm.seo?.schemaType || 'BlogPosting'}
                      onChange={(e) => setBlogForm({ ...blogForm, seo: { ...blogForm.seo, schemaType: e.target.value as 'BlogPosting' | 'Article' | 'HowTo' | 'NewsArticle' } })}
                      className="min-h-10 w-full border border-rule bg-ivory px-3 text-sm"
                    >
                      <option value="BlogPosting">BlogPosting</option>
                      <option value="Article">Article</option>
                      <option value="HowTo">HowTo</option>
                      <option value="NewsArticle">NewsArticle</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-forest">Meta Description ({(blogForm.seo?.seoDescription || '').length}/160)</label>
                    <textarea rows={2} value={blogForm.seo?.seoDescription || ''} onChange={(e) => setBlogForm({ ...blogForm, seo: { ...blogForm.seo, seoDescription: e.target.value } })} className="w-full border border-rule bg-ivory p-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-forest">Focus Keywords</label>
                    <input value={blogForm.seo?.seoKeywords || ''} onChange={(e) => setBlogForm({ ...blogForm, seo: { ...blogForm.seo, seoKeywords: e.target.value } })} className="min-h-10 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-forest">Canonical URL</label>
                    <input value={blogForm.seo?.canonicalUrl || ''} onChange={(e) => setBlogForm({ ...blogForm, seo: { ...blogForm.seo, canonicalUrl: e.target.value } })} className="min-h-10 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-forest">OG Title</label>
                    <input value={blogForm.seo?.ogTitle || ''} onChange={(e) => setBlogForm({ ...blogForm, seo: { ...blogForm.seo, ogTitle: e.target.value } })} className="min-h-10 w-full border border-rule bg-ivory px-3 text-sm" />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="flex items-center gap-2 text-xs font-semibold text-forest">
                      <input type="checkbox" checked={Boolean(blogForm.seo?.noIndex)} onChange={(e) => setBlogForm({ ...blogForm, seo: { ...blogForm.seo, noIndex: e.target.checked } })} />
                      NoIndex (Hide from search engines)
                    </label>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-forest">Custom JSON-LD Blog Schema (Optional override)</label>
                    <textarea rows={3} value={blogForm.seo?.customSchema || ''} onChange={(e) => setBlogForm({ ...blogForm, seo: { ...blogForm.seo, customSchema: e.target.value } })} placeholder='{"@context":"https://schema.org","@type":"BlogPosting",...}' className="w-full border border-rule bg-ivory p-2.5 font-mono text-xs" />
                  </div>
                </div>
              </div>

              <button type="submit" disabled={saving} className={solid}>
                {saving ? 'Saving...' : editingBlogId ? 'Update Blog & SEO' : 'Publish Blog'}
              </button>
            </form>

            <div className="space-y-3">
              <h2 className="font-display text-[22px] text-forest">All Blogs ({data.blogs.length})</h2>
              <div className="max-h-[760px] space-y-2.5 overflow-auto pr-1">
                {data.blogs.map((b) => (
                  <div key={b.id} className="flex items-center justify-between gap-3 border border-rule bg-white p-4">
                    <div className="min-w-0">
                      <p className={eyebrow}>{b.category} · {b.seo?.schemaType || 'BlogPosting'}</p>
                      <p className="truncate font-display text-[18px] text-forest">{b.title}</p>
                      <p className="text-xs text-muted">/blog/{b.id} · {b.author}</p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button type="button" onClick={() => { setEditingBlogId(b.id); setBlogForm(b) }} className="border border-rule px-3 py-1.5 text-xs font-semibold text-forest hover:bg-ivory">Edit</button>
                      <button type="button" onClick={() => handleDeleteBlog(b.id)} className="border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'categories' && (
          <div className="mt-7 grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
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
              <button type="submit" disabled={saving} className={solid}>
                {editingCatSlug ? 'Update Category' : 'Add Category'}
              </button>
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

        {tab === 'gallery' && (
          <div className="mt-7 grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
            <form onSubmit={handleSaveGallery} className="space-y-4 border border-rule bg-white p-6">
              <div className="flex items-center justify-between border-b border-rule pb-3">
                <h2 className="font-display text-[24px] text-forest">{editingGalId ? 'Edit Gallery Image' : 'Add Gallery Image'}</h2>
                {editingGalId && (
                  <button type="button" onClick={() => { setEditingGalId(null); setGalForm(emptyGallery(data.categories[0]?.label)) }} className="text-xs font-semibold text-muted underline">+ New Image</button>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-forest">Main Image URL *</label>
                <input required value={galForm.src} onChange={(e) => setGalForm({ ...galForm, src: e.target.value })} placeholder="https://... or /editorial/kitchen.webp" className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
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
                  Add as many related image URLs as you want. These will NOT appear on the main Gallery page—only inside the lightbox Related Shots panel when someone clicks this image.
                </p>
                <div className="mt-3 flex gap-2">
                  <input
                    value={newRelatedUrl}
                    onChange={(e) => setNewRelatedUrl(e.target.value)}
                    placeholder="Paste related image URL (https://...)"
                    className="min-h-10 flex-1 border border-rule bg-ivory px-3 text-sm"
                  />
                  <button type="button" onClick={handleAddRelatedUrl} className="border border-forest bg-forest px-4 text-xs font-semibold text-white hover:bg-deep">
                    + Add Shot
                  </button>
                </div>
                {(galForm.relatedImages || []).length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {(galForm.relatedImages || []).map((url, idx) => (
                      <div key={`${url}-${idx}`} className="relative border border-rule bg-[#eeeae0]">
                        <img src={url} alt="" className="aspect-[1.3] w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveRelatedUrl(idx)}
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

              <button type="submit" disabled={saving} className={solid}>
                {editingGalId ? 'Update Gallery Item' : 'Add to Gallery'}
              </button>
            </form>

            <div className="space-y-3">
              <h2 className="font-display text-[22px] text-forest">Gallery Items ({data.gallery.length})</h2>
              <div className="grid max-h-[760px] gap-3 overflow-auto pr-1 sm:grid-cols-2">
                {data.gallery.map((item) => (
                  <div key={item.id} className="flex flex-col border border-rule bg-white p-3">
                    <img src={item.src} alt={item.alt} className="aspect-[1.4] w-full object-cover" />
                    <p className={`${eyebrow} mt-2`}>{item.category}</p>
                    <p className="text-xs text-muted">
                      {item.room} · {(item.relatedImages || []).length} hidden related shots
                    </p>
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

        {tab === 'pages' && currentPage && (
          <div className="mt-7 grid gap-8 lg:grid-cols-[0.75fr_1.25fr]">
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
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Keywords</label>
                  <input value={currentPage.keywords} onChange={(e) => updateCurrentPage({ keywords: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Canonical URL</label>
                  <input value={currentPage.canonicalUrl} onChange={(e) => updateCurrentPage({ canonicalUrl: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-forest">Page Schema Type</label>
                  <select value={currentPage.schemaType} onChange={(e) => updateCurrentPage({ schemaType: e.target.value })} className="min-h-11 w-full border border-rule bg-ivory px-3 text-sm">
                    <option value="WebSite">WebSite</option>
                    <option value="WebPage">WebPage</option>
                    <option value="ImageGallery">ImageGallery</option>
                    <option value="AboutPage">AboutPage</option>
                    <option value="ContactPage">ContactPage</option>
                    <option value="Organization">Organization</option>
                  </select>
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
              <button type="submit" disabled={saving} className={solid}>
                {saving ? 'Saving...' : 'Save Page SEO & Schema'}
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  )
}
