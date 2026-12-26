import { ObjectId } from 'mongodb'
import {
  processUnprocessedConversations,
  getProcessingStats,
} from '@/lib/knowledge-processor'
import { getDatabase } from '@/lib/mongodb'
import {
  trimApiResponse,
  timingSafeCompare,
  validateRequestHeaders,
  readJsonBody,
  parsePositiveInt,
} from '@/lib/security'
import { verifyAdminAuth, verifyAdminMutationAuth } from '@/lib/admin-auth'
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter'

export const dynamic = 'force-dynamic'

const ALLOWED_KNOWLEDGE_STATUSES = new Set(['all', 'pending_review', 'approved', 'rejected'])

async function checkAuth(
  req: Request,
  isMutation: boolean,
): Promise<{ authorized: boolean; csrfError?: boolean }> {
  // 1. Check CRON_SECRET for automated background cron triggers (non-cookie programmatic auth)
  const cronSecret = (process.env.CRON_SECRET || '').trim()
  if (cronSecret) {
    const authHeader = req.headers.get('authorization') || ''
    const xCronSecret = req.headers.get('x-cron-secret') || ''
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''
    if (bearerToken && timingSafeCompare(bearerToken, cronSecret)) return { authorized: true }
    if (xCronSecret && timingSafeCompare(xCronSecret, cronSecret)) return { authorized: true }
  }

  // 2. Check Admin auth (enforcing CSRF same-origin check on cookie mutations)
  if (isMutation) {
    const res = await verifyAdminMutationAuth(req)
    return { authorized: res.authorized, csrfError: res.csrfError }
  }

  const isAdmin = await verifyAdminAuth(req)
  return { authorized: isAdmin }
}

/**
 * POST /api/process-data
 * Triggers knowledge extraction on unprocessed chat conversations.
 */
export async function POST(request: Request) {
  const clientIp = getClientIp(request)
  const rateLimit = checkRateLimit(`process-data-post:${clientIp}`, 15, 60 * 1000)
  if (!rateLimit.allowed) {
    return Response.json(
      trimApiResponse({ error: 'Too many processing requests. Please wait.' }),
      { status: 429, headers: { 'Retry-After': String(rateLimit.resetTime) } },
    )
  }

  try {
    const auth = await checkAuth(request, true)
    if (!auth.authorized) {
      return Response.json(
        trimApiResponse({
          error: auth.csrfError
            ? 'Forbidden: Invalid request origin.'
            : 'Forbidden: Valid admin or cron authorization required.',
        }),
        { status: 403 },
      )
    }

    let bodyLimit: number | undefined
    let conversationId: string | undefined

    const contentType = request.headers.get('content-type') || ''
    if (contentType.toLowerCase().includes('application/json')) {
      const headerCheck = validateRequestHeaders(request, 16 * 1024)
      if (!headerCheck.valid) {
        return Response.json(
          trimApiResponse({ error: headerCheck.error }),
          { status: headerCheck.status || 400 },
        )
      }

      const parsedBody = await readJsonBody<Record<string, unknown>>(request, 16 * 1024, {
        optional: true,
      })
      if (!parsedBody.valid) {
        return Response.json(
          trimApiResponse({ error: parsedBody.error }),
          { status: parsedBody.status },
        )
      }

      const body = parsedBody.data
      if (typeof body.limit === 'number' && Number.isFinite(body.limit)) {
        bodyLimit = Math.min(Math.max(Math.trunc(body.limit), 1), 100)
      }
      if (typeof body.conversationId === 'string' && body.conversationId.trim()) {
        conversationId = body.conversationId.trim()
      }
    }

    const url = new URL(request.url)
    const queryLimit = parsePositiveInt(url.searchParams.get('limit'), 50, 1, 100)
    const finalLimit = bodyLimit ?? queryLimit
    const targetConvId = conversationId || url.searchParams.get('conversationId')?.trim() || undefined

    if (targetConvId && !ObjectId.isValid(targetConvId)) {
      return Response.json(
        trimApiResponse({ error: 'Invalid conversationId format.' }),
        { status: 400 },
      )
    }

    const result = await processUnprocessedConversations({
      trigger: 'api',
      limit: finalLimit,
      conversationId: targetConvId,
    })

    return Response.json(trimApiResponse(result))
  } catch (error) {
    console.error('[API process-data] Extraction error:', error)
    return Response.json(
      trimApiResponse({
        error: 'Failed to execute conversation processor.',
      }),
      { status: 500 },
    )
  }
}

/**
 * GET /api/process-data
 * Returns processing pipeline statistics, pending counts, and recent logs (requires admin/cron auth).
 */
export async function GET(request: Request) {
  const clientIp = getClientIp(request)
  const rateLimit = checkRateLimit(`process-data-get:${clientIp}`, 30, 60 * 1000)
  if (!rateLimit.allowed) {
    return Response.json(
      trimApiResponse({ error: 'Too many requests. Please slow down.' }),
      { status: 429, headers: { 'Retry-After': String(rateLimit.resetTime) } },
    )
  }

  try {
    const auth = await checkAuth(request, false)
    if (!auth.authorized) {
      return Response.json(
        trimApiResponse({ error: 'Forbidden: Valid admin or cron authorization required.' }),
        { status: 403 },
      )
    }

    const url = new URL(request.url)
    const action = url.searchParams.get('action')

    // If requested action is list of pending knowledge
    if (action === 'pending' || action === 'knowledge') {
      const db = await getDatabase()
      if (!db) {
        return Response.json(
          trimApiResponse({ error: 'Database unavailable', items: [] }),
          { status: 503 },
        )
      }

      const rawStatus = (url.searchParams.get('status') || 'pending_review').trim()
      const status = ALLOWED_KNOWLEDGE_STATUSES.has(rawStatus) ? rawStatus : 'pending_review'
      const items = await db
        .collection('knowledge')
        .find(status === 'all' ? {} : { status })
        .sort({ created_at: -1 })
        .limit(50)
        .toArray()

      return Response.json(
        trimApiResponse({
          count: items.length,
          items: items.map((item) => ({ ...item, _id: item._id.toString() })),
        }),
      )
    }

    // Default: return processor statistics and audit history
    const stats = await getProcessingStats()
    return Response.json(trimApiResponse(stats))
  } catch (error) {
    console.error('[API process-data] Error fetching stats:', error)
    return Response.json(
      trimApiResponse({
        error: 'Failed to fetch processor status.',
      }),
      { status: 500 },
    )
  }
}
