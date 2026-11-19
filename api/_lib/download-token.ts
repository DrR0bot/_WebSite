import { createHmac, timingSafeEqual } from 'node:crypto'

export interface DownloadTokenPayload {
  /** Resource id */
  rid: string
  /** Email address the link was sent to */
  email: string
  /** Expiry, ms since epoch */
  exp: number
}

function getSecret(): string {
  const secret = process.env.DOWNLOAD_TOKEN_SECRET
  if (!secret || secret.length < 32) {
    throw new Error('DOWNLOAD_TOKEN_SECRET must be set (at least 32 characters)')
  }
  return secret
}

function sign(data: string, secret: string): string {
  return createHmac('sha256', secret).update(data).digest('base64url')
}

export function createDownloadToken(
  payload: DownloadTokenPayload,
  secret: string = getSecret()
): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${data}.${sign(data, secret)}`
}

/** Returns the payload if the token is authentic and unexpired, otherwise null. */
export function verifyDownloadToken(
  token: string,
  now: number = Date.now(),
  secret: string = getSecret()
): DownloadTokenPayload | null {
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [data, signature] = parts

  const expected = Buffer.from(sign(data, secret))
  const actual = Buffer.from(signature)
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null

  let payload: unknown
  try {
    payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'))
  } catch {
    return null
  }

  const { rid, email, exp } = (payload ?? {}) as Partial<DownloadTokenPayload>
  if (typeof rid !== 'string' || typeof email !== 'string' || typeof exp !== 'number') {
    return null
  }
  if (exp <= now) return null

  return { rid, email, exp }
}
