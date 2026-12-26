import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Malicious scanner and exploit probes to block immediately at the edge
const BLOCKED_SCANNER_PATHS = [
  '/.env',
  '/.git',
  '/wp-admin',
  '/wp-login',
  '/wp-includes',
  '/phpmyadmin',
  '/pma',
  '/xmlrpc.php',
  '/.aws',
  '/actuator',
  '/eval-stdin',
  '/console',
  '/autodiscover',
]

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname.toLowerCase()

  // 1. Block common exploit and scanner probes
  for (const blocked of BLOCKED_SCANNER_PATHS) {
    if (pathname.startsWith(blocked)) {
      return new NextResponse('Not Found', { status: 404 })
    }
  }

  // 2. Enforce HTTPS in production behind reverse proxies (e.g., Vercel), skipping local loopback
  //    and strictly allowlisting trusted production hosts to prevent Host-header open redirects.
  if (process.env.NODE_ENV === 'production') {
    const forwardedProto = request.headers.get('x-forwarded-proto')
    const rawHost = (
      request.headers.get('x-forwarded-host') ||
      request.headers.get('host') ||
      request.nextUrl.host
    )
      .split(',')[0]
      .trim()
      .toLowerCase()
    const isLocalhost =
      rawHost.startsWith('localhost') ||
      rawHost.startsWith('127.0.0.1') ||
      rawHost.startsWith('[::1]')

    let configuredSiteHost = ''
    if (process.env.NEXT_PUBLIC_SITE_URL) {
      try {
        configuredSiteHost = new URL(process.env.NEXT_PUBLIC_SITE_URL).host.toLowerCase()
      } catch {
        configuredSiteHost = ''
      }
    }

    const isTrustedProdHost =
      rawHost === 'jehooooo.vercel.app' ||
      (configuredSiteHost !== '' && rawHost === configuredSiteHost) ||
      /^[a-z0-9-]+\.vercel\.app$/.test(rawHost)

    if (
      !isLocalhost &&
      isTrustedProdHost &&
      forwardedProto &&
      forwardedProto.toLowerCase() === 'http'
    ) {
      const httpsUrl = new URL(
        request.nextUrl.pathname + request.nextUrl.search,
        `https://${rawHost}`,
      )
      return NextResponse.redirect(httpsUrl, 308)
    }
  }

  // 3. Pass request and inject hardened security headers
  const response = NextResponse.next()

  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'SAMEORIGIN')
  response.headers.set('X-XSS-Protection', '0')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), screen-wake-lock=()',
  )
  response.headers.set(
    'Strict-Transport-Security',
    'max-age=63072000; includeSubDomains; preload',
  )
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups')

  // 4. Prevent caching & cross-origin reads of sensitive admin & private conversation API responses
  if (
    pathname.startsWith('/api/admin') ||
    pathname.startsWith('/api/conversations') ||
    pathname.startsWith('/api/process-data') ||
    pathname.startsWith('/api/db-check')
  ) {
    response.headers.set('Cache-Control', 'no-store, private, max-age=0')
    response.headers.set('Pragma', 'no-cache')
    response.headers.set('Cross-Origin-Resource-Policy', 'same-origin')
    response.headers.set('Vary', 'Sec-Fetch-Dest, Sec-Fetch-Mode, Sec-Fetch-Site')
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for static files:
     * - _next/static (static chunks)
     * - _next/image (image optimization files)
     * - favicon.ico
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
