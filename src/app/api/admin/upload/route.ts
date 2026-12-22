import fs from 'node:fs'
import path from 'node:path'
import { NextResponse } from 'next/server'
import { verifyAdminSession } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const ALLOWED_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif', '.svg'])

export async function POST(request: Request) {
  if (!(await verifyAdminSession())) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const formData = await request.formData()
    const file = formData.get('file')
    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, error: 'No file provided' }, { status: 400 })
    }

    const originalExt = path.extname(file.name).toLowerCase()
    const ext = ALLOWED_EXT.has(originalExt) ? originalExt : '.png'
    const baseName = path
      .basename(file.name, originalExt)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 48) || 'image'

    const fileName = `${Date.now()}-${baseName}${ext}`
    const uploadDir = path.join(process.cwd(), 'public', 'uploads')
    fs.mkdirSync(uploadDir, { recursive: true })

    const buffer = Buffer.from(await file.arrayBuffer())
    fs.writeFileSync(path.join(uploadDir, fileName), buffer)

    return NextResponse.json({ ok: true, url: `/uploads/${fileName}` })
  } catch (err) {
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status: 500 })
  }
}
