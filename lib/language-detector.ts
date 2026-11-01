/**
 * Language Detector & Directive Generator for AI Jehosue
 *
 * Automatically detects the language of incoming messages and generates targeted
 * system directives so the AI always responds in the user's latest language.
 *
 * Supported languages (including but not limited to):
 * - English
 * - Filipino / Tagalog (and Taglish)
 * - Ilocano (Jeho's native regional language from Abra / La Union)
 * - Mandarin Chinese (Simplified / Traditional)
 * - Brazilian Portuguese
 * - Spanish
 * - Japanese
 * - Korean
 * - French
 * - German
 * - Other languages (Italian, Russian, Indonesian, Vietnamese, Arabic, etc.)
 */

export interface LanguageDetectionResult {
  detectedLanguage: string
  languageCode: string
  confidence: number
  isExplicitRequest: boolean
  requestedLanguage?: string
  dominantScript?: string
}

/**
 * Common explicit language switch request patterns
 */
const EXPLICIT_REQUEST_PATTERNS: Array<{
  pattern: RegExp
  language: string
  code: string
}> = [
  // Tagalog / Filipino requests
  {
    pattern: /\b(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+tagalog|mag[- ]?tagalog\s*(?:ka|tayo|muna|naman)?|tagalog\s+(?:please|naman|lang)|in\s+tagalog)\b/i,
    language: 'Filipino / Tagalog',
    code: 'tl',
  },
  {
    pattern: /\b(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+filipino|filipino\s+(?:please|naman|lang)|in\s+filipino)\b/i,
    language: 'Filipino / Tagalog',
    code: 'fil',
  },
  // Ilocano requests
  {
    pattern: /\b(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+ilocano|mag[- ]?ilocano\s*(?:ka|tayo|muna|naman)?|ag[- ]?ilokano\s*(?:ka|tayo|man)?|ilocano\s+(?:please|man|laeng)|in\s+ilocano|in\s+iloko)\b/i,
    language: 'Ilocano',
    code: 'ilo',
  },
  // English requests
  {
    pattern: /\b(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+english|mag[- ]?english\s*(?:ka|tayo|muna|naman)?|english\s+(?:please|only)|in\s+english)\b/i,
    language: 'English',
    code: 'en',
  },
  // Spanish requests
  {
    pattern: /\b(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+spanish|habla\s+en\s+español|en\s+español|spanish\s+please)\b/i,
    language: 'Spanish',
    code: 'es',
  },
  // Brazilian Portuguese requests
  {
    pattern: /\b(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+portuguese|fale\s+em\s+portugu[êe]s|em\s+portugu[êe]s|portuguese\s+please)\b/i,
    language: 'Brazilian Portuguese',
    code: 'pt-BR',
  },
  // Mandarin Chinese requests
  {
    pattern: /(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+chinese|用中文|请用中文|说中文|chinese\s+please)/i,
    language: 'Mandarin Chinese',
    code: 'zh',
  },
  // Japanese requests
  {
    pattern: /(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+japanese|日本語で(?:話して|答えて|説明して)|japanese\s+please)/i,
    language: 'Japanese',
    code: 'ja',
  },
  // Korean requests
  {
    pattern: /(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+korean|한국어로\s*(?:말해줘|대답해줘|설명해줘)|korean\s+please)/i,
    language: 'Korean',
    code: 'ko',
  },
  // French requests
  {
    pattern: /\b(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+french|parle\s+en\s+fran[çc]ais|en\s+fran[çc]ais|french\s+please)\b/i,
    language: 'French',
    code: 'fr',
  },
  // German requests
  {
    pattern: /\b(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+german|sprich\s+auf\s+deutsch|auf\s+deutsch|german\s+please)\b/i,
    language: 'German',
    code: 'de',
  },
]

// Distinct word lexicons for Latin-script languages
const ILOCANO_WORDS = new Set([
  'ania', 'ti', 'ket', 'nga', 'iti', 'met', 'laeng', 'nu', 'ngem', 'amin',
  'wen', 'haan', 'saan', 'apay', 'sadino', 'siasino', 'asinno', 'anya', 'manen',
  'kadwa', 'ayanna', 'dita', 'ditoy', 'sadiay', 'kayat', 'kayatko', 'kayatmo',
  'kanen', 'mangan', 'nangan', 'manganen', 'agbiag', 'naimbag', 'bigat', 'malem',
  'rabii', 'aldaw', 'agyaman', 'agyamanak', 'kabsat', 'gayyem', 'bassit', 'dakkel',
  'adayo', 'asideg', 'ubing', 'balay', 'danum', 'mabalin', 'kasano', 'ammo',
  'awan', 'adda', 'intayon', 'agyamannak', 'inapoy', 'dinengdeng', 'pinakbet',
  'siak', 'sika', 'isuna', 'dakami', 'datayo', 'dakayo', 'isuda', 'kukuak',
])

const TAGALOG_WORDS = new Set([
  'gusto', 'kumusta', 'kamusta', 'musta', 'ano', 'anong', 'bakit', 'paano',
  'kailan', 'saan', 'nasaan', 'sino', 'pwede', 'puwede', 'meron', 'mayroon',
  'wala', 'hindi', 'oo', 'opo', 'po', 'salamat', 'naman', 'talaga', 'kaya',
  'kasi', 'pero', 'dahil', 'yung', 'ung', 'mga', 'natin', 'namin', 'ninyo',
  'inyo', 'tayo', 'sila', 'ikaw', 'ako', 'siya', 'niya', 'akin', 'iyo', 'kaniya',
  'atin', 'amin', 'kanila', 'pala', 'daw', 'raw', 'magkano', 'ayaw', 'kuya',
  'ate', 'pre', 'tol', 'barkada', 'tulungan', 'ayos', 'sige', 'cge', 'ingat',
  'tangina', 'lodi', 'petmalu', 'charot', 'char', 'eme', 'ba', 'eh',
])

const PORTUGUESE_WORDS = new Set([
  'você', 'voce', 'vocês', 'voces', 'não', 'nao', 'obrigado', 'obrigada',
  'olá', 'ola', 'bom', 'boa', 'tarde', 'noite', 'tudo', 'bem', 'como',
  'estou', 'está', 'esta', 'estão', 'estao', 'fazer', 'pode', 'ajudar',
  'valeu', 'beleza', 'legal', 'sorvete', 'gostaria', 'falando', 'português',
  'portugues', 'brasileiro', 'aqui', 'mais', 'também', 'tambem', 'meu',
  'minha', 'dele', 'dela', 'isso', 'esse', 'essa', 'quero', 'quero-te',
])

const SPANISH_WORDS = new Set([
  'quiero', 'hola', 'cómo', 'como', 'estás', 'estas', 'buenos', 'buenas',
  'días', 'dias', 'tardes', 'noches', 'gracias', 'favor', 'qué', 'que',
  'tal', 'amigo', 'helado', 'estoy', 'está', 'hacer', 'puedes', 'puede',
  'ayuda', 'ayudar', 'hablar', 'español', 'espanol', 'bien', 'también',
  'tambien', 'dónde', 'donde', 'quién', 'quien', 'cuándo', 'cuando',
  'nosotros', 'ellos', 'ellas', 'usted', 'ustedes', 'pero', 'por', 'para',
])

const FRENCH_WORDS = new Set([
  'bonjour', 'salut', 'merci', 'beaucoup', 'plaît', 'plait', 'comment',
  'pourquoi', 'veux', 'voudrais', 'suis', 'glace', 'faire', 'pouvez',
  'parler', 'français', 'francais', 'avec', 'pour', 'très', 'tres',
  'bien', 'oui', 'non', 'projet', 'développeur', 'developpeur', 'voici',
])

const GERMAN_WORDS = new Set([
  'hallo', 'guten', 'morgen', 'abend', 'danke', 'vielen', 'bitte',
  'geht', 'geht\'s', 'gehts', 'möchte', 'mochte', 'will', 'bin',
  'ist', 'warum', 'nicht', 'sehr', 'gut', 'projekt', 'entwickler',
  'mit', 'für', 'fur', 'eis', 'essen', 'können', 'kannst', 'sprechen',
  'deutsch', 'ja', 'nein',
])

const ENGLISH_WORDS = new Set([
  'i', 'you', 'he', 'she', 'it', 'we', 'they', 'the', 'a', 'an', 'is',
  'are', 'was', 'were', 'have', 'has', 'had', 'do', 'does', 'did',
  'want', 'like', 'need', 'can', 'could', 'would', 'should', 'what',
  'where', 'when', 'why', 'how', 'who', 'which', 'this', 'that',
  'these', 'those', 'my', 'your', 'his', 'her', 'our', 'their',
  'ice', 'cream', 'project', 'developer', 'portfolio', 'tell',
  'explain', 'hello', 'hi', 'hey', 'morning', 'thanks', 'please',
  'about', 'with', 'from', 'some', 'any', 'much', 'many', 'good',
])

/**
 * Detects the language of an incoming message.
 *
 * Evaluation order:
 * 1. Explicit user language instructions (e.g. "Can you explain this in Tagalog?")
 * 2. Non-Latin script detection (Japanese, Korean, Chinese, Arabic, Russian)
 * 3. Token-based / n-gram lexical analysis for Latin-script languages
 * 4. Dominant language resolution for mixed-language / code-switched inputs
 */
export function detectLanguage(text: string): LanguageDetectionResult {
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    return {
      detectedLanguage: 'English',
      languageCode: 'en',
      confidence: 0.5,
      isExplicitRequest: false,
    }
  }

  const cleanText = text.trim()

  // 1. Check for explicit user request (Overrides all automatic detection)
  for (const { pattern, language, code } of EXPLICIT_REQUEST_PATTERNS) {
    if (pattern.test(cleanText)) {
      return {
        detectedLanguage: language,
        languageCode: code,
        confidence: 0.99,
        isExplicitRequest: true,
        requestedLanguage: language,
      }
    }
  }

  // 2. Non-Latin script detection
  // Japanese: Hiragana (\u3040-\u309F) or Katakana (\u30A0-\u30FF)
  if (/[\u3040-\u309F\u30A0-\u30FF]/.test(cleanText)) {
    return {
      detectedLanguage: 'Japanese',
      languageCode: 'ja',
      confidence: 0.99,
      isExplicitRequest: false,
      dominantScript: 'Japanese',
    }
  }

  // Korean: Hangul Syllables (\uAC00-\uD7AF) or Jamo (\u1100-\u11FF, \u3130-\u318F)
  if (/[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/.test(cleanText)) {
    return {
      detectedLanguage: 'Korean',
      languageCode: 'ko',
      confidence: 0.99,
      isExplicitRequest: false,
      dominantScript: 'Korean',
    }
  }

  // Mandarin Chinese: CJK Unified Ideographs (\u4E00-\u9FFF) without Japanese kana
  if (/[\u4E00-\u9FFF]/.test(cleanText)) {
    return {
      detectedLanguage: 'Mandarin Chinese',
      languageCode: 'zh',
      confidence: 0.99,
      isExplicitRequest: false,
      dominantScript: 'Chinese',
    }
  }

  // Arabic
  if (/[\u0600-\u06FF]/.test(cleanText)) {
    return {
      detectedLanguage: 'Arabic',
      languageCode: 'ar',
      confidence: 0.98,
      isExplicitRequest: false,
      dominantScript: 'Arabic',
    }
  }

  // Cyrillic / Russian
  if (/[\u0400-\u04FF]/.test(cleanText)) {
    return {
      detectedLanguage: 'Russian',
      languageCode: 'ru',
      confidence: 0.98,
      isExplicitRequest: false,
      dominantScript: 'Cyrillic',
    }
  }

  // 3. Latin-script token analysis
  const normalized = cleanText.toLowerCase()
  const words = normalized
    .replace(/[^\p{L}\s'-]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 0)

  if (words.length === 0) {
    return {
      detectedLanguage: 'English',
      languageCode: 'en',
      confidence: 0.5,
      isExplicitRequest: false,
    }
  }

  // Check multi-word phrase signatures first
  // Ilocano phrases
  if (
    /\b(ania ti|kayat ko|naimbag a|naimbag nga|bigat|malem|rabii|aldaw|agyamanak|kumusta kayo|awan ti)\b/i.test(normalized)
  ) {
    return {
      detectedLanguage: 'Ilocano',
      languageCode: 'ilo',
      confidence: 0.95,
      isExplicitRequest: false,
    }
  }

  // Tagalog phrases
  if (
    /\b(gusto ko|kumusta ka|kamusta ka|ano ang|pwede ba|anong oras|maraming salamat|magandang araw|magandang gabi|magandang umaga|ingat ka)\b/i.test(normalized)
  ) {
    return {
      detectedLanguage: 'Filipino / Tagalog',
      languageCode: 'tl',
      confidence: 0.95,
      isExplicitRequest: false,
    }
  }

  // Brazilian Portuguese phrases
  if (
    /\b(eu quero|tudo bem|como voc[eê]|bom dia|boa tarde|boa noite|muito obrigado|por favor)\b/i.test(normalized)
  ) {
    return {
      detectedLanguage: 'Brazilian Portuguese',
      languageCode: 'pt-BR',
      confidence: 0.95,
      isExplicitRequest: false,
    }
  }

  // Spanish phrases
  if (
    /\b(quiero helado|c[oó]mo est[aá]s|buenos d[ií]as|buenas tardes|buenas noches|muchas gracias|por favor|qu[eé] tal)\b/i.test(normalized)
  ) {
    return {
      detectedLanguage: 'Spanish',
      languageCode: 'es',
      confidence: 0.95,
      isExplicitRequest: false,
    }
  }

  // French phrases
  if (
    /\b(je veux|s[' ]il vous pla[iî]t|comment allez[- ]vous|[cç]a va|tr[eè]s bien|merci beaucoup)\b/i.test(normalized)
  ) {
    return {
      detectedLanguage: 'French',
      languageCode: 'fr',
      confidence: 0.95,
      isExplicitRequest: false,
    }
  }

  // German phrases
  if (
    /\b(ich m[oö]chte|wie geht[' ]?s|guten tag|guten morgen|guten abend|vielen dank)\b/i.test(normalized)
  ) {
    return {
      detectedLanguage: 'German',
      languageCode: 'de',
      confidence: 0.95,
      isExplicitRequest: false,
    }
  }

  // Score individual tokens across languages
  let iloScore = 0
  let tlScore = 0
  let ptScore = 0
  let esScore = 0
  let frScore = 0
  let deScore = 0
  let enScore = 0

  for (const w of words) {
    if (ILOCANO_WORDS.has(w)) iloScore += 1.5
    if (TAGALOG_WORDS.has(w)) tlScore += 1.2
    if (PORTUGUESE_WORDS.has(w)) ptScore += 1.2
    if (SPANISH_WORDS.has(w)) esScore += 1.2
    if (FRENCH_WORDS.has(w)) frScore += 1.2
    if (GERMAN_WORDS.has(w)) deScore += 1.2
    if (ENGLISH_WORDS.has(w)) enScore += 1.0
  }

  // Score code-switching / Taglish cues
  // If text contains Tagalog function words (e.g. "ano", "ang", "ng", "ba", "ito"), give high weight to Tagalog
  if (/\b(ano|ang|ng|mga|sa|ba|ko|mo|na|ito|nito|dito|kasi|naman|po|opo)\b/i.test(normalized)) {
    tlScore += 2.0
  }

  // If text contains Ilocano markers ("ti", "ket", "nga", "iti", "met", "laeng", "nu", "haan", "saan")
  if (/\b(ti|ket|nga|iti|met|laeng|nu|haan|saan|ania|mangan)\b/i.test(normalized)) {
    iloScore += 2.5
  }

  // Find the winning score
  const scores = [
    { lang: 'Ilocano', code: 'ilo', score: iloScore },
    { lang: 'Filipino / Tagalog', code: 'tl', score: tlScore },
    { lang: 'Brazilian Portuguese', code: 'pt-BR', score: ptScore },
    { lang: 'Spanish', code: 'es', score: esScore },
    { lang: 'French', code: 'fr', score: frScore },
    { lang: 'German', code: 'de', score: deScore },
    { lang: 'English', code: 'en', score: enScore },
  ]

  scores.sort((a, b) => b.score - a.score)
  const top = scores[0]

  if (top.score > 0) {
    return {
      detectedLanguage: top.lang,
      languageCode: top.code,
      confidence: Math.min(0.5 + top.score * 0.1, 0.95),
      isExplicitRequest: false,
    }
  }

  // Default fallback is English if no language-specific cues were matched
  return {
    detectedLanguage: 'English',
    languageCode: 'en',
    confidence: 0.7,
    isExplicitRequest: false,
  }
}

/**
 * Builds a prompt directive block to enforce language matching in the system instruction.
 */
export function buildLanguageDirective(
  result: LanguageDetectionResult,
  userMessage: string,
): string {
  const { detectedLanguage, isExplicitRequest, requestedLanguage } = result

  let specificStyleGuidance = ''
  switch (detectedLanguage) {
    case 'English':
      specificStyleGuidance =
        'Respond ENTIRELY in natural, friendly, conversational English. Do NOT answer in Tagalog or Taglish.'
      break
    case 'Filipino / Tagalog':
      specificStyleGuidance =
        'Respond naturally in everyday Filipino / Tagalog / Taglish (e.g., "Uy haha", "Kamusta?", "Ayos naman!"). Match casual Messenger/Discord style.'
      break
    case 'Ilocano':
      specificStyleGuidance =
        'Respond naturally in everyday Ilocano (e.g., "Naimbag nga aldaw!", "Awan ti aniamanna", "Kumusta kabsat?"). Jeho is a native from Bangued, Abra and studies in La Union, so Ilocano is genuine and authentic to him.'
      break
    case 'Mandarin Chinese':
      specificStyleGuidance =
        'Respond naturally and fluently in Mandarin Chinese (中文), matching simplified or traditional characters according to the user input.'
      break
    case 'Brazilian Portuguese':
      specificStyleGuidance =
        'Respond naturally and fluently in Brazilian Portuguese (Português do Brasil), using natural casual grammar, phrasing, and friendly tone.'
      break
    case 'Spanish':
      specificStyleGuidance =
        'Respond naturally and fluently in Spanish (Español), using natural friendly phrasing and conversational vocabulary.'
      break
    case 'Japanese':
      specificStyleGuidance =
        'Respond naturally and fluently in Japanese (日本語), using polite yet approachable conversational tone (です/ます form).'
      break
    case 'Korean':
      specificStyleGuidance =
        'Respond naturally and fluently in Korean (한국어), using friendly conversational honorifics (해요체).'
      break
    case 'French':
      specificStyleGuidance =
        'Respond naturally and fluently in French (Français), with warm and friendly conversational phrasing.'
      break
    case 'German':
      specificStyleGuidance =
        'Respond naturally and fluently in German (Deutsch), with friendly conversational phrasing.'
      break
    default:
      specificStyleGuidance = `Respond naturally and fluently in ${detectedLanguage}.`
      break
  }

  return `═══════════════════════════════════════════════════════════════════
AUTOMATIC LANGUAGE MATCHING DIRECTIVE (MANDATORY FOR THIS TURN)
═══════════════════════════════════════════════════════════════════
TARGET RESPONSE LANGUAGE: ${detectedLanguage.toUpperCase()}
DETECTION TRIGGER: ${
    isExplicitRequest
      ? `User explicitly requested: "${requestedLanguage}"`
      : `Matched from visitor's latest message ("${userMessage.slice(0, 100)}")`
  }

STRICT EXECUTION REQUIREMENTS:
1. YOU MUST GENERATE YOUR ENTIRE RESPONSE IN ${detectedLanguage.toUpperCase()}.
2. Prioritize this latest message's language over previous conversation turns or defaults.
3. ${specificStyleGuidance}
4. Do NOT translate the user's message unless explicitly asked.
5. Do NOT switch languages mid-response unless natural code-switching or preserving technical terms.
6. Preserve Jeho's authentic 19/20-year-old student persona, facts, and approachable personality.`
}

