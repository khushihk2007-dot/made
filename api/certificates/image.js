import { requireVaultAuth, jsonResponse } from '../../server/vaultAuth.js'
import {
  listStoredCertificates,
  getPrivateImageStream,
} from '../../server/blobVault.js'

export default {
  async fetch(request) {
    if (request.method !== 'GET') {
      return jsonResponse({ error: 'Method not allowed' }, 405)
    }

    // Strict server-side authentication gate before reading private storage
    const auth = requireVaultAuth(request)
    if (!auth.ok) return auth.response

    try {
      const url = new URL(request.url)
      const id = url.searchParams.get('id')?.trim()
      if (!id) {
        return jsonResponse({ error: 'Certificate ID is required.' }, 400)
      }

      const stored = await listStoredCertificates()
      const target = stored.find((item) => item.id === id)
      if (!target || !target.blobPathname) {
        return jsonResponse({ error: 'Certificate image not found.' }, 404)
      }

      const result = await getPrivateImageStream(target.blobPathname)

      if (!result) {
        return jsonResponse({ error: 'Certificate image missing in storage.' }, 404)
      }

      return new Response(result.stream, {
        status: 200,
        headers: {
          'Content-Type': target.mimeType || result.blob.contentType || 'application/octet-stream',
          'Content-Disposition': 'inline',
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'private, no-store, no-cache, must-revalidate, max-age=0',
          Pragma: 'no-cache',
          Expires: '0',
        },
      })
    } catch (err) {
      console.error('Failed to stream private certificate image:', err)
      return jsonResponse({ error: 'Unable to retrieve certificate image.' }, 500)
    }
  },
}
