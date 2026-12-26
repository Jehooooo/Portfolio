import { cookies } from 'next/headers'
import { verifyAdminAuth } from '@/lib/admin-auth'
import {
  ADMIN_SESSION_TTL_MS,
  trimApiResponse,
  timingSafeCompare,
  createAdminSessionToken,
  validateRequestHeaders,
  readJsonBody,
  verifySameOrigin,
} from '@/lib/security'
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter'

export const dynamic = 'force-dynamic'

/**
 * POST /api/admin/auth
 * Verifies secret with rate limiting and sets an HMAC-signed admin_session cookie
 */
export async function POST(request: Request) {
  try {
    // 1. Validate headers & enforce actual UTF-8 payload limit (16 KB max)
    const headerCheck = validateRequestHeaders(request, 16 * 1024)
    if (!headerCheck.valid) {
      return Response.json(
        trimApiResponse({ error: headerCheck.error }),
        { status: headerCheck.status || 400 },
      )
    }

    // 2. Rate Limiting: Max 5 login attempts per minute per IP
    const clientIp = getClientIp(request)
    const rateLimit = checkRateLimit(`admin-login:${clientIp}`, 5, 60 * 1000)

    if (!rateLimit.allowed) {
      return Response.json(
        trimApiResponse({
          error: `Too many login attempts. Please slow down and try again in ${rateLimit.resetTime}s.`,
        }),
        { status: 429, headers: { 'Retry-After': String(rateLimit.resetTime) } },
      )
    }

    const parsedBody = await readJsonBody<Record<string, unknown>>(request, 16 * 1024)
    if (!parsedBody.valid) {
      return Response.json(
        trimApiResponse({ error: parsedBody.error }),
        { status: parsedBody.status },
      )
    }
    const body = parsedBody.data

    const submitted = String(body.password || body.secret || '').trim()
    const configuredPassword = (process.env.ADMIN_PASSWORD || '').replace(/^["']|["']$/g, '').trim()
    const configuredSecret = (process.env.ADMIN_SECRET || '').replace(/^["']|["']$/g, '').trim()

    if (!configuredPassword && !configuredSecret) {
      console.error('[AdminAuth] Admin authentication secrets are not configured.')
      return Response.json(
        trimApiResponse({
          error: 'Admin authentication is not configured on the server.',
        }),
        { status: 503 },
      )
    }

    // 3. Timing-safe constant-time comparison
    const isValid =
      (configuredPassword && timingSafeCompare(submitted, configuredPassword)) ||
      (configuredSecret && timingSafeCompare(submitted, configuredSecret))

    if (!isValid) {
      return Response.json(
        trimApiResponse({ error: 'Invalid admin credentials.' }),
        { status: 401 },
      )
    }

    // 4. Cryptographically signed HMAC v2 session token with random nonce
    const authKey = configuredSecret || configuredPassword
    const signedSessionToken = createAdminSessionToken(authKey)

    // Set strict HTTP-only session cookie (24h TTL)
    const cookieStore = await cookies()
    cookieStore.set('admin_session', signedSessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: Math.floor(ADMIN_SESSION_TTL_MS / 1000),
    })

    return Response.json(
      trimApiResponse({
        success: true,
        message: 'Authentication successful.',
      }),
    )
  } catch (error) {
    console.error('[AdminAuth] Login error:', error)
    return Response.json(
      trimApiResponse({
        error: 'Authentication failed due to an unexpected error.',
      }),
      { status: 500 },
    )
  }
}

/**
 * GET /api/admin/auth
 * Returns whether current session is authenticated
 */
export async function GET(request: Request) {
  const clientIp = getClientIp(request)
  const rateLimit = checkRateLimit(`admin-auth-check:${clientIp}`, 60, 60 * 1000)
  if (!rateLimit.allowed) {
    return Response.json(
      trimApiResponse({ error: 'Too many status check requests.' }),
      { status: 429, headers: { 'Retry-After': String(rateLimit.resetTime) } },
    )
  }

  const isAuth = await verifyAdminAuth(request)
  return Response.json(
    trimApiResponse({
      authenticated: isAuth,
    }),
  )
}

/**
 * DELETE /api/admin/auth
 * Logs out and clears admin_session cookie (CSRF-protected)
 */
export async function DELETE(request: Request) {
  const clientIp = getClientIp(request)
  const rateLimit = checkRateLimit(`admin-logout:${clientIp}`, 30, 60 * 1000)
  if (!rateLimit.allowed) {
    return Response.json(
      trimApiResponse({ error: 'Too many logout requests.' }),
      { status: 429, headers: { 'Retry-After': String(rateLimit.resetTime) } },
    )
  }

  if (!verifySameOrigin(request)) {
    return Response.json(
      trimApiResponse({ error: 'Forbidden: Invalid request origin.' }),
      { status: 403 },
    )
  }

  const cookieStore = await cookies()
  cookieStore.set('admin_session', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
  })
  return Response.json(
    trimApiResponse({
      success: true,
      message: 'Logged out successfully.',
    }),
    {
      headers: {
        'Clear-Site-Data': '"cookies"',
      },
    },
  )
}
