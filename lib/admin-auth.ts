import { cookies } from 'next/headers'
import { timingSafeCompare, verifyAdminSessionToken, verifySameOrigin } from '@/lib/security'

export type AdminAuthResult = {
  authorized: boolean
  method?: 'header' | 'bearer' | 'cookie'
  csrfError?: boolean
}

function getConfiguredSecrets() {
  const adminSecret = (process.env.ADMIN_SECRET || '').replace(/^["']|["']$/g, '').trim()
  const adminPassword = (process.env.ADMIN_PASSWORD || '').replace(/^["']|["']$/g, '').trim()
  const signingKey = adminSecret || adminPassword
  return { adminSecret, adminPassword, signingKey }
}

/**
 * Verifies admin authentication with strict constant-time comparison & HMAC session verification.
 * - Rejects unconfigured server states (fail-closed in all environments).
 * - Requires cryptographically signed HMAC session tokens for cookies (no raw password cookies).
 */
export async function authenticateAdmin(request: Request): Promise<AdminAuthResult> {
  const { adminSecret, adminPassword, signingKey } = getConfiguredSecrets()
  if (!signingKey) {
    return { authorized: false }
  }

  // 1. Check x-admin-secret header (programmatic API clients)
  const headerSecret =
    request.headers.get('x-admin-secret') || request.headers.get('X-Admin-Secret')
  if (headerSecret) {
    if (adminSecret && timingSafeCompare(headerSecret, adminSecret)) {
      return { authorized: true, method: 'header' }
    }
    if (adminPassword && timingSafeCompare(headerSecret, adminPassword)) {
      return { authorized: true, method: 'header' }
    }
  }

  // 2. Check Authorization Bearer header (programmatic API clients)
  const authHeader = request.headers.get('authorization') || ''
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim()
    if (adminSecret && timingSafeCompare(token, adminSecret)) {
      return { authorized: true, method: 'bearer' }
    }
    if (adminPassword && timingSafeCompare(token, adminPassword)) {
      return { authorized: true, method: 'bearer' }
    }
    if (verifyAdminSessionToken(token, signingKey)) {
      return { authorized: true, method: 'bearer' }
    }
  }

  // 3. Check HttpOnly HMAC-signed admin_session cookie ONLY
  let sessionCookie: string | undefined
  try {
    const cookieStore = await cookies()
    sessionCookie = cookieStore.get('admin_session')?.value
  } catch {
    const rawCookie = request.headers.get('cookie') || ''
    const match = rawCookie.match(/(?:^|;\s*)admin_session=([^;]+)/)
    if (match) {
      sessionCookie = decodeURIComponent(match[1])
    }
  }

  if (sessionCookie) {
    if (verifyAdminSessionToken(sessionCookie, signingKey)) {
      return { authorized: true, method: 'cookie' }
    }
    if (adminSecret && verifyAdminSessionToken(sessionCookie, adminSecret)) {
      return { authorized: true, method: 'cookie' }
    }
    if (adminPassword && verifyAdminSessionToken(sessionCookie, adminPassword)) {
      return { authorized: true, method: 'cookie' }
    }
  }

  return { authorized: false }
}

/**
 * Boolean convenience helper for read-only admin routes.
 */
export async function verifyAdminAuth(request: Request): Promise<boolean> {
  const res = await authenticateAdmin(request)
  return res.authorized
}

/**
 * Enforces admin auth + CSRF same-origin verification on mutating (POST/PATCH/PUT/DELETE) routes
 * whenever authentication is performed via browser cookie.
 */
export async function verifyAdminMutationAuth(request: Request): Promise<AdminAuthResult> {
  const res = await authenticateAdmin(request)
  if (!res.authorized) return res

  if (res.method === 'cookie' && !verifySameOrigin(request)) {
    return { authorized: false, csrfError: true }
  }

  return res
}
