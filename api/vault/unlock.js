import {
  verifyPin,
  createSessionCookie,
  getClientIpHash,
  jsonResponse,
} from '../../server/vaultAuth.js'
import {
  checkPinRateLimit,
  recordFailedPinAttempt,
  clearPinRateLimit,
} from '../../server/blobVault.js'

export default {
  async fetch(request) {
    if (request.method !== 'POST') {
      return jsonResponse({ error: 'Method not allowed' }, 405)
    }

    try {
      const ipHash = getClientIpHash(request)
      const rateStatus = await checkPinRateLimit(ipHash)

      if (!rateStatus.allowed) {
        return jsonResponse(
          {
            error: `Too many failed attempts. Try again in ${Math.ceil(rateStatus.retryAfterSeconds / 60)} minute(s).`,
            retryAfterSeconds: rateStatus.retryAfterSeconds,
          },
          429,
          { 'Retry-After': String(rateStatus.retryAfterSeconds) }
        )
      }

      let body = null
      try {
        body = await request.json()
      } catch {
        return jsonResponse({ error: 'Invalid JSON request body.' }, 400)
      }

      const pin = typeof body?.pin === 'string' ? body.pin.trim() : ''
      if (!pin) {
        return jsonResponse({ error: 'Please enter your access PIN.' }, 400)
      }

      const isValid = verifyPin(pin)
      if (!isValid) {
        const failure = await recordFailedPinAttempt(ipHash)
        if (failure.locked) {
          return jsonResponse(
            {
              error: 'Too many incorrect PIN attempts. Vault is temporarily locked for 15 minutes.',
              retryAfterSeconds: failure.retryAfterSeconds,
              attemptsRemaining: 0,
            },
            429,
            { 'Retry-After': String(failure.retryAfterSeconds) }
          )
        }

        return jsonResponse(
          {
            error: `Incorrect PIN. ${failure.attemptsRemaining} attempt${failure.attemptsRemaining === 1 ? '' : 's'} remaining.`,
            attemptsRemaining: failure.attemptsRemaining,
          },
          401
        )
      }

      await clearPinRateLimit(ipHash)
      const { cookieHeader, expiresAt } = createSessionCookie(request)

      return jsonResponse(
        {
          authenticated: true,
          expiresAt,
        },
        200,
        { 'Set-Cookie': cookieHeader }
      )
    } catch (err) {
      console.error('Vault unlock error:', err)
      return jsonResponse(
        { error: 'Unable to verify PIN right now. Check server configuration.' },
        500
      )
    }
  },
}
