import fs from 'node:fs'
import path from 'node:path'
import { NextResponse } from 'next/server'
import { verifyAdminSession } from '@/lib/auth'
import { getPool } from '@/lib/db'

export const dynamic = 'force-dynamic'

const ALLOWED_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif', '.svg'])

const MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
}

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
    const mimeType = file.type || MIME_BY_EXT[ext] || 'image/png'
    const baseName =
      path
        .basename(file.name, originalExt)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 48) || 'image'

    const fileName = `${Date.now()}-${baseName}${ext}`
    const buffer = Buffer.from(await file.arrayBuffer())

    // Persist in MySQL so images survive all Hostinger redeploys
    const pool = getPool()
    await pool.query(
      'CREATE TABLE IF NOT EXISTS shr_uploads (filename VARCHAR(255) PRIMARY KEY, mime_type VARCHAR(100) NOT NULL, data LONGBLOB NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)',
    )
    await pool.query(
      'INSERT INTO shr_uploads (filename, mime_type, data) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE mime_type = VALUES(mime_type), data = VALUES(data)',
      [fileName, mimeType, buffer],
    )

    // Also cache on disk when writable
    try {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads')
      fs.mkdirSync(uploadDir, { recursive: true })
      fs.writeFileSync(path.join(uploadDir, fileName), buffer)
    } catch {
      // Disk write is optional since MySQL holds the source of truth
    }

    return NextResponse.json({ ok: true, url: `/api/uploads/${fileName}` })
  } catch (err) {
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status: 500 })
  }
}
