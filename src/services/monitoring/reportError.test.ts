import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getJson } from '@/services/api/client'
import { reportError } from './reportError'
import { send, withoutPersonalData } from './sentry'

vi.mock('./sentry', async (original) => ({
  ...(await original<typeof import('./sentry')>()),
  send: vi.fn(),
}))

const dsn = 'https://key@errors.example.test/1'
const sentMessages = () => vi.mocked(send).mock.calls.map(([, error]) => error.message)
/** Reports are sent a moment later, once Sentry's code has loaded. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 20))

beforeEach(() => {
  vi.mocked(send).mockClear()
  vi.stubEnv('VITE_SENTRY_DSN', dsn)
})

describe('reportError', () => {
  it('does nothing until an address is set', async () => {
    vi.stubEnv('VITE_SENTRY_DSN', '')
    reportError(new Error('broken'))
    await settle()
    expect(send).not.toHaveBeenCalled()
  })

  it('sends the same problem once', async () => {
    reportError(new Error('broken'))
    reportError(new Error('broken'))
    reportError(new Error('also broken'))
    await vi.waitFor(() => expect(sentMessages()).toEqual(['broken', 'also broken']))
  })

  it('stops after ten problems in one visit', async () => {
    for (let count = 0; count < 15; count += 1) reportError(new Error(`problem ${count}`))
    await settle()
    expect(send).toHaveBeenCalledTimes(10)
  })

  it('ignores browser extensions and things that are not errors', async () => {
    const foreign = new Error('not ours')
    foreign.stack = 'Error: not ours\n at chrome-extension://abc/content.js:1:1'
    reportError(foreign)
    reportError('just text')
    await settle()
    expect(send).not.toHaveBeenCalled()
  })
})

describe('Failed requests', () => {
  const answer = (code: string, status: number) =>
    vi.mocked(fetch).mockImplementation(async () => Response.json({ error: { code } }, { status }))

  it('are reported without what the visitor searched for', async () => {
    answer('unavailable', 502)
    await expect(getJson('/api/search?title=secret')).rejects.toThrow()
    await vi.waitFor(() => expect(send).toHaveBeenCalled())
    expect(vi.mocked(send).mock.calls[0]?.[2]).toEqual({ endpoint: '/api/search' })
  })

  it('are not reported when they are part of normal use', async () => {
    answer('ai_busy', 503)
    await expect(getJson('/api/recommend')).rejects.toThrow()
    answer('not_found', 404)
    await expect(getJson('/api/movie?id=tt1')).rejects.toThrow()
    await settle()
    expect(send).not.toHaveBeenCalled()
  })
})

it('removes personal data from a report', () => {
  const event = withoutPersonalData({
    type: undefined,
    user: { email: 'ada@example.com' },
    request: {
      url: 'https://films.example/discover?q=secret#top',
      headers: { 'User-Agent': 'Some browser', Referer: 'https://elsewhere.example' },
    },
  })
  expect(event.user).toBeUndefined()
  expect(event.request).toEqual({
    url: 'https://films.example/discover',
    headers: { 'User-Agent': 'Some browser' },
  })
})
