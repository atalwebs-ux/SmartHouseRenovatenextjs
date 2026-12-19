import { NextResponse } from 'next/server'
import { readCmsData, writeCmsData, type CmsData } from '@/lib/cms'

export const dynamic = 'force-dynamic'

export async function GET() {
  const data = readCmsData()
  return NextResponse.json(data)
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as Partial<CmsData>
    const current = readCmsData()
    const next: CmsData = {
      blogs: Array.isArray(body.blogs) ? body.blogs : current.blogs,
      categories: Array.isArray(body.categories) ? body.categories : current.categories,
      gallery: Array.isArray(body.gallery) ? body.gallery : current.gallery,
      pages: Array.isArray(body.pages) ? body.pages : current.pages,
      globalSeo: body.globalSeo ?? current.globalSeo,
    }
    const saved = writeCmsData(next)
    return NextResponse.json({ ok: true, persisted: saved, data: next })
  } catch (err) {
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status: 400 })
  }
}
