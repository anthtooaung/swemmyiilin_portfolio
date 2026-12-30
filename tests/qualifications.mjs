import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'
import portfolio from '../src/data/data.json' with { type: 'json' }

const server = await createServer({ configFile: false, server: { middlewareMode: true, ws: false, watch: null } })
try {
  const { getFallbackReply, getRelevantLinks, SYSTEM_PROMPT } = await server.ssrLoadModule('/src/components/chatbotReplies.ts')
  const items = portfolio.experience.qualifications
  assert.equal(items.length, 9)
  const overview = getFallbackReply('What courses has he completed?').paragraphs.join(' ')
  for (const item of items) {
    assert.ok(overview.includes(item.title) && SYSTEM_PROMPT.includes(item.title))
    for (const name of [item.title, item.issuer, ...item.aliases]) {
      const question = 'Tell me about ' + name
      const reply = getFallbackReply(question)
      assert.equal(reply.paragraphs.length, 1, name)
      for (const fact of [item.title, item.issuer, item.status]) assert.ok(reply.paragraphs[0].includes(fact), name)
      assert.deepEqual(getRelevantLinks(question), reply.links)
      if (!item.imageUrls) assert.match(reply.paragraphs[0], /No certificate/)
      else assert.deepEqual(reply.links.map(link => link.href), item.imageUrls)
    }
    for (const url of item.imageUrls ?? []) {
      assert.equal(readFileSync('public' + url).toString('ascii', 8, 12), 'WEBP')
    }
  }
  assert.equal(getFallbackReply('Which diplomas does he have?').paragraphs.length, 2)
  assert.equal(getFallbackReply('Cambridge').paragraphs.length, 2)
  assert.equal(getFallbackReply('Show it', [], 'Aye Yate').links.length, 4)
  assert.match(getFallbackReply('DELTA').paragraphs[0], /not a DELTA qualification/)
  assert.match(getFallbackReply('Where has Swemm taught?').paragraphs[0], /roles/)
  console.log('Passed all 9 qualifications, aliases, issuers, links and follow-ups')
} finally {
  await server.close()
}
