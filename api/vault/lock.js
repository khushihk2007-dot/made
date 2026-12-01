import { clearSessionCookie, jsonResponse } from '../../server/vaultAuth.js'

export default {
  async fetch(request) {
    if (request.method !== 'POST') {
      return jsonResponse({ error: 'Method not allowed' }, 405)
    }

    return jsonResponse(
      { authenticated: false, expiresAt: null },
      200,
      { 'Set-Cookie': clearSessionCookie(request) }
    )
  },
}
