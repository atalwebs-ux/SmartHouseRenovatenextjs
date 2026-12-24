import fs from 'node:fs'
import path from 'node:path'
import type { RowDataPacket } from 'mysql2'
import { NextResponse } from 'next/server'
import { getPool } from '@/lib/db'

export const dynamic = 'force-dynamic'

const MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params
  const safeName = path.basename(filename)
  if (!safeName || safeName !== filename) {
    return new NextResponse('Not found', { status: 404 })
  }

  // 1. Serve from local disk if present
  try {
    const filePath = path.join(process.cwd(), 'public', 'uploads', safeName)
    if (fs.existsSync(filePath)) {
      const buf = fs.readFileSync(filePath)
      const ext = path.extname(safeName).toLowerCase()
      return new NextResponse(buf, {
        status: 200,
        headers: {
          'Content-Type': MIME_BY_EXT[ext] || 'application/octet-stream',
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      })
    }
  } catch {
    // Fall through to MySQL
  }

  // 2. Serve from MySQL shr_uploads (survives redeploys)
  try {
    const pool = getPool()
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT mime_type, data FROM shr_uploads WHERE filename = ? LIMIT 1',
      [safeName],
    )
    if (!rows.length || !rows[0].data) {
      return new NextResponse('Not found', { status: 404 })
    }
    const buf = Buffer.isBuffer(rows[0].data) ? rows[0].data : Buffer.from(rows[0].data)
    const mime = String(rows[0].mime_type || 'image/png')
    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': mime,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch {
    return new NextResponse('Not found', { status: 404 })
  }
}
