import { NextResponse } from 'next/server'
import { verifyAdminSession } from '@/lib/auth'
import { readCmsDataAsync, writeCmsDataAsync, type CmsData } from '@/lib/cms'

export const dynamic = 'force-dynamic'

export async function GET() {
  const data = await readCmsDataAsync()
  return NextResponse.json(data)
}

export async function PUT(request: Request) {
  if (!(await verifyAdminSession())) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const body = (await request.json()) as Partial<CmsData>
    const current = await readCmsDataAsync()
    const next: CmsData = {
      blogs: Array.isArray(body.blogs) ? body.blogs : current.blogs,
      categories: Array.isArray(body.categories) ? body.categories : current.categories,
      gallery: Array.isArray(body.gallery) ? body.gallery : current.gallery,
      pages: Array.isArray(body.pages) ? body.pages : current.pages,
      globalSeo: body.globalSeo ?? current.globalSeo,
    }
    const saved = await writeCmsDataAsync(next)
    return NextResponse.json({ ok: true, persisted: saved, data: next })
  } catch (err) {
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status: 400 })
  }
}
