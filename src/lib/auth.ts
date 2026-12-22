import crypto from 'node:crypto'
import { cookies } from 'next/headers'

export const ADMIN_COOKIE_NAME = 'shr_admin_session'

function getSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET
  if (secret) return secret
  const user = process.env.ADMIN_USERNAME || ''
  const pass = process.env.ADMIN_PASSWORD || ''
  if (!user || !pass) {
    throw new Error('Admin credentials are not configured in environment variables.')
  }
  return crypto.createHash('sha256').update(`${user}:${pass}:shr-session`).digest('hex')
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

export function verifyCredentials(username: string, password: string): boolean {
  const expectedUser = process.env.ADMIN_USERNAME || ''
  const expectedPass = process.env.ADMIN_PASSWORD || ''
  if (!expectedUser || !expectedPass) return false
  return safeEqual(username.trim(), expectedUser) && safeEqual(password, expectedPass)
}

export function signSessionToken(username: string): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7
  const payload = Buffer.from(JSON.stringify({ u: username, exp })).toString('base64url')
  const sig = crypto.createHmac('sha256', getSecret()).update(payload).digest('base64url')
  return `${payload}.${sig}`
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false
  const parts = token.split('.')
  if (parts.length !== 2) return false
  const [payload, sig] = parts
  const expectedSig = crypto.createHmac('sha256', getSecret()).update(payload).digest('base64url')
  if (!safeEqual(sig, expectedSig)) return false
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { exp?: number }
    return typeof parsed.exp === 'number' && parsed.exp > Date.now()
  } catch {
    return false
  }
}

export async function verifyAdminSession(): Promise<boolean> {
  try {
    const store = await cookies()
    const token = store.get(ADMIN_COOKIE_NAME)?.value
    return verifySessionToken(token)
  } catch {
    return false
  }
}
