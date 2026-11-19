import { describe, expect, it } from 'vitest'

import { createDownloadToken, verifyDownloadToken } from './download-token'

const SECRET = 'test-secret-that-is-at-least-32-characters-long'
const NOW = 1_800_000_000_000
const payload = { rid: 'investor-deck', email: 'investor@example.com', exp: NOW + 60_000 }

describe('download tokens', () => {
  it('round-trips a valid token', () => {
    const token = createDownloadToken(payload, SECRET)
    expect(verifyDownloadToken(token, NOW, SECRET)).toEqual(payload)
  })

  it('rejects an expired token', () => {
    const token = createDownloadToken(payload, SECRET)
    expect(verifyDownloadToken(token, payload.exp, SECRET)).toBeNull()
  })

  it('rejects a token signed with a different secret', () => {
    const token = createDownloadToken(payload, 'another-secret-that-is-also-32-characters')
    expect(verifyDownloadToken(token, NOW, SECRET)).toBeNull()
  })

  it('rejects a token whose payload was altered', () => {
    const [, signature] = createDownloadToken(payload, SECRET).split('.')
    const forged = Buffer.from(JSON.stringify({ ...payload, rid: 'other-deck' })).toString(
      'base64url'
    )
    expect(verifyDownloadToken(`${forged}.${signature}`, NOW, SECRET)).toBeNull()
  })

  it('rejects malformed tokens', () => {
    expect(verifyDownloadToken('', NOW, SECRET)).toBeNull()
    expect(verifyDownloadToken('abc', NOW, SECRET)).toBeNull()
    expect(verifyDownloadToken('a.b.c', NOW, SECRET)).toBeNull()
  })

  it('refuses to run without a configured secret', () => {
    expect(() => createDownloadToken(payload, undefined)).toThrow(/DOWNLOAD_TOKEN_SECRET/)
  })
})
