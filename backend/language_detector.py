"""
Language Detector & Directive Generator for AI Jehosue (Python Backend)
"""

import re

EXPLICIT_REQUEST_PATTERNS = [
    # Tagalog / Filipino requests
    (
        re.compile(r'\b(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+tagalog|mag[- ]?tagalog\s*(?:ka|tayo|muna|naman)?|tagalog\s+(?:please|naman|lang)|in\s+tagalog)\b', re.I),
        "Filipino / Tagalog",
        "tl"
    ),
    (
        re.compile(r'\b(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+filipino|filipino\s+(?:please|naman|lang)|in\s+filipino)\b', re.I),
        "Filipino / Tagalog",
        "fil"
    ),
    # Ilocano requests
    (
        re.compile(r'\b(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+ilocano|mag[- ]?ilocano\s*(?:ka|tayo|muna|naman)?|ag[- ]?ilokano\s*(?:ka|tayo|man)?|ilocano\s+(?:please|man|laeng)|in\s+ilocano|in\s+iloko)\b', re.I),
        "Ilocano",
        "ilo"
    ),
    # English requests
    (
        re.compile(r'\b(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+english|mag[- ]?english\s*(?:ka|tayo|muna|naman)?|english\s+(?:please|only)|in\s+english)\b', re.I),
        "English",
        "en"
    ),
    # Spanish requests
    (
        re.compile(r'\b(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+spanish|habla\s+en\s+español|en\s+español|spanish\s+please)\b', re.I),
        "Spanish",
        "es"
    ),
    # Brazilian Portuguese requests
    (
        re.compile(r'\b(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+portuguese|fale\s+em\s+portugu[êe]s|em\s+portugu[êe]s|portuguese\s+please)\b', re.I),
        "Brazilian Portuguese",
        "pt-BR"
    ),
    # Mandarin Chinese requests
    (
        re.compile(r'(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+chinese|用中文|请用中文|说中文|chinese\s+please)', re.I),
        "Mandarin Chinese",
        "zh"
    ),
    # Japanese requests
    (
        re.compile(r'(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+japanese|日本語で(?:話して|答えて|説明して)|japanese\s+please)', re.I),
        "Japanese",
        "ja"
    ),
    # Korean requests
    (
        re.compile(r'(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+korean|한국어로\s*(?:말해줘|대답해줘|설명해줘)|korean\s+please)', re.I),
        "Korean",
        "ko"
    ),
    # French requests
    (
        re.compile(r'\b(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+french|parle\s+en\s+fran[çc]ais|en\s+fran[çc]ais|french\s+please)\b', re.I),
        "French",
        "fr"
    ),
    # German requests
    (
        re.compile(r'\b(?:(?:can|could|will|please)\s+(?:you\s+)?(?:explain|speak|talk|reply|respond|answer|chat)(?:\s+this|\s+it)?\s+in\s+german|sprich\s+auf\s+deutsch|auf\s+deutsch|german\s+please)\b', re.I),
        "German",
        "de"
    ),
]

ILOCANO_WORDS = {
    'ania', 'ti', 'ket', 'nga', 'iti', 'met', 'laeng', 'nu', 'ngem', 'amin',
    'wen', 'haan', 'saan', 'apay', 'sadino', 'siasino', 'asinno', 'anya', 'manen',
    'kadwa', 'ayanna', 'dita', 'ditoy', 'sadiay', 'kayat', 'kayatko', 'kayatmo',
    'kanen', 'mangan', 'nangan', 'manganen', 'agbiag', 'naimbag', 'bigat', 'malem',
    'rabii', 'aldaw', 'agyaman', 'agyamanak', 'kabsat', 'gayyem', 'bassit', 'dakkel',
    'adayo', 'asideg', 'ubing', 'balay', 'danum', 'mabalin', 'kasano', 'ammo',
    'awan', 'adda', 'intayon', 'agyamannak', 'inapoy', 'dinengdeng', 'pinakbet',
    'siak', 'sika', 'isuna', 'dakami', 'datayo', 'dakayo', 'isuda', 'kukuak',
}

TAGALOG_WORDS = {
    'gusto', 'kumusta', 'kamusta', 'musta', 'ano', 'anong', 'bakit', 'paano',
    'kailan', 'saan', 'nasaan', 'sino', 'pwede', 'puwede', 'meron', 'mayroon',
    'wala', 'hindi', 'oo', 'opo', 'po', 'salamat', 'naman', 'talaga', 'kaya',
    'kasi', 'pero', 'dahil', 'yung', 'ung', 'mga', 'natin', 'namin', 'ninyo',
    'inyo', 'tayo', 'sila', 'ikaw', 'ako', 'siya', 'niya', 'akin', 'iyo', 'kaniya',
    'atin', 'amin', 'kanila', 'pala', 'daw', 'raw', 'magkano', 'ayaw', 'kuya',
    'ate', 'pre', 'tol', 'barkada', 'tulungan', 'ayos', 'sige', 'cge', 'ingat',
    'tangina', 'lodi', 'petmalu', 'charot', 'char', 'eme', 'ba', 'eh',
}

PORTUGUESE_WORDS = {
    'você', 'voce', 'vocês', 'voces', 'não', 'nao', 'obrigado', 'obrigada',
    'olá', 'ola', 'bom', 'boa', 'tarde', 'noite', 'tudo', 'bem', 'como',
    'estou', 'está', 'esta', 'estão', 'estao', 'fazer', 'pode', 'ajudar',
    'valeu', 'beleza', 'legal', 'sorvete', 'gostaria', 'falando', 'português',
    'portugues', 'brasileiro', 'aqui', 'mais', 'também', 'tambem', 'meu',
    'minha', 'dele', 'dela', 'isso', 'esse', 'essa', 'quero', 'quero-te',
}

SPANISH_WORDS = {
    'quiero', 'hola', 'cómo', 'como', 'estás', 'estas', 'buenos', 'buenas',
    'días', 'dias', 'tardes', 'noches', 'gracias', 'favor', 'qué', 'que',
    'tal', 'amigo', 'helado', 'estoy', 'está', 'hacer', 'puedes', 'puede',
    'ayuda', 'ayudar', 'hablar', 'español', 'espanol', 'bien', 'también',
    'tambien', 'dónde', 'donde', 'quién', 'quien', 'cuándo', 'cuando',
    'nosotros', 'ellos', 'ellas', 'usted', 'ustedes', 'pero', 'por', 'para',
}

FRENCH_WORDS = {
    'bonjour', 'salut', 'merci', 'beaucoup', 'plaît', 'plait', 'comment',
    'pourquoi', 'veux', 'voudrais', 'suis', 'glace', 'faire', 'pouvez',
    'parler', 'français', 'francais', 'avec', 'pour', 'très', 'tres',
    'bien', 'oui', 'non', 'projet', 'développeur', 'developpeur', 'voici',
}

GERMAN_WORDS = {
    'hallo', 'guten', 'morgen', 'abend', 'danke', 'vielen', 'bitte',
    'geht', 'geht\'s', 'gehts', 'möchte', 'mochte', 'will', 'bin',
    'ist', 'warum', 'nicht', 'sehr', 'gut', 'projekt', 'entwickler',
    'mit', 'für', 'fur', 'eis', 'essen', 'können', 'kannst', 'sprechen',
    'deutsch', 'ja', 'nein',
}

ENGLISH_WORDS = {
    'i', 'you', 'he', 'she', 'it', 'we', 'they', 'the', 'a', 'an', 'is',
    'are', 'was', 'were', 'have', 'has', 'had', 'do', 'does', 'did',
    'want', 'like', 'need', 'can', 'could', 'would', 'should', 'what',
    'where', 'when', 'why', 'how', 'who', 'which', 'this', 'that',
    'these', 'those', 'my', 'your', 'his', 'her', 'our', 'their',
    'ice', 'cream', 'project', 'developer', 'portfolio', 'tell',
    'explain', 'hello', 'hi', 'hey', 'morning', 'thanks', 'please',
    'about', 'with', 'from', 'some', 'any', 'much', 'many', 'good',
}

def detect_language(text: str) -> dict:
    if not text or not isinstance(text, str) or not text.strip():
        return {
            "detected_language": "English",
            "language_code": "en",
            "is_explicit_request": False
        }

    clean_text = text.strip()

    # 1. Explicit request
    for pattern, lang, code in EXPLICIT_REQUEST_PATTERNS:
        if pattern.search(clean_text):
            return {
                "detected_language": lang,
                "language_code": code,
                "is_explicit_request": True
            }

    # 2. Script detection
    # Japanese
    if re.search(r'[\u3040-\u309F\u30A0-\u30FF]', clean_text):
        return {
            "detected_language": "Japanese",
            "language_code": "ja",
            "is_explicit_request": False
        }

    # Korean
    if re.search(r'[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]', clean_text):
        return {
            "detected_language": "Korean",
            "language_code": "ko",
            "is_explicit_request": False
        }

    # Mandarin Chinese
    if re.search(r'[\u4E00-\u9FFF]', clean_text):
        return {
            "detected_language": "Mandarin Chinese",
            "language_code": "zh",
            "is_explicit_request": False
        }

    # Arabic
    if re.search(r'[\u0600-\u06FF]', clean_text):
        return {
            "detected_language": "Arabic",
            "language_code": "ar",
            "is_explicit_request": False
        }

    # Russian / Cyrillic
    if re.search(r'[\u0400-\u04FF]', clean_text):
        return {
            "detected_language": "Russian",
            "language_code": "ru",
            "is_explicit_request": False
        }

    # 3. Latin script phrase detection
    norm = clean_text.lower()

    if re.search(r'\b(ania ti|kayat ko|naimbag a|naimbag nga|bigat|malem|rabii|aldaw|agyamanak|kumusta kayo|awan ti)\b', norm):
        return {
            "detected_language": "Ilocano",
            "language_code": "ilo",
            "is_explicit_request": False
        }

    if re.search(r'\b(gusto ko|kumusta ka|kamusta ka|ano ang|pwede ba|anong oras|maraming salamat|magandang araw|magandang gabi|magandang umaga|ingat ka)\b', norm):
        return {
            "detected_language": "Filipino / Tagalog",
            "language_code": "tl",
            "is_explicit_request": False
        }

    if re.search(r'\b(eu quero|tudo bem|como voc[eê]|bom dia|boa tarde|boa noite|muito obrigado|por favor)\b', norm):
        return {
            "detected_language": "Brazilian Portuguese",
            "language_code": "pt-BR",
            "is_explicit_request": False
        }

    if re.search(r'\b(quiero helado|c[oó]mo est[aá]s|buenos d[ií]as|buenas tardes|buenas noches|muchas gracias|por favor|qu[eé] tal)\b', norm):
        return {
            "detected_language": "Spanish",
            "language_code": "es",
            "is_explicit_request": False
        }

    if re.search(r'\b(je veux|s[\' ]il vous pla[iî]t|comment allez[- ]vous|[cç]a va|tr[eè]s bien|merci beaucoup)\b', norm):
        return {
            "detected_language": "French",
            "language_code": "fr",
            "is_explicit_request": False
        }

    if re.search(r'\b(ich m[oö]chte|wie geht[\' ]?s|guten tag|guten morgen|guten abend|vielen dank)\b', norm):
        return {
            "detected_language": "German",
            "language_code": "de",
            "is_explicit_request": False
        }

    # Token scoring
    words = re.findall(r'[a-zA-Záéíóúüñãõçêâôàèìòù]+', norm)
    if not words:
        return {
            "detected_language": "English",
            "language_code": "en",
            "is_explicit_request": False
        }

    ilo_score = sum(1.5 for w in words if w in ILOCANO_WORDS)
    tl_score = sum(1.2 for w in words if w in TAGALOG_WORDS)
    pt_score = sum(1.2 for w in words if w in PORTUGUESE_WORDS)
    es_score = sum(1.2 for w in words if w in SPANISH_WORDS)
    fr_score = sum(1.2 for w in words if w in FRENCH_WORDS)
    de_score = sum(1.2 for w in words if w in GERMAN_WORDS)
    en_score = sum(1.0 for w in words if w in ENGLISH_WORDS)

    if re.search(r'\b(ano|ang|ng|mga|sa|ba|ko|mo|na|ito|nito|dito|kasi|naman|po|opo)\b', norm):
        tl_score += 2.0

    if re.search(r'\b(ti|ket|nga|iti|met|laeng|nu|haan|saan|ania|mangan)\b', norm):
        ilo_score += 2.5

    scores = [
        ("Ilocano", "ilo", ilo_score),
        ("Filipino / Tagalog", "tl", tl_score),
        ("Brazilian Portuguese", "pt-BR", pt_score),
        ("Spanish", "es", es_score),
        ("French", "fr", fr_score),
        ("German", "de", de_score),
        ("English", "en", en_score),
    ]

    scores.sort(key=lambda x: x[2], reverse=True)
    top = scores[0]

    if top[2] > 0:
        return {
            "detected_language": top[0],
            "language_code": top[1],
            "is_explicit_request": False
        }

    return {
        "detected_language": "English",
        "language_code": "en",
        "is_explicit_request": False
    }

def build_language_directive(detection: dict, user_message: str) -> str:
    lang = detection.get("detected_language", "English")
    is_explicit = detection.get("is_explicit_request", False)

    guidance = {
        "English": "Respond ENTIRELY in natural, friendly, conversational English. Do NOT answer in Tagalog or Taglish.",
        "Filipino / Tagalog": "Respond naturally in everyday Filipino / Tagalog / Taglish (e.g., 'Uy haha', 'Kamusta?', 'Ayos naman!'). Match casual Messenger/Discord style.",
        "Ilocano": "Respond naturally in everyday Ilocano (e.g., 'Naimbag nga aldaw!', 'Awan ti aniamanna', 'Kumusta kabsat?'). Jeho is a native from Bangued, Abra and studies in La Union, so Ilocano is genuine and authentic to him.",
        "Mandarin Chinese": "Respond naturally and fluently in Mandarin Chinese (中文), matching simplified or traditional characters according to user input.",
        "Brazilian Portuguese": "Respond naturally and fluently in Brazilian Portuguese (Português do Brasil), using natural casual grammar, phrasing, and friendly tone.",
        "Spanish": "Respond naturally and fluently in Spanish (Español), using natural friendly phrasing and conversational vocabulary.",
        "Japanese": "Respond naturally and fluently in Japanese (日本語), using polite yet approachable conversational tone (です/ます form).",
        "Korean": "Respond naturally and fluently in Korean (한국어), using friendly conversational honorifics (해요체).",
        "French": "Respond naturally and fluently in French (Français), with warm and friendly conversational phrasing.",
        "German": "Respond naturally and fluently in German (Deutsch), with friendly conversational phrasing.",
    }.get(lang, f"Respond naturally and fluently in {lang}.")

    return f"""═══════════════════════════════════════════════════════════════════
AUTOMATIC LANGUAGE MATCHING DIRECTIVE (MANDATORY FOR THIS TURN)
═══════════════════════════════════════════════════════════════════
TARGET RESPONSE LANGUAGE: {lang.upper()}
DETECTION TRIGGER: {"User explicitly requested this language" if is_explicit else f'Matched from visitor\'s latest message ("{user_message[:100]}")'}

STRICT EXECUTION REQUIREMENTS:
1. YOU MUST GENERATE YOUR ENTIRE RESPONSE IN {lang.upper()}.
2. Prioritize this latest message's language over previous conversation turns or defaults.
3. {guidance}
4. Do NOT translate the user's message unless explicitly asked.
5. Do NOT switch languages mid-response unless natural code-switching or preserving technical terms.
6. Preserve Jeho's authentic 19/20-year-old student persona, facts, and approachable personality."""

