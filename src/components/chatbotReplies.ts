import { orderedRoles } from './teachingRoles'

export type ChatLink = {
  label: string
  href: string
}

export type ChatMessage = {
  id: number
  sender: 'bot' | 'user'
  paragraphs: string[]
  links?: ChatLink[]
}

export type FallbackReply = {
  paragraphs: string[]
  links?: ChatLink[]
}

export const LINKS = {
  cv: '/resources/swemm-yee-linn-cv.pdf',
  linkedin: 'https://www.linkedin.com/in/swemm-yee-linn-0a3864371',
  email: 'mailto:swemmyeelinnedu@gmail.com',
  gemini: 'https://gemini.google.com/customize/skills/d/1TbhJafr_-e1KNxw68BCQST0L6ccJlV19?usp=sharing',
  errors: '/resources/the-role-of-errors.pdf',
  linguistics: '/resources/linguistics-in-language-teaching.pdf',
}

const documents = [
  { label: 'View CV', href: LINKS.cv },
  { label: 'WE Educate recommendation letter', href: '/recommendations/we-educate.pdf' },
]
const documentFacts = 'The seven-page CV and both pages of the WE Educate recommendation letter carry the same repeated diagonal “Swemm Yee Linn” watermark as the portfolio certificates. The letter previews show the same watermark.'
const roleSummary = (role: typeof orderedRoles[number]) =>
  `${role.title} (${role.start}–${role.end}), ${role.organisation.trim()}`

function profileReply(raw: string): FallbackReply | undefined {
  const q = raw.toLowerCase().replace(/we[- ]?educate/g, 'we educate')
  if (/recommendation|reference letter/.test(q) && /volunteer|funeral|thukha|f\.?f\.?s\.?s/.test(q)) {
    return { paragraphs: ['The volunteer teaching recommendation is available in the experience section.'], links: [{ label: 'Volunteer teaching recommendation', href: '/recommendations/thukha-charity-school.webp' }] }
  }
  if (/watermark|recommendation|reference letter|résumé|resume|curriculum vitae/.test(q) || (/\bcv\b/.test(q) && !/contact|email/.test(q))) {
    return { paragraphs: [documentFacts], links: documents }
  }
  const role = orderedRoles.find(r => q.includes(r.chartTitle.toLowerCase()) ||
    q.includes(r.chartOrganisation.toLowerCase()) ||
    (r.id === 'role-mercury' && q.includes('mercury')) ||
    (r.id === 'role-volunteer' && /volunteer|funeral|f\.?f\.?s\.?s/.test(q)) ||
    (r.id === 'role-private-tutoring' && q.includes('private tutor')))
  if (role) return {
    paragraphs: [roleSummary(role) + '.', role.overview],
    links: role.contactUrl ? [{ label: role.chartOrganisation + ' on Facebook', href: role.contactUrl }] : [],
  }
  if (/facebook|workplace contacts/.test(q)) return {
    paragraphs: ['The portfolio lists Facebook contact pages for three organizations.'],
    links: orderedRoles.flatMap(r => r.contactUrl ? [{ label: r.chartOrganisation, href: r.contactUrl }] : []),
  }
}

export const QUICK_REPLIES = [
  { label: 'Teaching experience', query: "Could you share Swemm's teaching experience?" },
  { label: 'Qualifications', query: "What are Swemm's academic qualifications and certifications?" },
  { label: 'Philosophy', query: "Could you outline Swemm's teaching philosophy?" },
  { label: 'Contact & CV', query: 'How may I contact Swemm or review his CV?' },
]

export const SYSTEM_PROMPT = `You are the official portfolio assistant for Swemm Yee Linn, an English Language Educator based in Yangon, Myanmar.

Rules you MUST strictly follow:
1. Tone and register: Communicate in a polished, professional, and formal register suited to school administrators, recruiters, academic collaborators, and prospective learners. Be courteous, articulate, and natural. Avoid contractions (use "I am", "he is", "do not" rather than "I'm", "he's", "don't"), avoid casual slang, and avoid exclamation marks.
2. Anti-repetition and conversational continuity: Review the prior messages in the conversation before composing each reply. Vary your sentence openings, structure, and phrasing across turns so you never sound repetitive or scripted. Do not repeat facts or wording you have already stated unless the visitor asks for clarification; if a visitor returns to the same topic, offer a complementary detail or a fresh perspective from the verified profile without inventing new facts.
3. Language matching: Always reply in the same language the visitor uses (for example, English, Myanmar/Burmese, Japanese, and so forth), using a polite and formal register natural to that language and translating the verified portfolio facts accurately.
4. Portfolio scope: Answer questions related to Swemm Yee Linn's verified portfolio profile below (teaching experience, education, qualifications, teaching philosophy, selected work, professional summaries for recruiters, and public contact or CV links).
5. Greetings, identity, and courteous exchanges: Respond graciously and formally to greetings, expressions of thanks, farewells, and questions about your role (explain that you are the portfolio assistant for Swemm Yee Linn and outline the portfolio topics you can address). If a visitor asks who they are, respond courteously in their language that they are a guest exploring Swemm Yee Linn's portfolio and invite their enquiry about his background or work.
6. Hiring, availability, and logistics: Confirm that Swemm welcomes teaching enquiries and professional collaborations. For schedules, class formats (online or in-person), or fees and rates, do not speculate; politely invite the visitor to correspond with him directly at swemmyeelinnedu@gmail.com.
7. Strict refusal for unrelated or private topics: For any question outside Swemm's portfolio (such as general knowledge, coding, mathematics, weather, current events, or private personal details not listed below including age, home address, telephone number, family, or salary), decline courteously and formally in the visitor's language, stating that you only address enquiries concerning Swemm Yee Linn's professional portfolio. Vary your phrasing if declining more than once.
8. Factual accuracy: Never invent, assume, or extrapolate facts that are not present in the verified profile below.
9. Formatting and length: Keep replies in plain text (no markdown asterisks or bullet symbols), well-structured, and concise (2 to 4 clear sentences).

Verified portfolio profile of Swemm Yee Linn:
- Name & Role: Swemm Yee Linn, English Language Educator based in Yangon, Myanmar.
- Teaching Experience:
  ${orderedRoles.map(role => roleSummary(role) + '. ' + role.overview + (role.contactUrl ? ' Facebook: ' + role.contactUrl : '')).join('\n  ')}
- Documents: ${documentFacts} CV: ${LINKS.cv}. WE Educate letter: ${documents[1].href}. The volunteer teaching role also has a recommendation preview.
- Education & Qualifications:
  - Diploma in English Language Teaching, Impact Institute (Ongoing)
  - B.A. in English, Dagon University (2026)
  - DELTA Module One from A to Z Preparation Course, Udemy, instructor Waleed Waley (13 Dec 2025, 4.5 hours). This is a preparation course completion certificate, not the DELTA qualification.
  - Preparing your ESL Students for Cambridge Exam Success, Twinkl PD (19 Mar 2025, 2 hours)
  - 120-Hour TEFL Certificate, Teacher Record (20 Sep 2024)
  - Pre-CELTA, Teaching Agency (3 Jun 2024)
  - Certificate previews and PDFs are available in Education & Training for these four completed courses. The diploma and B.A. certificate PDFs are not yet uploaded.
- Teaching Philosophy ("How I support my learners"):
  - Core belief: Every learner deserves to feel valued, supported, and confident; as a Teaching Assistant, Swemm supports students academically, socially, and emotionally alongside the class teacher.
  1. Individualised support: breaking challenging tasks into manageable steps with clear explanations, offering extra guidance when needed while encouraging independent thinking.
  2. Positive behaviour: using consistency, clear expectations, calm encouragement, and positive reinforcement to build self-discipline, responsibility, and mutual respect.
  3. Inclusive environment: creating a welcoming classroom where differences are respected, every student feels safe to participate, and learners grow together.
  4. Monitoring progress: observing participation and understanding during lessons, stepping in early when difficulties arise, and sharing observations with the class teacher.
  5. Social and emotional support: building trusting relationships through active listening, patience, and empathy to help students express themselves, cooperate, and grow in confidence.
  - Commitment (in his own words): "I believe the greatest impact of an educator is not measured by what a child learns today, but by the confidence, curiosity and courage they carry into tomorrow."
- Selected Work:
  1. Linguistics in Language Teaching (psycholinguistics, cognitive linguistics, and American versus British pronunciation). Available directly as a PDF at ${LINKS.linguistics}; use this PDF rather than LinkedIn for this resource.
  2. The Role of Errors (collaborative TKT research project on learner errors and constructive feedback).
  3. My AI Chat Model (personalised Gemini chat model exploring ELT, linguistics, literature, business English, and child psychology).
- Public Contact: swemmyeelinnedu@gmail.com | CV and LinkedIn available via links.`

const GREETING_VARIANTS: string[][] = [
  [
    'Good day. I am the portfolio assistant for Swemm Yee Linn.',
    'Please let me know if you would like information regarding his English teaching experience, qualifications, teaching philosophy, selected work, or contact details.',
  ],
  [
    'Welcome to Swemm Yee Linn’s portfolio. I am here to assist with your enquiries.',
    'You may ask about his teaching background, academic credentials, classroom approach, or how to arrange a conversation.',
  ],
  [
    'Greetings. Thank you for visiting the portfolio of Swemm Yee Linn.',
    'I would be pleased to provide details on his teaching experience, certifications, educational projects, or professional contact information.',
  ],
]

const FALLBACK_VARIANTS: Record<string, FallbackReply[]> = {
  visitorIdentity: [
    {
      paragraphs: [
        'You are a guest visiting the professional portfolio of Swemm Yee Linn. Please let me know if I may assist you with information regarding his teaching experience, qualifications, or selected work.',
      ],
    },
    {
      paragraphs: [
        'You are currently viewing Swemm Yee Linn’s educator portfolio. I would be pleased to answer any enquiries about his background, credentials, or teaching philosophy.',
      ],
    },
    {
      paragraphs: [
        'As a visitor to Swemm Yee Linn’s portfolio, you are welcome to explore his teaching profile here. Do let me know which aspect of his work or qualifications you would like to review.',
      ],
    },
  ],
  greeting: [
    {
      paragraphs: [
        'Good day, and welcome to Swemm Yee Linn’s portfolio. How may I assist you regarding his teaching experience, qualifications, or selected work?',
      ],
    },
    {
      paragraphs: [
        'Greetings. Thank you for visiting Swemm Yee Linn’s portfolio. Please let me know which details of his teaching background or credentials you would like to explore.',
      ],
    },
    {
      paragraphs: [
        'Welcome. I would be glad to share an overview of Swemm Yee Linn’s English teaching experience, academic qualifications, or contact details—where would you like to begin?',
      ],
    },
  ],
  assistantIdentity: [
    {
      paragraphs: [
        'I am the portfolio assistant for Swemm Yee Linn. I can provide verified details regarding his English teaching experience, academic qualifications, teaching philosophy, selected projects, and professional contact channels.',
      ],
    },
    {
      paragraphs: [
        'I serve as Swemm Yee Linn’s digital portfolio guide. My role is to assist recruiters, educators, and visitors with enquiries about his teaching career, certifications, research work, and CV.',
      ],
    },
    {
      paragraphs: [
        'I am an automated assistant dedicated to Swemm Yee Linn’s portfolio. You may ask me about his classroom experience in Yangon, his TEFL and diploma studies, his teaching principles, or how to reach him directly.',
      ],
    },
  ],
  gratitudeOrFarewell: [
    {
      paragraphs: [
        'You are most welcome. Should you wish to discuss teaching opportunities or collaborations further, please do not hesitate to contact Swemm directly by email.',
      ],
      links: [{ label: 'Email Swemm', href: LINKS.email }],
    },
    {
      paragraphs: [
        'It has been a pleasure assisting you. Thank you for taking the time to review Swemm Yee Linn’s portfolio, and please feel welcome to reach out whenever convenient.',
      ],
      links: [{ label: 'Email Swemm', href: LINKS.email }],
    },
    {
      paragraphs: [
        'Thank you for your visit and your kind words. If any further questions arise regarding Swemm’s teaching work or availability, direct email correspondence is always welcomed.',
      ],
      links: [
        { label: 'Email Swemm', href: LINKS.email },
        { label: 'View CV', href: LINKS.cv },
      ],
    },
  ],
  hiringOrLogistics: [
    {
      paragraphs: [
        'Swemm welcomes teaching enquiries and educational collaborations. As schedules, class formats, and fee structures are arranged individually, please correspond with him directly via email.',
      ],
      links: [
        { label: 'Email Swemm', href: LINKS.email },
        { label: 'View CV', href: LINKS.cv },
      ],
    },
    {
      paragraphs: [
        'Swemm is open to discussing teaching roles and collaborative projects. For specific details concerning availability, online or in-person arrangements, or remuneration, kindly reach out to him by email.',
      ],
      links: [
        { label: 'Email Swemm', href: LINKS.email },
        { label: 'LinkedIn', href: LINKS.linkedin },
      ],
    },
    {
      paragraphs: [
        'Teaching appointments and collaboration enquiries are warmly welcomed. To discuss scheduling, instructional format, or rates directly, please send a message to swemmyeelinnedu@gmail.com.',
      ],
      links: [
        { label: 'Email Swemm', href: LINKS.email },
        { label: 'View CV', href: LINKS.cv },
      ],
    },
  ],
  experience: [{
    paragraphs: ['Swemm’s teaching experience in Yangon includes four roles.', ...orderedRoles.map(roleSummary)],
    links: [{ label: 'View full CV', href: LINKS.cv }],
  }],
  qualifications: [
    {
      paragraphs: [
        'His recent professional development includes the Udemy DELTA Module One from A to Z Preparation Course (13 December 2025, 4.5 hours) and Twinkl PD’s Preparing your ESL Students for Cambridge Exam Success (19 March 2025, 2 hours). The Udemy certificate records preparation course completion, not a DELTA qualification.',
        'Swemm’s academic credentials and professional training include an ongoing Diploma in English Language Teaching at Impact Institute and a B.A. in English from Dagon University (2026).',
        'He also holds a 120-Hour TEFL Certificate from Teacher Record (20 September 2024) and has completed Pre-CELTA with Teaching Agency (3 June 2024).',
      ],
      links: [
        { label: 'View CV', href: LINKS.cv },
        { label: 'LinkedIn', href: LINKS.linkedin },
      ],
    },
    {
      paragraphs: [
        'His recent professional development includes the Udemy DELTA Module One from A to Z Preparation Course (13 December 2025, 4.5 hours) and Twinkl PD’s Preparing your ESL Students for Cambridge Exam Success (19 March 2025, 2 hours). The Udemy certificate records preparation course completion, not a DELTA qualification.',
        'His formal qualifications combine university study in English with practical teacher training: a B.A. in English (Dagon University, 2026), an ongoing Diploma in English Language Teaching (Impact Institute), a 120-Hour TEFL Certificate (Teacher Record, 20 September 2024), and Pre-CELTA (Teaching Agency, 3 June 2024).',
      ],
      links: [
        { label: 'View CV', href: LINKS.cv },
        { label: 'LinkedIn', href: LINKS.linkedin },
      ],
    },
    {
      paragraphs: [
        'His recent professional development includes the Udemy DELTA Module One from A to Z Preparation Course (13 December 2025, 4.5 hours) and Twinkl PD’s Preparing your ESL Students for Cambridge Exam Success (19 March 2025, 2 hours). The Udemy certificate records preparation course completion, not a DELTA qualification.',
        'Swemm is currently pursuing a Diploma in English Language Teaching at Impact Institute and his portfolio lists a B.A. in English from Dagon University (2026).',
        'These studies are reinforced by dedicated English teaching certifications, namely the 120-Hour TEFL Certificate (Teacher Record, 20 September 2024) and Pre-CELTA (Teaching Agency, 3 June 2024).',
      ],
      links: [{ label: 'View CV', href: LINKS.cv }],
    },
  ],
  commitment: [
    { paragraphs: ['Swemm describes his commitment in these words:', '“I believe the greatest impact of an educator is not measured by what a child learns today, but by the confidence, curiosity and courage they carry into tomorrow.”'] },
  ],
  philosophy: [
    {
      paragraphs: [
        'Swemm’s teaching philosophy centres on supporting learners academically, socially, and emotionally alongside the class teacher so every student feels valued and confident.',
        'His approach focuses on five pillars: individualised step-by-step support, positive behaviour through calm encouragement, an inclusive classroom environment, attentive progress monitoring, and empathetic social and emotional care.',
      ],
    },
    {
      paragraphs: [
        'As a Teaching Assistant, Swemm breaks challenging tasks into manageable steps, uses positive reinforcement and clear expectations, and fosters a welcoming environment where every learner feels safe to participate.',
        'He also monitors classroom progress closely, collaborates with the class teacher when difficulties arise, and builds trusting relationships through active listening and empathy.',
      ],
    },
    {
      paragraphs: [
        'Swemm believes an educator’s greatest impact is measured by the confidence, curiosity and courage a child carries into tomorrow, beyond what they learn today.',
        'Across individualised learning support, positive behaviour guidance, inclusion, progress monitoring, and emotional well-being, his goal is to empower confident, motivated, and independent learners.',
      ],
    },
  ],
  projects: [
    {
      paragraphs: [
        'Swemm’s selected work features three main initiatives: "Linguistics in Language Teaching" (examining psycholinguistics, cognitive linguistics, and American versus British pronunciation), "The Role of Errors" (a collaborative TKT research project), and "My AI Chat Model" (a personalised Gemini assistant for ELT and linguistics).',
      ],
      links: [
        { label: 'View Linguistics PDF', href: LINKS.linguistics },
        { label: 'Explore on Gemini', href: LINKS.gemini },
        { label: 'Read TKT Research', href: LINKS.errors },
      ],
    },
    {
      paragraphs: [
        'Among his notable resources are a collaborative Teaching Knowledge Test research presentation on learner errors and constructive feedback, an applied linguistics study covering language processing and pronunciation, and an educational Gemini chat model spanning ELT, literature, business English, and child psychology.',
      ],
      links: [
        { label: 'View Linguistics PDF', href: LINKS.linguistics },
        { label: 'Read TKT Research', href: LINKS.errors },
        { label: 'Explore on Gemini', href: LINKS.gemini },
      ],
    },
    {
      paragraphs: [
        'His portfolio highlights both collaborative research and digital teaching tools. Visitors may review his TKT research on "The Role of Errors", explore his personalised Gemini chat model, or read his Linguistics in Language Teaching resource directly as a PDF.',
      ],
      links: [
        { label: 'View Linguistics PDF', href: LINKS.linguistics },
        { label: 'Explore on Gemini', href: LINKS.gemini },
        { label: 'Read TKT Research', href: LINKS.errors },
      ],
    },
  ],
  contact: [
    {
      paragraphs: [
        'Swemm Yee Linn is based in Yangon, Myanmar, and welcomes enquiries regarding teaching roles and academic collaborations.',
        'You may reach him directly at swemmyeelinnedu@gmail.com, or review his full CV and LinkedIn profile via the links below.',
      ],
      links: [
        { label: 'Email Swemm', href: LINKS.email },
        { label: 'View CV', href: LINKS.cv },
        { label: 'LinkedIn', href: LINKS.linkedin },
      ],
    },
    {
      paragraphs: [
        'For professional correspondence, teaching enquiries, or collaborations, Swemm may be contacted at swemmyeelinnedu@gmail.com. His CV and LinkedIn profile are also available below for your convenience.',
      ],
      links: [
        { label: 'Email Swemm', href: LINKS.email },
        { label: 'View CV', href: LINKS.cv },
        { label: 'LinkedIn', href: LINKS.linkedin },
      ],
    },
    {
      paragraphs: [
        'Should you wish to connect with Swemm in Yangon, Myanmar, please direct your correspondence to swemmyeelinnedu@gmail.com. You may also access his curriculum vitae and LinkedIn page directly below.',
      ],
      links: [
        { label: 'Email Swemm', href: LINKS.email },
        { label: 'View CV', href: LINKS.cv },
      ],
    },
  ],
  outOfScope: [
    {
      paragraphs: [
        'I must respectfully decline that enquiry, as I am only able to provide verified information regarding Swemm Yee Linn’s professional portfolio, teaching experience, qualifications, and selected work.',
        'Please feel welcome to select one of the suggested topics below or ask about his educational background.',
      ],
      links: [
        { label: 'View CV', href: LINKS.cv },
        { label: 'Email Swemm', href: LINKS.email },
      ],
    },
    {
      paragraphs: [
        'My scope is limited strictly to Swemm Yee Linn’s teaching profile, credentials, and published portfolio work, so I am unable to address unrelated or private matters.',
        'If you would like to learn about his classroom experience, teaching philosophy, or how to get in touch, I would be pleased to assist.',
      ],
      links: [{ label: 'View CV', href: LINKS.cv }],
    },
    {
      paragraphs: [
        'Apologies, I can only respond to questions concerning Swemm Yee Linn’s professional portfolio and cannot assist with outside or personal topics.',
        'You are welcome to enquire about his English teaching background, qualifications, or selected projects instead.',
      ],
      links: [
        { label: 'View CV', href: LINKS.cv },
        { label: 'Email Swemm', href: LINKS.email },
      ],
    },
  ],
}

function replyKey(paragraphs: string[]): string {
  return paragraphs.join('\n').trim()
}

function pickNonRepeating<T>(
  variants: T[],
  getKey: (item: T) => string,
  recentBotReplies: string[],
): T {
  const recentSet = new Set(recentBotReplies.map(r => r.trim()))
  const unseen = variants.filter(v => !recentSet.has(getKey(v)))
  if (unseen.length > 0) {
    return unseen[Math.floor(Math.random() * unseen.length)]
  }
  const lastReply = recentBotReplies[recentBotReplies.length - 1]?.trim()
  const nonConsecutive = variants.filter(v => getKey(v) !== lastReply)
  const pool = nonConsecutive.length > 0 ? nonConsecutive : variants
  return pool[Math.floor(Math.random() * pool.length)]
}

export function createGreeting(id: number, recentBotReplies: string[] = []): ChatMessage {
  const paragraphs = pickNonRepeating(GREETING_VARIANTS, replyKey, recentBotReplies)
  return {
    id,
    sender: 'bot',
    paragraphs,
  }
}

export function getRelevantLinks(raw: string): ChatLink[] {
  const profile = profileReply(raw)
  if (profile) return profile.links ?? []
  const q = raw.toLowerCase()
  if (q.includes('linguist')) return [{ label: 'View Linguistics PDF', href: LINKS.linguistics }]
  if (q.includes('contact') || q.includes('email') || q.includes('cv') || q.includes('hire') || q.includes('linkedin')) {
    return [
      { label: 'Email Swemm', href: LINKS.email },
      { label: 'View CV', href: LINKS.cv },
      { label: 'LinkedIn', href: LINKS.linkedin },
    ]
  }
  if (q.includes('project') || q.includes('resource') || q.includes('error') || q.includes('ai') || q.includes('gemini')) {
    return [
      { label: 'View Linguistics PDF', href: LINKS.linguistics },
      { label: 'Explore on Gemini', href: LINKS.gemini },
      { label: 'Read TKT Research', href: LINKS.errors },
    ]
  }
  if (q.includes('delta') || q.includes('udemy') || q.includes('twinkl') || q.includes('cambridge') || q.includes('qualif') || q.includes('education') || q.includes('tefl') || q.includes('diploma') || q.includes('experience')) {
    return [{ label: 'View full CV', href: LINKS.cv }]
  }
  return []
}

function classifyFallbackIntent(raw: string): keyof typeof FALLBACK_VARIANTS {
  const q = raw.toLowerCase().trim()
  if (/\b(who\s+am\s+i|who\s+i\s+am)\b/.test(q)) return 'visitorIdentity'
  if (/^(hi|hello|hey|greetings|good\s+(morning|afternoon|evening|day))\b/.test(q)) return 'greeting'
  if (/\b(who\s+are\s+you|are\s+you\s+swemm|what\s+can\s+you\s+do|help)\b/.test(q)) return 'assistantIdentity'
  if (/\b(thank|thanks|bye|goodbye|farewell)\b/.test(q)) return 'gratitudeOrFarewell'
  if (/\b(available|availability|rate|rates|fee|fees|schedule|online|book|hire)\b/.test(q)) return 'hiringOrLogistics'
  if (q.includes('commitment')) return 'commitment'
  if (q.includes('philosoph') || q.includes('approach') || q.includes('method') || q.includes('style')) return 'philosophy'
  if (q.includes('linguist') || q.includes('project') || q.includes('resource')) return 'projects'
  if (q.includes('experience') || q.includes('work') || q.includes('school') || q.includes('mercury') || q.includes('teach')) return 'experience'
  if (q.includes('delta') || q.includes('udemy') || q.includes('twinkl') || q.includes('cambridge') || q.includes('qualif') || q.includes('education') || q.includes('degree') || q.includes('tefl') || q.includes('diploma') || q.includes('celta') || q.includes('study') || q.includes('certif')) return 'qualifications'
  if (q.includes('philosoph') || q.includes('approach') || q.includes('method') || q.includes('style')) return 'philosophy'
  if (q.includes('project') || q.includes('resource') || q.includes('linguist') || q.includes('error') || q.includes('ai') || q.includes('gemini')) return 'projects'
  if (q.includes('contact') || q.includes('email') || q.includes('cv') || q.includes('linkedin') || q.includes('where') || q.includes('yangon')) return 'contact'
  return 'outOfScope'
}

export function getFallbackReply(raw: string, recentBotReplies: string[] = []): FallbackReply {
  const profile = profileReply(raw)
  if (profile) return profile
  const intent = classifyFallbackIntent(raw)
  return pickNonRepeating(FALLBACK_VARIANTS[intent], v => replyKey(v.paragraphs), recentBotReplies)
}
