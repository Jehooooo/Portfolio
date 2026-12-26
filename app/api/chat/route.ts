import { GoogleGenAI } from '@google/genai'
import { getSystemInstruction } from '@/lib/jehosue-knowledge'
import { detectLanguage, buildLanguageDirective } from '@/lib/language-detector'
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter'
import { getDatabase } from '@/lib/mongodb'
import { isTrivialMessage } from '@/lib/trivial-message-filter'
import {
  getVisitorMemories,
  getVisitorProfile,
  formatVisitorContextForPrompt,
  recordVisitorInteraction,
} from '@/lib/visitor-memory'
import { extractAndStoreVisitorMemories } from '@/lib/visitor-extractor'
import {
  validateRequestHeaders,
  readJsonBody,
  validateSessionId,
  validateVisitorId,
  validateString,
  trimApiResponse,
  sanitizeVisitorPrompt,
  sanitizeAiOutput,
} from '@/lib/security'
import {
  recordUserMessage,
  recordAiResponse,
  getRelevantPreviousConversations,
  formatRelevantConversationsForPrompt,
} from '@/lib/raw-conversation-memory'

function resolvePythonBackendUrl(): string | null {
  const raw = (process.env.PYTHON_BACKEND_URL || '').trim()
  if (!raw) return null
  try {
    const parsed = new URL(raw)
    if (parsed.protocol === 'https:') {
      return `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}`
    }
    if (parsed.protocol === 'http:' && process.env.NODE_ENV !== 'production') {
      return `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}`
    }
  } catch {
    // Ignore malformed PYTHON_BACKEND_URL
  }
  return null
}

export async function POST(request: Request) {
  try {
    // 1. Validate Content-Type & enforce actual UTF-8 payload limit (Max 64 KB)
    const headerCheck = validateRequestHeaders(request, 64 * 1024)
    if (!headerCheck.valid) {
      return Response.json(
        trimApiResponse({ error: headerCheck.error }),
        { status: headerCheck.status || 400 },
      )
    }

    // 2. Rate Limiter: Max 25 requests per minute per IP
    const clientIp = getClientIp(request)
    const rateLimit = checkRateLimit(`chat:${clientIp}`, 25, 60 * 1000)

    if (!rateLimit.allowed) {
      return Response.json(
        trimApiResponse({
          error: `Too many chat requests. Please slow down and try again in ${rateLimit.resetTime}s.`,
        }),
        { status: 429, headers: { 'Retry-After': String(rateLimit.resetTime) } },
      )
    }

    const parsedBody = await readJsonBody<Record<string, unknown>>(request, 64 * 1024)
    if (!parsedBody.valid) {
      return Response.json(
        trimApiResponse({ error: parsedBody.error }),
        { status: parsedBody.status },
      )
    }
    const body = parsedBody.data

    // 3. Validate all inputs
    const sessionId = validateSessionId(body.session_id)
    const visitorId = validateVisitorId(body.visitor_id)

    const rawMessages = body.messages
    if (!rawMessages || !Array.isArray(rawMessages) || rawMessages.length === 0) {
      return Response.json(
        trimApiResponse({ error: 'A valid array of conversation messages is required.' }),
        { status: 400 },
      )
    }

    if (rawMessages.length > 50) {
      return Response.json(
        trimApiResponse({ error: 'Conversation history exceeds maximum permitted length (50 messages).' }),
        { status: 400 },
      )
    }

    // Sanitize and validate every message object in the history
    const validatedMessages: Array<{ role: 'user' | 'model'; content: string }> = []
    for (let i = 0; i < rawMessages.length; i++) {
      const item = rawMessages[i]
      if (!item || typeof item !== 'object') continue

      const recordItem = item as Record<string, unknown>
      const roleValidation = validateString(recordItem.role, {
        required: true,
        allowedValues: ['user', 'assistant', 'model'],
      })
      const contentValidation = validateString(recordItem.content, {
        required: true,
        minLength: 1,
        maxLength: 4000,
      })

      if (!contentValidation.valid || !contentValidation.sanitized) {
        if (i === rawMessages.length - 1) {
          return Response.json(
            trimApiResponse({ error: 'The latest message cannot be empty or exceed 4,000 characters.' }),
            { status: 400 },
          )
        }
        continue
      }

      const role = roleValidation.sanitized === 'user' ? 'user' : 'model'
      validatedMessages.push({
        role,
        content: sanitizeVisitorPrompt(contentValidation.sanitized),
      })
    }

    if (validatedMessages.length === 0) {
      return Response.json(
        trimApiResponse({ error: 'At least one valid message is required.' }),
        { status: 400 },
      )
    }

    const lastRawItem = rawMessages[rawMessages.length - 1] as Record<string, unknown> | undefined
    const rawVisitorMessage =
      typeof lastRawItem?.content === 'string'
        ? lastRawItem.content
        : String(lastRawItem?.content || '')
    const userMessageId = typeof lastRawItem?.id === 'string' ? lastRawItem.id.slice(0, 64) : undefined

    const lastMessage = validatedMessages[validatedMessages.length - 1].content

    // Automatic Language Detection: Prioritize the visitor's latest message
    const languageDetection = detectLanguage(rawVisitorMessage)
    const languageDirective = buildLanguageDirective(languageDetection, rawVisitorMessage)

    // EARLY PERSISTENCE: Save user message immediately to MongoDB upon receipt
    const userPersistResult = await recordUserMessage({
      visitorId,
      conversationId: sessionId,
      rawVisitorMessage,
      messageId: userMessageId,
    })

    if (!userPersistResult.success) {
      if (userPersistResult.error === 'Session ownership mismatch') {
        return Response.json(
          trimApiResponse({ error: 'Forbidden: Session ownership mismatch.' }),
          { status: 403 },
        )
      }
      console.error('[ChatAPI] User message persistence error:', userPersistResult.error)
    }

    // Easter Egg: If visitor mentions "Cha" or "charizh" (case-insensitive)
    if (/\b(cha|charizh)\b/i.test(lastMessage)) {
      const easterEggText = 'whoops,  what are you trying to breakin'
      await recordAiResponse({
        conversationId: sessionId,
        rawAiResponse: easterEggText,
        model: 'easter-egg-rule',
        status: 'completed',
      })

      return new Response(easterEggText, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      })
    }

    // 1. Optionally forward request to configured Python Flask backend (HTTPS enforced in prod)
    const pythonBackendUrl = resolvePythonBackendUrl()
    if (pythonBackendUrl) {
      try {
        const pyRes = await fetch(`${pythonBackendUrl}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            session_id: sessionId,
            visitor_id: visitorId,
            messages: validatedMessages,
            language: languageDetection.detectedLanguage,
            language_directive: languageDirective,
          }),
          signal: AbortSignal.timeout(15000),
        })

        if (pyRes.ok) {
          const pyData = await pyRes.json()
          if (pyData.response && typeof pyData.response === 'string') {
            const cleanOutput = sanitizeAiOutput(pyData.response.trim())

            await recordAiResponse({
              conversationId: sessionId,
              rawAiResponse: cleanOutput,
              model: 'python-flask-backend',
              status: 'completed',
            })

            recordVisitorInteraction(visitorId, sessionId).catch(() => {})

            if (!isTrivialMessage(rawVisitorMessage)) {
              extractAndStoreVisitorMemories({
                visitorId,
                sessionId,
                visitorMessage: rawVisitorMessage,
                aiResponse: cleanOutput,
              }).catch((err) => {
                console.warn('[VisitorExtractor] Background extraction error:', err)
              })
            }

            return new Response(cleanOutput, {
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            })
          }
        }
      } catch {
        // Fallback silently to direct Gemini
      }
    }

    // 2. Direct Gemini streaming fallback if Python backend is not configured or offline
    const apiKey = process.env.GEMINI_API_KEY

    if (!apiKey || apiKey === 'your_api_key_here' || apiKey.trim() === '') {
      await recordAiResponse({
        conversationId: sessionId,
        rawAiResponse: '[AI chat service is temporarily unavailable.]',
        status: 'failed',
        errorMessage: 'AI API key is not configured',
      })

      return Response.json(
        trimApiResponse({ error: 'AI chat service is temporarily unavailable.' }),
        { status: 503 },
      )
    }

    const genAI = new GoogleGenAI({ apiKey })

    const geminiHistory = validatedMessages.slice(0, -1).map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.content }],
    }))

    // Retrieve approved dynamic knowledge from MongoDB
    let dynamicKnowledge = ''
    try {
      const db = await getDatabase()
      if (db) {
        const approvedDocs = await db
          .collection('knowledge')
          .find({ status: 'approved' }, { projection: { category: 1, information: 1, _id: 0 } })
          .limit(60)
          .toArray()
        if (approvedDocs.length > 0) {
          dynamicKnowledge = approvedDocs
            .map((doc) => `- [${doc.category || 'general'}] ${doc.information}`)
            .join('\n')
        }
      }
    } catch (dbErr) {
      console.warn('[MongoDB] Dynamic knowledge fetch skipped:', dbErr)
    }

    // Retrieve returning visitor memories & profile (extracted facts)
    let visitorContext = ''
    try {
      const [memories, profile] = await Promise.all([
        getVisitorMemories(visitorId),
        getVisitorProfile(visitorId),
      ])
      visitorContext = formatVisitorContextForPrompt(memories, profile)
    } catch (vErr) {
      console.warn('[VisitorMemory] Context retrieval skipped:', vErr)
    }

    // Retrieve relevant previous conversations (raw historical memory)
    let relevantConversationsContext = ''
    try {
      const relevantPastConvs = await getRelevantPreviousConversations({
        visitorId,
        currentSessionId: sessionId,
        currentMessage: rawVisitorMessage,
        limit: 2,
      })
      relevantConversationsContext = formatRelevantConversationsForPrompt(relevantPastConvs)
    } catch (convErr) {
      console.warn('[RawConversationMemory] Retrieval skipped:', convErr)
    }

    const systemInstruction = getSystemInstruction(
      dynamicKnowledge,
      visitorContext,
      relevantConversationsContext,
      languageDirective,
    )

    const candidateModels = [
      'gemini-3.5-flash-lite',
      'gemini-3.1-flash-lite',
      'gemini-3.1-flash-lite-preview',
      'gemini-flash-lite-latest',
      'gemini-3-flash-preview',
      'gemini-3.6-flash',
      'gemini-3.5-flash',
    ]

    let response = null
    let usedModel = 'gemini-3.5-flash-lite'
    let lastErr: unknown = null

    for (const model of candidateModels) {
      try {
        response = await genAI.models.generateContentStream({
          model,
          config: {
            systemInstruction,
            temperature: 0.7,
            topP: 0.9,
            maxOutputTokens: 2048,
          },
          contents: [...geminiHistory, { role: 'user', parts: [{ text: lastMessage }] }],
        })
        usedModel = model
        break
      } catch (err) {
        lastErr = err
      }
    }

    if (!response) {
      await recordAiResponse({
        conversationId: sessionId,
        rawAiResponse: '[AI service temporarily unavailable]',
        status: 'failed',
        errorMessage: lastErr ? (lastErr instanceof Error ? lastErr.message : String(lastErr)) : 'All candidate models failed',
      })

      return Response.json(
        trimApiResponse({ error: 'AI service temporarily unavailable. Please try again in a few moments.' }),
        { status: 503 },
      )
    }

    const encoder = new TextEncoder()
    let fullResponseText = ''
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of response) {
            const text = chunk.text
            if (text) {
              const safeText = sanitizeAiOutput(text)
              fullResponseText += safeText
              controller.enqueue(encoder.encode(safeText))
            }
          }
          controller.close()

          // Preserve conversation in MongoDB and trigger background memory extraction
          if (fullResponseText.trim()) {
            const cleanAiText = sanitizeAiOutput(fullResponseText.trim())

            await recordAiResponse({
              conversationId: sessionId,
              rawAiResponse: cleanAiText,
              model: usedModel,
              status: 'completed',
            })

            recordVisitorInteraction(visitorId, sessionId).catch(() => {})

            if (!isTrivialMessage(rawVisitorMessage)) {
              extractAndStoreVisitorMemories({
                visitorId,
                sessionId,
                visitorMessage: rawVisitorMessage,
                aiResponse: cleanAiText,
              }).catch((err) => {
                console.warn('[VisitorExtractor] Background extraction error:', err)
              })
            }
          }
        } catch (err) {
          await recordAiResponse({
            conversationId: sessionId,
            rawAiResponse: fullResponseText || '[AI stream interrupted]',
            model: usedModel,
            status: 'failed',
            errorMessage: err instanceof Error ? err.message : String(err),
          })
          controller.error(err)
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    })
  } catch (err) {
    console.error('[ChatAPI] Unexpected error in chat route:', err)
    return Response.json(
      trimApiResponse({ error: 'An unexpected error occurred while processing your request.' }),
      { status: 500 },
    )
  }
}
