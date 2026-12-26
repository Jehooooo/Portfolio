import { verifyAdminMutationAuth } from '@/lib/admin-auth'
import { getDatabase } from '@/lib/mongodb'
import { trimApiResponse, validateRequestHeaders, readJsonBody } from '@/lib/security'
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter'
import { ObjectId, Filter } from 'mongodb'

export const dynamic = 'force-dynamic'

const ALLOWED_CATEGORIES = new Set([
  'skills',
  'personal',
  'education',
  'projects',
  'experience',
  'career',
  'preferences',
  'interests',
  'other',
])

const MAX_BATCH_IDS = 200

interface KnowledgeDoc {
  _id: ObjectId
  category: string
  information: string
  status: string
  confidence?: number
  updated_at: string
}

/**
 * POST /api/admin/knowledge/auto-moderate
 * Performs automated or batch approval/rejection of knowledge items
 */
export async function POST(request: Request) {
  const clientIp = getClientIp(request)
  const rateLimit = checkRateLimit(`admin-auto-mod:${clientIp}`, 30, 60 * 1000)
  if (!rateLimit.allowed) {
    return Response.json(
      trimApiResponse({ error: 'Too many requests. Please slow down.' }),
      { status: 429, headers: { 'Retry-After': String(rateLimit.resetTime) } },
    )
  }

  const headerCheck = validateRequestHeaders(request, 64 * 1024)
  if (!headerCheck.valid) {
    return Response.json(
      trimApiResponse({ error: headerCheck.error }),
      { status: headerCheck.status || 400 },
    )
  }

  const auth = await verifyAdminMutationAuth(request)
  if (!auth.authorized) {
    return Response.json(
      trimApiResponse({
        error: auth.csrfError
          ? 'Forbidden: Invalid request origin.'
          : 'Unauthorized: Admin access required.',
      }),
      { status: auth.csrfError ? 403 : 401 },
    )
  }

  const db = await getDatabase()
  if (!db) {
    return Response.json(
      trimApiResponse({ error: 'Database unavailable.' }),
      { status: 503 },
    )
  }

  try {
    const parsedBody = await readJsonBody<Record<string, unknown>>(request, 64 * 1024)
    if (!parsedBody.valid) {
      return Response.json(
        trimApiResponse({ error: parsedBody.error }),
        { status: parsedBody.status },
      )
    }
    const body = parsedBody.data

    const action = String(body.action || 'auto_threshold')
    const knowColl = db.collection<KnowledgeDoc>('knowledge')
    const nowIso = new Date().toISOString()

    // Validate optional category against explicit allowlist
    let validatedCategory: string | undefined
    if (body.category !== undefined && body.category !== null && body.category !== '' && body.category !== 'all') {
      const catStr = String(body.category).trim().toLowerCase()
      if (!ALLOWED_CATEGORIES.has(catStr)) {
        return Response.json(
          trimApiResponse({ error: 'Invalid category filter.' }),
          { status: 400 },
        )
      }
      validatedCategory = catStr
    }

    // 1. Bulk Update specific IDs
    if (action === 'batch_status') {
      const rawIds = body.ids
      const newStatus = String(body.status || '').trim()

      if (!Array.isArray(rawIds) || rawIds.length === 0) {
        return Response.json(
          trimApiResponse({ error: 'Array of item IDs is required.' }),
          { status: 400 },
        )
      }

      if (rawIds.length > MAX_BATCH_IDS) {
        return Response.json(
          trimApiResponse({ error: `Batch updates are limited to at most ${MAX_BATCH_IDS} items per request.` }),
          { status: 400 },
        )
      }

      if (!['approved', 'rejected', 'pending_review'].includes(newStatus)) {
        return Response.json(
          trimApiResponse({ error: 'Status must be approved, rejected, or pending_review.' }),
          { status: 400 },
        )
      }

      const validObjectIds = rawIds
        .filter((id) => typeof id === 'string' && ObjectId.isValid(id))
        .map((id) => new ObjectId(id as string))

      if (validObjectIds.length === 0) {
        return Response.json(
          trimApiResponse({ error: 'No valid ObjectIds provided.' }),
          { status: 400 },
        )
      }

      const updateRes = await knowColl.updateMany(
        { _id: { $in: validObjectIds } },
        {
          $set: {
            status: newStatus,
            updated_at: nowIso,
          },
        },
      )

      return Response.json(
        trimApiResponse({
          success: true,
          action: 'batch_status',
          matchedCount: updateRes.matchedCount,
          modifiedCount: updateRes.modifiedCount,
          status: newStatus,
          message: `Successfully updated ${updateRes.modifiedCount} items to "${newStatus}".`,
        }),
      )
    }

    // 2. Automated threshold moderation
    if (action === 'auto_threshold') {
      const minConfidence =
        typeof body.minConfidence === 'number' && Number.isFinite(body.minConfidence)
          ? Math.max(0, Math.min(1, body.minConfidence))
          : 0.85
      const rejectBelow =
        typeof body.rejectBelow === 'number' && Number.isFinite(body.rejectBelow)
          ? Math.max(0, Math.min(1, body.rejectBelow))
          : undefined

      // Auto-approve items meeting minConfidence
      const approveFilter: Filter<KnowledgeDoc> = {
        status: 'pending_review',
        confidence: { $gte: minConfidence },
      }
      if (validatedCategory) {
        approveFilter.category = validatedCategory
      }

      const approveRes = await knowColl.updateMany(approveFilter, {
        $set: {
          status: 'approved',
          updated_at: nowIso,
        },
      })

      let rejectRes = { matchedCount: 0, modifiedCount: 0 }
      if (rejectBelow !== undefined && rejectBelow > 0) {
        const rejectFilter: Filter<KnowledgeDoc> = {
          status: 'pending_review',
          confidence: { $lt: rejectBelow },
        }
        if (validatedCategory) {
          rejectFilter.category = validatedCategory
        }

        rejectRes = await knowColl.updateMany(rejectFilter, {
          $set: {
            status: 'rejected',
            updated_at: nowIso,
          },
        })
      }

      return Response.json(
        trimApiResponse({
          success: true,
          action: 'auto_threshold',
          approvedCount: approveRes.modifiedCount,
          rejectedCount: rejectRes.modifiedCount,
          minConfidence,
          rejectBelow,
          message: `Automation complete: ${approveRes.modifiedCount} approved (≥ ${Math.round(
            minConfidence * 100,
          )}%)${
            rejectBelow !== undefined
              ? `, ${rejectRes.modifiedCount} rejected (< ${Math.round(rejectBelow * 100)}%)`
              : ''
          }.`,
        }),
      )
    }

    // 3. Approve All or Reject All Filtered
    if (action === 'approve_all' || action === 'reject_all') {
      const targetStatus = action === 'approve_all' ? 'approved' : 'rejected'

      const filter: Filter<KnowledgeDoc> = {
        status: 'pending_review',
      }
      if (validatedCategory) {
        filter.category = validatedCategory
      }

      const updateRes = await knowColl.updateMany(filter, {
        $set: {
          status: targetStatus,
          updated_at: nowIso,
        },
      })

      return Response.json(
        trimApiResponse({
          success: true,
          action,
          modifiedCount: updateRes.modifiedCount,
          message: `Successfully marked ${updateRes.modifiedCount} pending items as "${targetStatus}".`,
        }),
      )
    }

    return Response.json(
      trimApiResponse({ error: 'Unknown automation action.' }),
      { status: 400 },
    )
  } catch (error) {
    console.error('[AutoModerate] Error:', error)
    return Response.json(
      trimApiResponse({
        error: 'Auto-moderation failed due to an unexpected server error.',
      }),
      { status: 500 },
    )
  }
}
