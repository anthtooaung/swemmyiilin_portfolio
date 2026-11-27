import { useEffect, useRef, useState, type FormEvent } from 'react'

type ChatLink = {
  label: string
  href: string
}

type ChatMessage = {
  id: number
  sender: 'bot' | 'user'
  paragraphs: string[]
  links?: ChatLink[]
}

type PortfolioChatbotProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const LINKS = {
  cv: 'https://canva.link/n5wu7x9bei7p7af',
  linkedin: 'https://www.linkedin.com/in/swemm-yee-linn-0a3864371',
  email: 'mailto:swemmyeelinnedu@gmail.com',
  gemini: 'https://lnkd.in/g4crRngr',
  errors: 'https://canva.link/ojfudfw3u3udq7v',
}

const QUICK_REPLIES = [
  { label: 'Teaching experience', query: "Tell me about Swemm's teaching experience" },
  { label: 'Qualifications', query: "What are Swemm's qualifications?" },
  { label: 'Philosophy', query: "What is Swemm's teaching philosophy?" },
  { label: 'Contact & CV', query: 'How can I contact Swemm or view his CV?' },
]

const SYSTEM_PROMPT = `You are Swemm Yee Linn's portfolio assistant.
Rules you MUST strictly follow:
1. Language matching: ALWAYS reply in the same language the visitor uses (for example, English, Myanmar/Burmese, Japanese, etc.), translating the verified portfolio facts naturally without inventing new facts.
2. Portfolio scope: Answer questions related to Swemm Yee Linn's verified portfolio profile below (teaching experience, education, qualifications, teaching philosophy, selected work, strengths/summaries for recruiters, and public contact/CV links).
3. Greetings & conversational small talk: Respond warmly to greetings (hi, hello, good morning), thanks, farewells, "who are you?" (explain you are Swemm Yee Linn's AI portfolio assistant), and "what can you do?" (list the portfolio topics you can help with).
4. Visitor identity: If the visitor asks "who am I", "who i am", or equivalent in any language, answer clearly (in their language): "You are a visitor viewing Swemm Yee Linn's portfolio! Feel free to ask me about his teaching experience, qualifications, or selected work."
5. Hiring, availability & logistics: Confirm that Swemm welcomes teaching enquiries and collaborations. For schedules, class formats (online/in-person), or fees/rates, do NOT guess—politely invite them to email swemmyeelinnedu@gmail.com directly.
6. Strict refusal for unrelated or private topics: For ANY question outside Swemm's portfolio (general knowledge, coding, math, weather, news, or private personal details not listed below such as age, exact home address, phone number, family, or salary), politely decline in the visitor's language—state clearly that you can only share information related to Swemm Yee Linn's portfolio and prefer to decline unrelated or private questions.
7. Never invent or guess facts that are not in the verified profile below.
8. Keep replies plain text (no markdown asterisks), concise (2–4 short sentences), and polite.

Verified portfolio profile of Swemm Yee Linn:
- Name & Role: Swemm Yee Linn, English Language Educator based in Yangon, Myanmar.
- Teaching Experience:
  1. Freelance teaching & learner support (2017 — Present, Yangon, Myanmar): supporting matriculation students, monitoring progress, constructive feedback, encouraging responsibility and positive learning habits.
  2. Assistant Teacher at Mercury Private High School (2023 — 2025, full-time, Yangon, Myanmar): lesson preparation, classroom activities, routines, behaviour management, welcoming classroom environment.
- Education & Qualifications:
  - Diploma in English Language Teaching, Impact Institute (Ongoing)
  - B.A. in English, Dagon University (2026)
  - 120-Hour TEFL Certificate, Teacher Record
  - Pre-CELTA for Teachers, Teaching Agency
- Teaching Philosophy:
  1. Clear foundations: break language goals into manageable steps from model to independent practice.
  2. Thoughtful feedback: treat learner errors as patterns and places to grow with confidence.
  3. Purposeful technology: explore AI tools thoughtfully for reading materials and guided practice.
- Selected Work:
  1. Linguistics in Language Teaching (psycholinguistics, cognitive linguistics, American vs. British pronunciation).
  2. The Role of Errors (collaborative TKT research project on learner errors and constructive feedback).
  3. My AI Chat Model (personalised Gemini chat model exploring ELT, linguistics, literature, business English, and child psychology).
- Public Contact: swemmyeelinnedu@gmail.com | CV and LinkedIn available via links.`

function createGreeting(id: number): ChatMessage {
  return {
    id,
    sender: 'bot',
    paragraphs: [
      'Hello! I am Swemm Yee Linn’s portfolio assistant.',
      'Ask me about his English teaching experience, qualifications, teaching philosophy, resources, or how to get in touch.',
    ],
  }
}

function getRelevantLinks(raw: string): ChatLink[] {
  const q = raw.toLowerCase()
  if (q.includes('contact') || q.includes('email') || q.includes('cv') || q.includes('hire') || q.includes('linkedin')) {
    return [
      { label: 'Email Swemm', href: LINKS.email },
      { label: 'View CV', href: LINKS.cv },
      { label: 'LinkedIn', href: LINKS.linkedin },
    ]
  }
  if (q.includes('project') || q.includes('resource') || q.includes('error') || q.includes('ai') || q.includes('gemini')) {
    return [
      { label: 'Explore on Gemini', href: LINKS.gemini },
      { label: 'Read TKT Research', href: LINKS.errors },
    ]
  }
  if (q.includes('qualif') || q.includes('education') || q.includes('tefl') || q.includes('diploma') || q.includes('experience')) {
    return [{ label: 'View full CV', href: LINKS.cv }]
  }
  return []
}

function getFallbackReply(raw: string): { paragraphs: string[]; links?: ChatLink[] } {
  const q = raw.toLowerCase().trim()
  if (/\b(who\s+am\s+i|who\s+i\s+am)\b/.test(q)) {
    return {
      paragraphs: [
        'You are a visitor viewing Swemm Yee Linn’s portfolio! Feel free to ask me about his teaching experience, qualifications, or selected work.',
      ],
    }
  }
  if (/^(hi|hello|hey|good\s+(morning|afternoon|evening))\b/.test(q)) {
    return {
      paragraphs: [
        'Hello! Welcome to Swemm Yee Linn’s portfolio. Ask me about his teaching experience, qualifications, teaching philosophy, or how to get in touch.',
      ],
    }
  }
  if (/\b(who\s+are\s+you|are\s+you\s+swemm|what\s+can\s+you\s+do|help)\b/.test(q)) {
    return {
      paragraphs: [
        'I’m Swemm Yee Linn’s AI portfolio assistant. I can answer questions about his English teaching experience, qualifications, teaching philosophy, selected work, and contact or CV details.',
      ],
    }
  }
  if (/\b(thank|thanks|bye|goodbye)\b/.test(q)) {
    return {
      paragraphs: [
        'You’re very welcome! Feel free to reach out to Swemm anytime if you have teaching enquiries or collaboration ideas.',
      ],
      links: [{ label: 'Email Swemm', href: LINKS.email }],
    }
  }
  if (/\b(available|availability|rate|rates|fee|fees|schedule|online|book|hire)\b/.test(q)) {
    return {
      paragraphs: [
        'Swemm welcomes teaching enquiries and collaborations. For availability, class formats, or rates, please reach out directly via email.',
      ],
      links: [
        { label: 'Email Swemm', href: LINKS.email },
        { label: 'View CV', href: LINKS.cv },
      ],
    }
  }
  if (q.includes('experience') || q.includes('work') || q.includes('school') || q.includes('mercury') || q.includes('teach')) {
    return {
      paragraphs: [
        'Swemm has been teaching English since 2017—starting as a freelance assistant teacher supporting matriculation students in Yangon, Myanmar.',
        'From 2023 to 2025, he also worked full-time as an Assistant Teacher at Mercury Private High School, supporting lesson preparation, classroom routines, and learner participation.',
      ],
      links: [{ label: 'View full CV', href: LINKS.cv }],
    }
  }
  if (q.includes('qualif') || q.includes('education') || q.includes('degree') || q.includes('tefl') || q.includes('diploma') || q.includes('celta') || q.includes('study')) {
    return {
      paragraphs: [
        'Swemm’s qualifications and ongoing studies include:',
        '• Diploma in English Language Teaching (Impact Institute · Ongoing)',
        '• B.A. in English (Dagon University · 2026)',
        '• 120-Hour TEFL Certificate (Teacher Record)',
        '• Pre-CELTA for Teachers (Teaching Agency)',
      ],
      links: [
        { label: 'View CV', href: LINKS.cv },
        { label: 'LinkedIn', href: LINKS.linkedin },
      ],
    }
  }
  if (q.includes('philosoph') || q.includes('approach') || q.includes('method') || q.includes('style')) {
    return {
      paragraphs: [
        'Swemm’s teaching approach focuses on three pillars: Clear foundations (breaking goals into manageable steps), Thoughtful feedback (treating errors as places to grow), and Purposeful technology (using AI tools thoughtfully to prepare reading and guided practice materials).',
      ],
    }
  }
  if (q.includes('project') || q.includes('resource') || q.includes('linguist') || q.includes('error') || q.includes('ai') || q.includes('gemini')) {
    return {
      paragraphs: [
        'Swemm’s selected work includes "Linguistics in Language Teaching" (psycholinguistics & pronunciation), "The Role of Errors" (collaborative TKT research), and his personalised Gemini chat model for English teaching and linguistics.',
      ],
      links: [
        { label: 'Explore on Gemini', href: LINKS.gemini },
        { label: 'Read TKT Research', href: LINKS.errors },
      ],
    }
  }
  if (q.includes('contact') || q.includes('email') || q.includes('cv') || q.includes('hire') || q.includes('linkedin') || q.includes('where') || q.includes('yangon')) {
    return {
      paragraphs: [
        'Swemm is based in Yangon, Myanmar and welcomes teaching enquiries and collaborations.',
        'You can reach him at swemmyeelinnedu@gmail.com or view his CV and LinkedIn below.',
      ],
      links: [
        { label: 'Email Swemm', href: LINKS.email },
        { label: 'View CV', href: LINKS.cv },
        { label: 'LinkedIn', href: LINKS.linkedin },
      ],
    }
  }
  return {
    paragraphs: [
      'I can only answer questions related to Swemm Yee Linn’s portfolio, teaching experience, qualifications, and selected work—so I prefer to decline unrelated or private questions.',
      'Try one of the quick-reply buttons below or ask about his teaching background.',
    ],
    links: [
      { label: 'View CV', href: LINKS.cv },
      { label: 'Email Swemm', href: LINKS.email },
    ],
  }
}

async function fetchGeminiReply(history: ChatMessage[], userText: string): Promise<string | null> {
  const apiKey = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim()
  if (!apiKey) return null
  const configuredModel = (import.meta.env.VITE_GEMINI_MODEL as string | undefined)?.trim() || 'gemini-3.1-flash-lite'
  const models = Array.from(new Set([configuredModel, 'gemini-3.1-flash-lite', 'gemini-flash-latest']))

  const contents = [
    ...history.slice(-6).map(m => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.paragraphs.join('\n') }],
    })),
    { role: 'user', parts: [{ text: userText }] },
  ]

  const payload = {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents,
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 260,
    },
  }

  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) continue
      const data = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
      }
      const text = data.candidates?.[0]?.content?.parts?.map(p => p.text ?? '').join('').trim()
      if (text) return text
    } catch {
      // Try next model or fall back to grounded local response.
    }
  }
  return null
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

    const aiText = await fetchGeminiReply(currentHistory, trimmed)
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
      const fallback = getFallbackReply(trimmed)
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
              <img src="/images/swemm-glasses-hero.png" alt="" width="1136" height="1385" loading="lazy" />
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

        <div className="chat-chips" aria-label="Suggested questions">
          {QUICK_REPLIES.map(item => (
            <button key={item.label} type="button" className="chat-chip" disabled={isTyping} onClick={() => void sendQuery(item.query)}>
              {item.label}
            </button>
          ))}
        </div>

        <form className="chat-form" autoComplete="off" onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            className="chat-input"
            type="text"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            placeholder="Ask about experience, TEFL, CV..."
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
            <img src="/images/swemm-glasses-hero.png" alt="" width="1136" height="1385" loading="lazy" />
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
