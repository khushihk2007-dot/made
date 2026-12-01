import crypto from 'node:crypto'
import { requireVaultAuth, jsonResponse } from '../../server/vaultAuth.js'
import {
  listStoredCertificates,
  saveStoredCertificates,
  detectValidatedImageFormat,
  uploadPrivateImage,
  deletePrivateImage,
  toPublicCertificateRecord,
  MAX_IMAGE_BYTES,
} from '../../server/blobVault.js'

function sortCertificates(list) {
  return [...list].sort((a, b) => {
    const dateA = a.achievementDate || ''
    const dateB = b.achievementDate || ''
    if (dateB !== dateA) return dateB.localeCompare(dateA)
    return (b.createdAt || '').localeCompare(a.createdAt || '')
  })
}

export default {
  async fetch(request) {
    const auth = requireVaultAuth(request)
    if (!auth.ok) return auth.response

    if (request.method === 'GET') {
      try {
        const stored = await listStoredCertificates()
        const certificates = sortCertificates(stored).map(toPublicCertificateRecord)
        return jsonResponse({
          certificates,
          expiresAt: auth.session.expiresAt,
        })
      } catch (err) {
        console.error('Failed to list certificates:', err)
        return jsonResponse({ error: 'Failed to load private certificates.' }, 500)
      }
    }

    if (request.method === 'POST') {
      try {
        const formData = await request.formData()
        const rawName = formData.get('name')
        const rawDate = formData.get('achievementDate')
        const file = formData.get('image')

        const name = typeof rawName === 'string' ? rawName.trim() : ''
        const achievementDate = typeof rawDate === 'string' ? rawDate.trim() : ''

        if (!name || name.length > 140) {
          return jsonResponse({ error: 'Certificate name is required (max 140 characters).' }, 400)
        }
        if (!achievementDate || !/^\d{4}-\d{2}-\d{2}$/.test(achievementDate)) {
          return jsonResponse({ error: 'A valid achievement date (YYYY-MM-DD) is required.' }, 400)
        }
        if (!file || typeof file.arrayBuffer !== 'function') {
          return jsonResponse({ error: 'Please select a certificate image (JPG, PNG, or WEBP).' }, 400)
        }
        if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
          return jsonResponse(
            { error: 'Certificate image must be between 1 byte and 4 MB.' },
            400
          )
        }

        const buffer = Buffer.from(await file.arrayBuffer())
        const detected = detectValidatedImageFormat(buffer)
        if (!detected) {
          return jsonResponse(
            { error: 'Unsupported image file. Only genuine JPG, PNG, or WEBP images are allowed.' },
            400
          )
        }

        const id = crypto.randomUUID()
        const now = new Date().toISOString()
        const blobPathname = await uploadPrivateImage(
          id,
          buffer,
          detected.mimeType,
          detected.ext
        )

        const newRecord = {
          id,
          name,
          achievementDate,
          blobPathname,
          mimeType: detected.mimeType,
          size: buffer.length,
          createdAt: now,
          updatedAt: now,
        }

        const existing = await listStoredCertificates()
        const updated = [newRecord, ...existing]
        try {
          await saveStoredCertificates(updated)
        } catch (saveErr) {
          await deletePrivateImage(blobPathname).catch(() => {})
          throw saveErr
        }

        return jsonResponse(
          {
            certificate: toPublicCertificateRecord(newRecord),
            expiresAt: auth.session.expiresAt,
          },
          201
        )
      } catch (err) {
        console.error('Failed to upload certificate:', err)
        return jsonResponse({ error: 'Failed to store private certificate.' }, 500)
      }
    }

    return jsonResponse({ error: 'Method not allowed' }, 405)
  },
}
