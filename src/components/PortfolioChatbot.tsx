import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  QUICK_REPLIES,
  SYSTEM_PROMPT,
  createGreeting,
  getFallbackReply,
  getRelevantLinks,
  qualificationReply,
  type ChatMessage,
} from './chatbotReplies'

type PortfolioChatbotProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

async function fetchGeminiReply(history: ChatMessage[], userText: string): Promise<string | null> {
  const apiKey = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim()
  if (!apiKey) return null
  const configuredModel = (import.meta.env.VITE_GEMINI_MODEL as string | undefined)?.trim() || 'gemini-3.1-flash-lite'
  const models = Array.from(new Set([configuredModel, 'gemini-3.1-flash-lite', 'gemini-2.5-flash-lite', 'gemini-flash-latest']))

  const contents = [
    ...history.slice(-10).map(m => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.paragraphs.join('\n') }],
    })),
    { role: 'user', parts: [{ text: userText }] },
  ]

  const payload = {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents,
    generationConfig: {
      temperature: 0.65,
      topP: 0.9,
      maxOutputTokens: 1024,
    },
  }

  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        signal: AbortSignal.timeout(10000),
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        const error = (await response.json().catch(() => null))?.error
        console.warn('Gemini request failed', response.status, error?.status,
          /location is not supported/i.test(error?.message ?? '') ? 'Unsupported request location' : model)
        if (response.status === 404) continue
        return null
      }
      const data = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
      }
      const text = data.candidates?.[0]?.content?.parts?.map(p => p.text ?? '').join('').trim()
      if (text) return text
    } catch {
      console.warn('Gemini unavailable or timed out')
      return null
    }
  }
  return null
}

function getRecentBotReplies(history: ChatMessage[]): string[] {
  return history
    .filter(m => m.sender === 'bot')
    .map(m => m.paragraphs.join('\n').trim())
}

export function PortfolioChatbot({ open, onOpenChange }: PortfolioChatbotProps) {
  const nextIdRef = useRef(2)
  const requestIdRef = useRef(0)
  const messagesRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createGreeting(1)])
  const [inputValue, setInputValue] = useState('')
  const [isTyping, setIsTyping] = useState(false)

  useEffect(() => {
    if (!open) return
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 180)
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onOpenChange])

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight
    }
  }, [messages, isTyping, open])

  async function sendQuery(text: string) {
    const trimmed = text.trim()
    if (!trimmed || isTyping) return
    const reqId = ++requestIdRef.current
    const userId = nextIdRef.current++
    const currentHistory = messages
    setMessages(prev => [...prev, { id: userId, sender: 'user', paragraphs: [trimmed] }])
    setInputValue('')
    setIsTyping(true)

    const previous = currentHistory.filter(m => m.sender === 'user').at(-1)?.paragraphs.join(' ')
    const course = qualificationReply(trimmed, previous)
    const aiText = course ? null : await fetchGeminiReply(currentHistory, trimmed)
    if (reqId !== requestIdRef.current) return

    const botId = nextIdRef.current++
    setIsTyping(false)
    if (aiText) {
      const paragraphs = aiText
        .split(/\n{2,}/)
        .map(p => p.trim())
        .filter(Boolean)
      const links = getRelevantLinks(trimmed)
      setMessages(prev => [...prev, { id: botId, sender: 'bot', paragraphs, links: links.length ? links : undefined }])
    } else {
      const fallback = course ?? getFallbackReply(trimmed, getRecentBotReplies(currentHistory), previous)
      setMessages(prev => [...prev, { id: botId, sender: 'bot', paragraphs: fallback.paragraphs, links: fallback.links }])
    }
  }

  function handleReset() {
    requestIdRef.current++
    setIsTyping(false)
    setInputValue('')
    setMessages([createGreeting(nextIdRef.current++)])
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    void sendQuery(inputValue)
  }

  return (
    <>
      <section
        id="portfolio-chat-drawer"
        className={open ? 'chat-drawer is-open' : 'chat-drawer'}
        role="dialog"
        aria-label="Swemm Yee Linn portfolio assistant"
        aria-modal="false"
        aria-hidden={!open}
      >
        <header className="chat-header">
          <div className="chat-header-info">
            <span className="chat-avatar">
              <img src="/images/swemm-glasses-hero.webp" alt="" width="1136" height="1385" loading="lazy" />
            </span>
            <div>
              <div className="chat-header-title">Swemm’s Assistant</div>
              <div className="chat-header-sub">
                <span className="chat-status-dot" aria-hidden="true" /> Portfolio guide · AI powered
              </div>
            </div>
          </div>
          <div className="chat-header-actions">
            <button type="button" className="chat-icon-btn" aria-label="Reset conversation" title="Reset conversation" onClick={handleReset}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button type="button" className="chat-icon-btn" aria-label="Close chat" title="Close chat" onClick={() => onOpenChange(false)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </header>

        <div ref={messagesRef} className="chat-messages" aria-live="polite">
          {messages.map(msg => (
            <div key={msg.id} className={`chat-msg ${msg.sender}`}>
              {msg.paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
              {msg === messages[0] && <div className="chat-chips" role="group" aria-label="Suggested questions">
                {QUICK_REPLIES.map(question => <button key={question} type="button" className="chat-chip" disabled={isTyping} onClick={() => void sendQuery(question)}>
                  {question}<span aria-hidden="true">→</span>
                </button>)}
              </div>}
              {msg.links && msg.links.length > 0 && (
                <div className="chat-msg-links">
                  {msg.links.map(link => (
                    <a
                      key={link.label}
                      className="chat-msg-link"
                      href={link.href}
                      target={link.href.startsWith('mailto:') ? undefined : '_blank'}
                      rel={link.href.startsWith('mailto:') ? undefined : 'noreferrer'}
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
          {isTyping && (
            <div className="chat-msg bot chat-typing" aria-label="Assistant is typing">
              <span />
              <span />
              <span />
            </div>
          )}
        </div>

        <form className="chat-form" autoComplete="off" onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            className="chat-input"
            type="text"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            placeholder="Ask about Swemm’s work…"
            aria-label="Type your message"
            tabIndex={open ? 0 : -1}
          />
          <button type="submit" className="chat-send" disabled={isTyping} aria-label="Send message" tabIndex={open ? 0 : -1}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </form>
      </section>

      <button
        type="button"
        className="chat-launcher"
        aria-expanded={open}
        aria-controls="portfolio-chat-drawer"
        aria-label={open ? 'Close portfolio assistant' : "Ask Swemm's AI"}
        onClick={() => onOpenChange(!open)}
      >
        <span className="chat-launcher-avatar-wrap">
          <span className="chat-avatar">
            <img src="/images/swemm-glasses-hero.webp" alt="" width="1136" height="1385" loading="lazy" />
          </span>
          <span className="chat-launcher-dot" aria-hidden="true" />
        </span>
        <span className="chat-launcher-label-wrap">
          <span className="chat-launcher-label">Ask Swemm’s AI</span>
        </span>
      </button>
    </>
  )
}
