import { requireVaultAuth, jsonResponse } from '../../server/vaultAuth.js'
import {
  listStoredCertificates,
  saveStoredCertificates,
  deletePrivateImage,
  toPublicCertificateRecord,
} from '../../server/blobVault.js'

export default {
  async fetch(request) {
    const auth = requireVaultAuth(request)
    if (!auth.ok) return auth.response

    const url = new URL(request.url)
    const id = url.searchParams.get('id')?.trim()
    if (!id) {
      return jsonResponse({ error: 'Certificate ID is required.' }, 400)
    }

    if (request.method === 'PATCH') {
      try {
        let body = null
        try {
          body = await request.json()
        } catch {
          return jsonResponse({ error: 'Invalid JSON request body.' }, 400)
        }

        const name = typeof body?.name === 'string' ? body.name.trim() : ''
        const achievementDate =
          typeof body?.achievementDate === 'string' ? body.achievementDate.trim() : ''

        if (!name || name.length > 140) {
          return jsonResponse({ error: 'Certificate name is required (max 140 characters).' }, 400)
        }
        if (!achievementDate || !/^\d{4}-\d{2}-\d{2}$/.test(achievementDate)) {
          return jsonResponse({ error: 'A valid achievement date (YYYY-MM-DD) is required.' }, 400)
        }

        const stored = await listStoredCertificates()
        const index = stored.findIndex((item) => item.id === id)
        if (index === -1) {
          return jsonResponse({ error: 'Certificate not found.' }, 404)
        }

        const updatedRecord = {
          ...stored[index],
          name,
          achievementDate,
          updatedAt: new Date().toISOString(),
        }
        const nextList = [...stored]
        nextList[index] = updatedRecord
        await saveStoredCertificates(nextList)

        return jsonResponse({
          certificate: toPublicCertificateRecord(updatedRecord),
          expiresAt: auth.session.expiresAt,
        })
      } catch (err) {
        console.error('Failed to update certificate:', err)
        return jsonResponse({ error: 'Failed to update certificate details.' }, 500)
      }
    }

    if (request.method === 'DELETE') {
      try {
        const stored = await listStoredCertificates()
        const target = stored.find((item) => item.id === id)
        if (!target) {
          return jsonResponse({ error: 'Certificate not found.' }, 404)
        }

        await deletePrivateImage(target.blobPathname)
        const nextList = stored.filter((item) => item.id !== id)
        await saveStoredCertificates(nextList)

        return jsonResponse({
          deletedId: id,
          expiresAt: auth.session.expiresAt,
        })
      } catch (err) {
        console.error('Failed to delete certificate:', err)
        return jsonResponse({ error: 'Failed to delete certificate.' }, 500)
      }
    }

    return jsonResponse({ error: 'Method not allowed' }, 405)
  },
}
