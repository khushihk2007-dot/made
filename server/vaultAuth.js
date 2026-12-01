import crypto from 'node:crypto'

export const COOKIE_NAME = 'made_vault_session'
export const SESSION_TTL_MS = 15 * 60 * 1000 // 15 minutes

/**
 * Ensures required server-only secrets are configured.
 */
export function getAuthSecrets() {
  const pinHash = process.env.VAULT_PIN_HASH
  const sessionSecret = process.env.VAULT_SESSION_SECRET

  if (!pinHash || !sessionSecret) {
    throw new Error('Server vault secrets (VAULT_PIN_HASH / VAULT_SESSION_SECRET) are not configured.')
  }

  return { pinHash, sessionSecret }
}

/**
 * Verifies a candidate PIN against the server-side salted scrypt hash.
 */
export function verifyPin(candidatePin) {
  if (typeof candidatePin !== 'string') return false
  const trimmed = candidatePin.trim()
  if (!trimmed || trimmed.length > 32) return false

  const { pinHash } = getAuthSecrets()
  const parts = pinHash.split('$')
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    throw new Error('Invalid VAULT_PIN_HASH format.')
  }

  const [, saltHex, storedHex] = parts
  const storedBuf = Buffer.from(storedHex, 'hex')
  const derivedBuf = crypto.scryptSync(trimmed, saltHex, storedBuf.length)

  if (derivedBuf.length !== storedBuf.length) return false
  return crypto.timingSafeEqual(derivedBuf, storedBuf)
}

/**
 * Signs an expiring session payload using HMAC-SHA256.
 */
function signPayload(payloadB64, secret) {
  return crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url')
}

function isSecureRequest(request) {
  const proto = request.headers.get('x-forwarded-proto')
  if (proto === 'https') return true
  if (proto === 'http') return false
  if (process.env.VERCEL === '1') return true
  try {
    return new URL(request.url).protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * Creates a signed HttpOnly session cookie string and returns expiration timestamp.
 */
export function createSessionCookie(request) {
  const { sessionSecret } = getAuthSecrets()
  const now = Date.now()
  const expiresAt = now + SESSION_TTL_MS

  const payload = {
    sub: 'vault',
    iat: now,
    exp: expiresAt,
    jti: crypto.randomUUID(),
  }

  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const signature = signPayload(payloadB64, sessionSecret)
  const token = `${payloadB64}.${signature}`

  const secureFlag = isSecureRequest(request) ? '; Secure' : ''
  const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000)

  return {
    cookieHeader: `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAgeSec}${secureFlag}`,
    expiresAt,
  }
}

/**
 * Builds a Set-Cookie header that immediately expires the vault session cookie.
 */
export function clearSessionCookie(request) {
  const secureFlag = isSecureRequest(request) ? '; Secure' : ''
  return `${COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secureFlag}`
}

/**
 * Parses Cookie header into key-value pairs.
 */
function parseCookies(cookieHeader) {
  const cookies = {}
  if (!cookieHeader) return cookies

  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=')
    if (eqIndex <= 0) continue
    const key = part.slice(0, eqIndex).trim()
    const val = part.slice(eqIndex + 1).trim()
    cookies[key] = val
  }
  return cookies
}

/**
 * Validates the HttpOnly vault session cookie on an incoming request.
 */
export function verifySession(request) {
  try {
    const { sessionSecret } = getAuthSecrets()
    const cookies = parseCookies(request.headers.get('cookie'))
    const rawToken = cookies[COOKIE_NAME]
    if (!rawToken) return { authenticated: false, expiresAt: null }

    const dotIndex = rawToken.indexOf('.')
    if (dotIndex <= 0) return { authenticated: false, expiresAt: null }

    const payloadB64 = rawToken.slice(0, dotIndex)
    const providedSig = rawToken.slice(dotIndex + 1)
    const expectedSig = signPayload(payloadB64, sessionSecret)

    const providedBuf = Buffer.from(providedSig, 'utf8')
    const expectedBuf = Buffer.from(expectedSig, 'utf8')
    if (providedBuf.length !== expectedBuf.length) {
      return { authenticated: false, expiresAt: null }
    }
    if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) {
      return { authenticated: false, expiresAt: null }
    }

    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'))
    if (!payload || payload.sub !== 'vault' || typeof payload.exp !== 'number') {
      return { authenticated: false, expiresAt: null }
    }
    if (Date.now() >= payload.exp) {
      return { authenticated: false, expiresAt: null }
    }

    return { authenticated: true, expiresAt: payload.exp }
  } catch {
    return { authenticated: false, expiresAt: null }
  }
}

/**
 * Computes a privacy-preserving HMAC hash of the client IP for rate limiting.
 * Prefers platform-verified headers (x-vercel-forwarded-for / x-real-ip) to prevent spoofing.
 */
export function getClientIpHash(request) {
  const { sessionSecret } = getAuthSecrets()
  const vercelIp = request.headers.get('x-vercel-forwarded-for')
  const realIp = request.headers.get('x-real-ip')
  const forwarded = request.headers.get('x-forwarded-for')
  const rawIp =
    (vercelIp && vercelIp.split(',')[0].trim()) ||
    (realIp && realIp.trim()) ||
    (forwarded && forwarded.split(',')[0].trim()) ||
    'local'
  return crypto.createHmac('sha256', sessionSecret).update(rawIp).digest('hex').slice(0, 32)
}

/**
 * Builds a non-cacheable JSON Response.
 */
export function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'private, no-store, no-cache, must-revalidate',
      ...extraHeaders,
    },
  })
}

/**
 * Middleware-style helper for protected API routes.
 */
export function requireVaultAuth(request) {
  const session = verifySession(request)
  if (!session.authenticated) {
    return {
      ok: false,
      response: jsonResponse(
        { error: 'Vault session missing or expired. Please unlock the vault again.' },
        401
      ),
    }
  }
  return { ok: true, session }
}
