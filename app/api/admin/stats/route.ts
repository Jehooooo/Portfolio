import { verifyAdminAuth } from '@/lib/admin-auth'
import { getDatabase } from '@/lib/mongodb'
import { trimApiResponse } from '@/lib/security'
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const clientIp = getClientIp(request)
  const rateLimit = checkRateLimit(`admin-stats:${clientIp}`, 60, 60 * 1000)
  if (!rateLimit.allowed) {
    return Response.json(
      trimApiResponse({ error: 'Too many requests. Please slow down.' }),
      { status: 429, headers: { 'Retry-After': String(rateLimit.resetTime) } },
    )
  }

  const isAuth = await verifyAdminAuth(request)
  if (!isAuth) {
    return Response.json(
      trimApiResponse({ error: 'Unauthorized: Admin authentication required.' }),
      { status: 401 },
    )
  }

  const db = await getDatabase()
  if (!db) {
    return Response.json(
      trimApiResponse({ error: 'Database connection unavailable.' }),
      { status: 503 },
    )
  }

  try {
    const pingStart = Date.now()
    await db.command({ ping: 1 })
    const dbLatencyMs = Date.now() - pingStart

    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

    const [
      totalConversations,
      messagesToday,
      unprocessedCount,
      pendingFactsCount,
      approvedFactsCount,
      rejectedFactsCount,
      totalVisitorsCount,
      visitorMemoriesCount,
      totalContactMessages,
      unreadContactMessages,
      recentLogs,
    ] = await Promise.all([
      db.collection('conversations').countDocuments({}),
      db.collection('conversations').countDocuments({
        timestamp: { $gte: oneDayAgo },
      }),
      db.collection('conversations').countDocuments({
        $or: [
          { processing_status: 'pending' },
          { processing_status: { $exists: false }, processed: false },
        ],
      }),
      db.collection('knowledge').countDocuments({ status: 'pending_review' }),
      db.collection('knowledge').countDocuments({ status: 'approved' }),
      db.collection('knowledge').countDocuments({ status: 'rejected' }),
      db.collection('visitor_profiles').countDocuments({}),
      db.collection('visitor_memories').countDocuments({ status: 'active' }),
      db.collection('contact_messages').countDocuments({}),
      db.collection('contact_messages').countDocuments({ status: 'unread' }),
      db
        .collection('processing_logs')
        .find({})
        .sort({ completed_at: -1 })
        .limit(5)
        .toArray(),
    ])

    return Response.json(
      trimApiResponse({
        database: {
          connected: true,
          latencyMs: dbLatencyMs,
        },
        metrics: {
          totalConversations,
          messagesToday,
          unprocessedCount,
          pendingFactsCount,
          approvedFactsCount,
          rejectedFactsCount,
          totalFactsCount: pendingFactsCount + approvedFactsCount + rejectedFactsCount,
          totalVisitorsCount,
          visitorMemoriesCount,
          totalContactMessages,
          unreadContactMessages,
        },
        recentLogs: recentLogs.map((log) => ({
          ...log,
          _id: log._id.toString(),
        })),
      }),
    )
  } catch (error) {
    console.error('[AdminStats] Failed to fetch admin stats:', error)
    return Response.json(
      trimApiResponse({
        error: 'Failed to fetch admin stats.',
      }),
      { status: 500 },
    )
  }
}
