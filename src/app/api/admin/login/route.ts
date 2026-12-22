import { NextResponse } from 'next/server'
import { ADMIN_COOKIE_NAME, signSessionToken, verifyCredentials } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { username?: string; password?: string }
    const username = String(body.username || '')
    const password = String(body.password || '')

    if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD) {
      return NextResponse.json(
        { ok: false, error: 'ADMIN_USERNAME / ADMIN_PASSWORD not configured in environment.' },
        { status: 500 },
      )
    }

    if (!verifyCredentials(username, password)) {
      return NextResponse.json({ ok: false, error: 'Invalid username or password.' }, { status: 401 })
    }

    const token = signSessionToken(username.trim())
    const res = NextResponse.json({ ok: true })
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7,
    })
    return res
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 })
  }
}
