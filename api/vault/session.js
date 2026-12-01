import { verifySession, jsonResponse } from '../../server/vaultAuth.js'

export default {
  async fetch(request) {
    if (request.method !== 'GET') {
      return jsonResponse({ error: 'Method not allowed' }, 405)
    }

    const session = verifySession(request)
    return jsonResponse({
      authenticated: session.authenticated,
      expiresAt: session.expiresAt,
    })
  },
}
