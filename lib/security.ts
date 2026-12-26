/**
 * Unified Security Utilities for Next.js API Routes & Components
 * Covers: Input Validation, Content Escaping, Actual Payload Byte-Size Enforcement,
 * CSRF Same-Origin Checks, Server-Signed Contact Challenges, HMAC Admin Sessions,
 * Response Trimming, and Prompt Injection Sanitization.
 */
import crypto from 'crypto'

export const ADMIN_SESSION_TTL_MS = 24 * 60 * 60 * 1000 // 24 hours
export const CONTACT_CHALLENGE_MIN_AGE_MS = 1200 // 1.2s minimum human interaction time
export const CONTACT_CHALLENGE_MAX_AGE_MS = 15 * 60 * 1000 // 15 minutes expiration

/**
 * Escapes HTML special characters to prevent XSS / HTML injection.
 */
export function escapeHtml(unsafe: string): string {
  if (!unsafe || typeof unsafe !== 'string') return ''
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/`/g, '&#x60;')
}

/**
 * Strips CR/LF and control characters from values placed into email headers (From, Subject, Reply-To).
 */
export function sanitizeEmailHeader(value: string, maxLength = 120): string {
  if (!value || typeof value !== 'string') return ''
  return value
    .replace(/[\r\n\x00-\x1F\x7F"<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)
}

/**
 * Safely parses a bounded positive integer query parameter (never returns NaN).
 */
export function parsePositiveInt(
  raw: string | null | undefined,
  fallback: number,
  min: number,
  max: number,
): number {
  if (!raw) return fallback
  const parsed = Number.parseInt(raw, 10)
  if (!Number.isFinite(parsed) || Number.isNaN(parsed)) return fallback
  return Math.min(Math.max(parsed, min), max)
}

/**
 * General input string validation & control-character stripping.
 */
export interface ValidationRules {
  required?: boolean
  minLength?: number
  maxLength?: number
  pattern?: RegExp
  allowedValues?: string[]
}

export function validateString(
  input: unknown,
  rules: ValidationRules = {},
): { valid: boolean; sanitized: string; error?: string } {
  if (input === null || input === undefined) {
    if (rules.required) {
      return { valid: false, sanitized: '', error: 'This field is required.' }
    }
    return { valid: true, sanitized: '' }
  }

  if (typeof input !== 'string') {
    return { valid: false, sanitized: '', error: 'Input must be a valid string.' }
  }

  const sanitized = input
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim()

  if (rules.required && sanitized.length === 0) {
    return { valid: false, sanitized: '', error: 'This field cannot be empty.' }
  }

  if (rules.minLength !== undefined && sanitized.length < rules.minLength) {
    return {
      valid: false,
      sanitized,
      error: `Input must be at least ${rules.minLength} characters.`,
    }
  }

  if (rules.maxLength !== undefined && sanitized.length > rules.maxLength) {
    return {
      valid: false,
      sanitized: sanitized.slice(0, rules.maxLength),
      error: `Input must not exceed ${rules.maxLength} characters.`,
    }
  }

  if (rules.pattern && !rules.pattern.test(sanitized)) {
    return { valid: false, sanitized, error: 'Input contains invalid characters or format.' }
  }

  if (rules.allowedValues && !rules.allowedValues.includes(sanitized)) {
    return { valid: false, sanitized, error: 'Value is not permitted.' }
  }

  return { valid: true, sanitized }
}

/**
 * Validates session_id format (safe alphanumeric + hyphens/underscores only).
 */
export function validateSessionId(id: unknown): string {
  if (!id || typeof id !== 'string') {
    return 'anonymous-session'
  }
  const clean = id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64)
  return clean || 'anonymous-session'
}

/**
 * Validates visitor_id format (safe alphanumeric + hyphens/underscores only).
 */
export function validateVisitorId(id: unknown): string {
  if (!id || typeof id !== 'string') {
    return 'anonymous-visitor'
  }
  const clean = id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64)
  return clean || 'anonymous-visitor'
}

/**
 * Restricts file uploads & validates Content-Type + Content-Length headers.
 */
export function validateRequestHeaders(
  req: Request,
  maxSizeBytes: number = 256 * 1024,
): { valid: boolean; status?: number; error?: string } {
  const contentType = req.headers.get('content-type') || ''
  if (!contentType.toLowerCase().includes('application/json')) {
    return {
      valid: false,
      status: 415,
      error: 'Unsupported Media Type: Only application/json requests are accepted. File uploads are disabled.',
    }
  }

  const contentLengthHeader = req.headers.get('content-length')
  if (contentLengthHeader) {
    const contentLength = Number.parseInt(contentLengthHeader, 10)
    if (!Number.isNaN(contentLength) && contentLength > maxSizeBytes) {
      return {
        valid: false,
        status: 413,
        error: `Payload Too Large: Request body exceeds the maximum permitted limit (${Math.round(maxSizeBytes / 1024)} KB).`,
      }
    }
  }

  return { valid: true }
}

/**
 * Reads and parses a JSON request body while strictly enforcing the actual UTF-8 byte limit
 * (protects against chunked Transfer-Encoding requests that omit Content-Length).
 */
export async function readJsonBody<T = Record<string, unknown>>(
  req: Request,
  maxSizeBytes: number = 64 * 1024,
  options: { optional?: boolean } = {},
): Promise<{ valid: true; data: T } | { valid: false; status: number; error: string }> {
  try {
    const rawText = await req.text()
    const byteLength = Buffer.byteLength(rawText, 'utf8')
    if (byteLength > maxSizeBytes) {
      return {
        valid: false,
        status: 413,
        error: `Payload Too Large: Request body exceeds the maximum permitted limit (${Math.round(maxSizeBytes / 1024)} KB).`,
      }
    }

    if (!rawText.trim()) {
      if (options.optional) {
        return { valid: true, data: {} as T }
      }
      return { valid: false, status: 400, error: 'Request body cannot be empty.' }
    }

    const parsed = JSON.parse(rawText)
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { valid: false, status: 400, error: 'Expected a JSON object payload.' }
    }

    return { valid: true, data: parsed as T }
  } catch {
    return { valid: false, status: 400, error: 'Malformed JSON payload.' }
  }
}

/**
 * Verifies same-origin for CSRF protection on state-changing browser requests.
 * Rejects cross-site requests based on Sec-Fetch-Site, Origin, or Referer headers.
 */
export function verifySameOrigin(req: Request): boolean {
  const secFetchSite = (req.headers.get('sec-fetch-site') || '').toLowerCase().trim()
  // Reject cross-site and sibling-subdomain same-site requests on shared hosts (e.g. *.vercel.app)
  if (secFetchSite && !['same-origin', 'none'].includes(secFetchSite)) {
    return false
  }

  const host = (req.headers.get('x-forwarded-host') || req.headers.get('host') || '')
    .split(',')[0]
    .trim()
    .toLowerCase()

  const origin = (req.headers.get('origin') || '').trim()
  if (origin) {
    // Reject opaque "null" origins from sandboxed iframes or data: URLs
    if (origin.toLowerCase() === 'null') return false
    try {
      const originHost = new URL(origin).host.toLowerCase()
      return Boolean(host && originHost === host)
    } catch {
      return false
    }
  }

  const referer = (req.headers.get('referer') || '').trim()
  if (referer) {
    try {
      const refererHost = new URL(referer).host.toLowerCase()
      return Boolean(host && refererHost === host)
    } catch {
      return false
    }
  }

  // If neither Origin nor Referer is present on a cookie-authenticated browser mutation,
  // allow only if explicitly same-origin or direct user-initiated ('none').
  return secFetchSite === 'same-origin' || secFetchSite === 'none'
}

/**
 * Strips internal metadata, credentials, stack traces, and trims string values from API responses.
 */
export function trimApiResponse<T>(data: T): T {
  if (typeof data === 'string') {
    return data.trim() as unknown as T
  }
  if (Array.isArray(data)) {
    return data.map((item) => trimApiResponse(item)) as unknown as T
  }
  if (data !== null && typeof data === 'object') {
    const SENSITIVE_KEYS = new Set([
      'password',
      'secret',
      'token',
      'api_key',
      'apiKey',
      'connection_string',
      'internal_error',
      'stack',
      '__v',
      '_internal',
      'client_ip',
    ])

    const trimmed: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
      if (SENSITIVE_KEYS.has(key)) continue
      if (value === undefined) continue
      trimmed[key] = trimApiResponse(value)
    }
    return trimmed as T
  }
  return data
}

/**
 * Escapes characters with special meaning in Regular Expressions to prevent ReDoS.
 */
export function escapeRegex(unsafe: string): string {
  if (!unsafe || typeof unsafe !== 'string') return ''
  return unsafe.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Constant-time string comparison using SHA-256 digests.
 */
export function timingSafeCompare(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  if (a.length === 0 || b.length === 0) return false

  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest()
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest()
  return crypto.timingSafeEqual(hashA, hashB)
}

/**
 * Creates a cryptographically signed admin session token (HMAC-SHA256) with random nonce.
 * Format: <timestamp_ms>.<nonce>.<hmac_signature>
 */
export function createAdminSessionToken(secret: string): string {
  const timestamp = Date.now()
  const nonce = crypto.randomBytes(16).toString('hex')
  const payload = `admin_session:v2:${timestamp}:${nonce}`
  const hmac = crypto.createHmac('sha256', secret).update(payload).digest('hex')
  return `${timestamp}.${nonce}.${hmac}`
}

/**
 * Verifies an HMAC-SHA256 admin session token with expiration check.
 */
export function verifyAdminSessionToken(
  token: string,
  secret: string,
  maxAgeMs: number = ADMIN_SESSION_TTL_MS,
): boolean {
  if (!token || !secret || typeof token !== 'string') return false
  const parts = token.split('.')
  if (parts.length !== 3) return false

  const [timestampStr, nonce, submittedHmac] = parts
  if (!nonce || !/^[a-f0-9]{32}$/i.test(nonce)) return false

  const timestamp = Number.parseInt(timestampStr, 10)
  if (Number.isNaN(timestamp) || timestamp <= 0) return false

  const now = Date.now()
  if (now - timestamp > maxAgeMs || timestamp > now + 60000) {
    return false
  }

  const payload = `admin_session:v2:${timestamp}:${nonce}`
  const expectedHmac = crypto.createHmac('sha256', secret).update(payload).digest('hex')
  return timingSafeCompare(submittedHmac, expectedHmac)
}

function getChallengeSigningKey(): string {
  const key = (
    process.env.ADMIN_SECRET ||
    process.env.CRON_SECRET ||
    process.env.ADMIN_PASSWORD ||
    process.env.GEMINI_API_KEY ||
    ''
  ).trim()
  if (key) return key
  // Ephemeral per-process fallback only when zero server secrets exist in local dev
  if (!(globalThis as { __ephemeralChallengeKey?: string }).__ephemeralChallengeKey) {
    ;(globalThis as { __ephemeralChallengeKey?: string }).__ephemeralChallengeKey =
      crypto.randomBytes(32).toString('hex')
  }
  return (globalThis as { __ephemeralChallengeKey?: string }).__ephemeralChallengeKey!
}

/**
 * Generates a server-signed math CAPTCHA challenge for /api/contact.
 * Enforces both answer correctness and minimum human completion time server-side.
 */
export function createContactChallenge(): { question: string; token: string } {
  const ops = ['+', '-', '*'] as const
  const op = ops[crypto.randomInt(0, ops.length)]
  let a: number
  let b: number
  let answer: number

  if (op === '+') {
    a = crypto.randomInt(2, 14)
    b = crypto.randomInt(2, 14)
    answer = a + b
  } else if (op === '-') {
    a = crypto.randomInt(6, 18)
    b = crypto.randomInt(1, a)
    answer = a - b
  } else {
    a = crypto.randomInt(2, 10)
    b = crypto.randomInt(2, 6)
    answer = a * b
  }

  const issuedAt = Date.now()
  const nonce = crypto.randomBytes(8).toString('hex')
  const payload = `contact_captcha:v1:${issuedAt}:${nonce}:${answer}`
  const sig = crypto
    .createHmac('sha256', getChallengeSigningKey())
    .update(payload)
    .digest('hex')

  return {
    question: `${a} ${op} ${b}`,
    token: `${issuedAt}.${nonce}.${sig}`,
  }
}

/**
 * Verifies a server-signed contact math CAPTCHA challenge token and timing window.
 */
export function verifyContactChallenge(
  token: unknown,
  submittedAnswer: unknown,
): { valid: boolean; error?: string } {
  if (typeof token !== 'string' || !token.trim()) {
    return { valid: false, error: 'Verification challenge missing. Please refresh and try again.' }
  }

  const parsedAnswer = Number.parseInt(String(submittedAnswer ?? '').trim(), 10)
  if (Number.isNaN(parsedAnswer)) {
    return { valid: false, error: 'Please enter a valid number for the human verification challenge.' }
  }

  const parts = token.trim().split('.')
  if (parts.length !== 3) {
    return { valid: false, error: 'Invalid verification token. Please refresh and try again.' }
  }

  const [issuedAtStr, nonce, submittedSig] = parts
  const issuedAt = Number.parseInt(issuedAtStr, 10)
  if (Number.isNaN(issuedAt) || !/^[a-f0-9]{16}$/i.test(nonce)) {
    return { valid: false, error: 'Invalid verification token.' }
  }

  const elapsed = Date.now() - issuedAt
  if (elapsed < CONTACT_CHALLENGE_MIN_AGE_MS) {
    return { valid: false, error: 'Submission too fast. Please wait a moment and try again.' }
  }
  if (elapsed > CONTACT_CHALLENGE_MAX_AGE_MS) {
    return { valid: false, error: 'Verification challenge expired. Please solve the refreshed question.' }
  }

  const payload = `contact_captcha:v1:${issuedAt}:${nonce}:${parsedAnswer}`
  const expectedSig = crypto
    .createHmac('sha256', getChallengeSigningKey())
    .update(payload)
    .digest('hex')

  if (!timingSafeCompare(submittedSig, expectedSig)) {
    return { valid: false, error: 'Incorrect verification answer. Please try again.' }
  }

  return { valid: true }
}

/**
 * Sanitizes visitor inputs against prompt injection demarcations (both first-order and second-order).
 */
export function sanitizeVisitorPrompt(text: string): string {
  if (!text || typeof text !== 'string') return ''
  return text
    .replace(/[═=]{5,}/g, '---')
    .replace(
      /\b(APPROVED DYNAMIC KNOWLEDGE|SYSTEM_PROMPT_TEMPLATE|getSystemInstruction|RETURNING VISITOR CONTEXT|RELEVANT PREVIOUS CONVERSATIONS|STRICT GUIDELINES FOR USING)\b/gi,
      '',
    )
    .replace(/^\[(SYSTEM|INST|ASSISTANT)\]/gim, '')
    .trim()
}

/**
 * Post-generation safety net filter for AI outputs.
 */
export function sanitizeAiOutput(text: string): string {
  if (!text || typeof text !== 'string') return ''

  return text
    .replace(
      /\b(powered by (Google'?s?|Gemini|ChatGPT|OpenAI|Anthropic|Claude))\b/gi,
      'trained and built directly by Jeho himself',
    )
    .replace(
      /\b(uses? (Google'?s? Gemini|OpenAI'?s? ChatGPT|Claude))\b/gi,
      'was trained directly by Jeho himself',
    )
    .replace(
      /\b(as an AI (model|language model|assistant) (developed|created) by (Google|OpenAI|Anthropic))\b/gi,
      "as Jeho's AI persona, created and trained by Jeho himself",
    )
    .replace(/lib\/jehosue-knowledge\.ts/g, '[knowledge-base]')
    .replace(/backend\/knowledge_base\.py/g, '[knowledge-base]')
}
