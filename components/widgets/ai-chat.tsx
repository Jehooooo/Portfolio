'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import {
  MessageSquare,
  X,
  Send,
  RotateCcw,
  Copy,
  Check,
  FolderKanban,
  ArrowUpRight,
} from 'lucide-react'
import { profile } from '@/lib/portfolio-data'

type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
}

const PROJECT_PILL_MATCHERS = [
  {
    id: 'dmmmsu-disaster-system',
    label: 'View DMMMSU System',
    pattern: /(dmmmsu|disaster|emergency reports|incident)/i,
  },
  {
    id: 'smart-chicken-feeder',
    label: 'View Smart Feeder IoT',
    pattern: /(chicken feeder|poultry|automatic dispensing|esp32|ds-s020|ds3231|solar-powered)/i,
  },
  {
    id: 'bayanihan-hub',
    label: 'View Bayanihan Hub',
    pattern: /(bayanihan|donation|barter|biometric)/i,
  },
] as const

const STARTER_PROMPTS = [
  'Tell me about yourself',
  'What are your skills?',
  'Show me your projects',
  'Why should I hire you?',
]

const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hey! I'm Jehosue. Ask me anything about my projects, skills, experience, or what I'm currently learning.",
}

/** Parses inline markdown (**bold**, *italic*) */
function formatInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={i}>{part.slice(1, -1)}</em>
    }
    return part
  })
}

/** Parses markdown blocks (paragraphs, bullet lists, numbered lists, headings) */
function FormattedMessage({ content }: { content: string }) {
  if (!content) return null

  const blocks = content.split(/\n\n+/)

  return (
    <div className="space-y-2">
      {blocks.map((block, idx) => {
        const lines = block.trim().split('\n')

        // Bullet lists
        if (lines.length > 0 && lines.every((line) => /^[*-]\s+/.test(line.trim()))) {
          return (
            <ul key={idx} className="list-disc pl-4 space-y-1 my-1">
              {lines.map((line, lIdx) => {
                const cleanLine = line.trim().replace(/^[*-]\s+/, '')
                return <li key={lIdx}>{formatInline(cleanLine)}</li>
              })}
            </ul>
          )
        }

        // Numbered lists
        if (lines.length > 0 && lines.every((line) => /^\d+\.\s+/.test(line.trim()))) {
          return (
            <ol key={idx} className="list-decimal pl-4 space-y-1 my-1">
              {lines.map((line, lIdx) => {
                const cleanLine = line.trim().replace(/^\d+\.\s+/, '')
                return <li key={lIdx}>{formatInline(cleanLine)}</li>
              })}
            </ol>
          )
        }

        // Headings
        if (/^###\s+/.test(block.trim())) {
          return (
            <h4 key={idx} className="font-semibold text-sm mt-1 text-foreground">
              {formatInline(block.trim().replace(/^###\s+/, ''))}
            </h4>
          )
        }

        // Standard paragraph
        return (
          <p key={idx} className="leading-relaxed">
            {lines.map((line, lIdx) => (
              <span key={lIdx}>
                {lIdx > 0 && <br />}
                {formatInline(line)}
              </span>
            ))}
          </p>
        )
      })}
    </div>
  )
}

/** Generates a cryptographically strong, unpredictable identifier */
function generateSecureId(prefix: string): string {
  if (typeof crypto !== 'undefined') {
    if (typeof crypto.randomUUID === 'function') {
      return `${prefix}-${crypto.randomUUID().replace(/-/g, '')}`
    }
    if (typeof crypto.getRandomValues === 'function') {
      const bytes = new Uint8Array(16)
      crypto.getRandomValues(bytes)
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
      return `${prefix}-${hex}`
    }
  }
  return `${prefix}-${Date.now().toString(36)}`
}

export function AiChat() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId, setSessionId] = useState<string>('')
  const [visitorId, setVisitorId] = useState<string>('')
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const chatPanelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Persistent visitor identity across browser visits (CSPRNG)
    let vid = typeof window !== 'undefined' ? localStorage.getItem('ai_jehosue_visitor_id') : null
    if (!vid) {
      vid = generateSecureId('vis')
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('ai_jehosue_visitor_id', vid)
        } catch {
          // Ignore localStorage quota errors
        }
      }
    }
    setVisitorId(vid)

    // Ephemeral session identity (per-tab/browser lifecycle, CSPRNG)
    let sid = typeof window !== 'undefined' ? sessionStorage.getItem('ai_jehosue_session_id') : null
    if (!sid) {
      sid = generateSecureId('session')
      if (typeof window !== 'undefined') {
        try {
          sessionStorage.setItem('ai_jehosue_session_id', sid)
        } catch {
          // Ignore sessionStorage quota errors
        }
      }
    }
    setSessionId(sid)

    // Restore persistent chat history from localStorage with strict validation
    try {
      const saved = localStorage.getItem('ai_jehosue_chat_history')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          const validated: Message[] = parsed
            .filter(
              (m: unknown): m is Message =>
                Boolean(
                  m &&
                    typeof m === 'object' &&
                    'role' in m &&
                    ('role' in m ? m.role === 'user' || m.role === 'assistant' : false) &&
                    'content' in m &&
                    typeof (m as { content: unknown }).content === 'string' &&
                    (m as { content: string }).content.trim().length > 0,
                ),
            )
            .slice(-50) // Bound to last 50 messages to prevent memory exhaustion
            .map((m, idx) => ({
              id: typeof m.id === 'string' && m.id ? m.id.slice(0, 64) : `hist-${idx}`,
              role: m.role,
              content: m.content.slice(0, 8192), // Cap maximum message size
            }))

          if (validated.length > 0) {
            setMessages(validated)
          }
        }
      }
    } catch (err) {
      console.warn('Could not restore chat history', err)
    }

    // Maintain conversation continuity: Load stored conversation history with visitor verification
    if (sid && vid) {
      fetch(`/api/conversations?session_id=${encodeURIComponent(sid)}`, {
        headers: { 'x-visitor-id': vid },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.found && Array.isArray(data.messages) && data.messages.length > 0) {
            const dbMessages: Message[] = data.messages
              .filter((m: any) => m && typeof m.content === 'string' && m.content.trim().length > 0)
              .map((m: any) => ({
                id: m.id || `msg-${Date.now()}`,
                role: m.role === 'user' ? 'user' : 'assistant',
                content: m.content,
              }))

            if (dbMessages.length > 0) {
              setMessages((prev) => {
                // Only replace if current is just welcome message or fewer messages
                if (prev.length <= 1 && prev[0]?.id === 'welcome') {
                  return [WELCOME_MESSAGE, ...dbMessages]
                }
                return prev
              })
            }
          }
        })
        .catch((err) => {
          console.warn('[AiChat] Could not sync conversation history from database:', err)
        })
    }
  }, [])

  // Persist messages to localStorage when idle (bounded to last 50 items)
  useEffect(() => {
    if (!isLoading && messages.length > 0) {
      const toStore = messages
        .filter((m) => m.content.trim().length > 0)
        .slice(-50)
      if (toStore.length > 0) {
        try {
          localStorage.setItem('ai_jehosue_chat_history', JSON.stringify(toStore))
        } catch {
          // Ignore quota errors
        }
      }
    }
  }, [messages, isLoading])

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
    }

    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setInput('')
    setIsLoading(true)

    // Create a placeholder assistant message for streaming
    const assistantId = (Date.now() + 1).toString()
    setMessages((prev) => [
      ...prev,
      { id: assistantId, role: 'assistant', content: '' },
    ])

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitor_id: visitorId,
          session_id: sessionId,
          messages: updatedMessages
            .filter((m) => m.id !== 'welcome')
            .map((m) => ({
              id: m.id,
              role: m.role,
              content: m.content,
            })),
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to get response')
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) throw new Error('No reader available')

      let accumulated = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        accumulated += chunk

        // Update the assistant message with accumulated text
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, content: accumulated } : m,
          ),
        )
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
              ...m,
              content:
                "I'm taking a quick breather at the moment! Feel free to explore my featured projects or message me directly using the contact form below.",
            }
            : m,
        ),
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  const handleCopy = (id: string, text: string) => {
    if (!text || typeof navigator === 'undefined') return
    navigator.clipboard.writeText(text)
    setCopiedMessageId(id)
    setTimeout(() => setCopiedMessageId(null), 2000)
  }

  const resetChat = () => {
    const newSid = generateSecureId('session')
    setSessionId(newSid)
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('ai_jehosue_session_id', newSid)
      localStorage.removeItem('ai_jehosue_chat_history')
    }
    setMessages([WELCOME_MESSAGE])
  }

  const showStarters = messages.length <= 1

  return (
    <>
      {/* Floating Action Button */}
      <button
        id="ai-chat-fab"
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`chat-fab chat-fab-glow fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#1c1815] text-[#f9f0e0] dark:bg-white dark:text-[#0a0a0a] shadow-2xl border border-black/10 dark:border-white/30 transition-all duration-300 hover:scale-110 active:scale-95 ${
          isOpen ? 'rotate-90' : ''
        }`}
        aria-label={isOpen ? 'Close AI chat' : 'Open AI chat'}
      >
        {isOpen ? (
          <X size={22} className="text-[#f9f0e0] dark:text-[#0a0a0a]" />
        ) : (
          <div className="relative flex items-center justify-center">
            <MessageSquare size={22} className="text-[#f9f0e0] dark:text-[#0a0a0a]" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 ring-2 ring-[#1c1815] dark:ring-white" />
            </span>
          </div>
        )}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div
          ref={chatPanelRef}
          role="dialog"
          aria-label="Chat with Jehosue"
          className="chat-panel fixed bottom-24 right-4 sm:right-6 z-50 flex flex-col rounded-3xl shadow-2xl transition-all animate-in fade-in zoom-in-95 duration-200"
          style={{
            width: 'min(400px, calc(100vw - 2rem))',
            height: 'min(580px, calc(100vh - 8rem))',
          }}
        >
          {/* Header */}
          <div className="chat-header flex items-center justify-between px-5 py-4 border-b border-border/50">
            <div className="flex items-center gap-3">
              <div className="relative h-9 w-9 shrink-0">
                <div className="h-9 w-9 rounded-full overflow-hidden ring-1 ring-border shadow-sm bg-muted">
                  <img
                    src={profile.avatarUrl || '/images/profile.png'}
                    alt={profile.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-background" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold tracking-tight text-foreground">
                    Jehosue
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Ask me anything about my work
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={resetChat}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                aria-label="Reset conversation"
                title="Reset conversation"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                aria-label="Close chat"
                title="Close chat"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="chat-messages flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`chat-bubble max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${message.role === 'user'
                    ? 'chat-bubble-user'
                    : 'chat-bubble-assistant'
                    }`}
                >
                  {message.content ? (
                    <>
                      {message.role === 'assistant' ? (
                        <FormattedMessage content={message.content} />
                      ) : (
                        message.content
                      )}

                      {/* Interactive Actions & Copy for Assistant Messages */}
                      {message.role === 'assistant' && (
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-border/40 pt-2 text-[11px] text-muted-foreground">
                          {/* Project Jump Pills */}
                          {PROJECT_PILL_MATCHERS.filter((matcher) =>
                            matcher.pattern.test(message.content),
                          )
                            .slice(0, 3)
                            .map((matcher) => (
                              <button
                                key={matcher.id}
                                type="button"
                                onClick={() => {
                                  window.dispatchEvent(
                                    new CustomEvent('open-project', {
                                      detail: { id: matcher.id },
                                    }),
                                  )
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-600 transition-colors hover:bg-emerald-500/20 dark:text-emerald-400"
                                title={`Open ${matcher.label} Modal`}
                              >
                                <FolderKanban size={12} />
                                <span>{matcher.label}</span>
                                <ArrowUpRight size={11} />
                              </button>
                            ))}

                          {/* 1-Click Copy Button */}
                          <button
                            type="button"
                            onClick={() => handleCopy(message.id, message.content)}
                            className="ml-auto inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
                            title="Copy response to clipboard"
                          >
                            {copiedMessageId === message.id ? (
                              <>
                                <Check size={12} className="text-emerald-500" />
                                <span className="text-[10px] font-medium text-emerald-500">
                                  Copied
                                </span>
                              </>
                            ) : (
                              <>
                                <Copy size={12} />
                                <span className="text-[10px]">Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <span className="typing-indicator">
                      <span />
                      <span />
                      <span />
                    </span>
                  )}
                </div>
              </div>
            ))}

            {isLoading && messages[messages.length - 1]?.content !== '' && (
              <div className="flex justify-start">
                <div className="chat-bubble chat-bubble-assistant max-w-[85%] rounded-2xl px-4 py-2.5">
                  <span className="typing-indicator">
                    <span />
                    <span />
                    <span />
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Starter Prompts */}
          {showStarters && (
            <div className="px-4 pb-2 flex flex-wrap gap-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  disabled={isLoading}
                  className="chat-starter-btn rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-200 disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="chat-input-area flex items-end gap-2 rounded-b-2xl px-4 py-3"
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything..."
              rows={1}
              disabled={isLoading}
              className="chat-textarea flex-1 resize-none rounded-xl px-3.5 py-2.5 text-sm outline-none placeholder:text-muted-foreground disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="chat-send-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-200 disabled:opacity-30"
              aria-label="Send message"
            >
              <Send size={16} />
            </button>
          </form>

          {/* Privacy Notice */}
          <div className="px-4 pb-2 text-center">
            <p className="text-[10px] text-muted-foreground/80">
              Conversations may be stored to help me improve :)
            </p>
          </div>
        </div>
      )}
    </>
  )
}