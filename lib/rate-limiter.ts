/**
 * In-Memory Sliding Window Rate Limiter for Next.js API Routes.
 * Bounded store size prevents memory exhaustion from IP-flood attacks.
 */

interface RateLimitRecord {
  timestamps: number[]
}

const MAX_STORE_KEYS = 10_000
const rateLimitStore = new Map<string, RateLimitRecord>()

// Clean up stale entries every 5 minutes without keeping Node event loop alive
if (typeof setInterval !== 'undefined') {
  const timer = setInterval(() => {
    const now = Date.now()
    for (const [key, record] of rateLimitStore.entries()) {
      record.timestamps = record.timestamps.filter((ts) => now - ts < 15 * 60 * 1000)
      if (record.timestamps.length === 0) {
        rateLimitStore.delete(key)
      }
    }
  }, 5 * 60 * 1000)
  if (typeof timer === 'object' && timer !== null && 'unref' in timer) {
    ;(timer as { unref: () => void }).unref()
  }
}

export function checkRateLimit(
  identifier: string,
  limit: number,
  windowMs: number,
): { allowed: boolean; remaining: number; resetTime: number } {
  const now = Date.now()
  const windowStart = now - windowMs

  let record = rateLimitStore.get(identifier)
  if (!record) {
    // Evict oldest entry if store reaches cap
    if (rateLimitStore.size >= MAX_STORE_KEYS) {
      const oldestKey = rateLimitStore.keys().next().value
      if (oldestKey) rateLimitStore.delete(oldestKey)
    }
    record = { timestamps: [] }
    rateLimitStore.set(identifier, record)
  }

  record.timestamps = record.timestamps.filter((ts) => ts > windowStart)

  if (record.timestamps.length >= limit) {
    const oldestTimestamp = record.timestamps[0]
    const resetTime = Math.ceil((oldestTimestamp + windowMs - now) / 1000)
    return {
      allowed: false,
      remaining: 0,
      resetTime: Math.max(resetTime, 1),
    }
  }

  record.timestamps.push(now)

  return {
    allowed: true,
    remaining: limit - record.timestamps.length,
    resetTime: Math.ceil(windowMs / 1000),
  }
}

/**
 * Extracts client IP preferring edge-injected headers that cannot be spoofed by clients.
 */
export function getClientIp(req: Request): string {
  const vercelIp = req.headers.get('x-vercel-forwarded-for')
  if (vercelIp) {
    return vercelIp.split(',')[0].trim()
  }
  const cfIp = req.headers.get('cf-connecting-ip')
  if (cfIp) {
    return cfIp.trim()
  }
  const realIp = req.headers.get('x-real-ip')
  if (realIp) {
    return realIp.trim()
  }
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  return '127.0.0.1'
}
