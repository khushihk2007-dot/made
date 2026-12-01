import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Upload, Check, Trash2, Calendar, Image as ImageIcon, Loader2 } from 'lucide-react'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_CLIENT_BYTES = 4 * 1024 * 1024

/**
 * Modal to upload a new private certificate (JPG, PNG, WEBP + name + date).
 */
export function UploadCertificateModal({ isOpen, onClose, onUploaded, onSessionExpired }) {
  const [name, setName] = useState('')
  const [achievementDate, setAchievementDate] = useState('')
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (!isOpen) {
      setName('')
      setAchievementDate('')
      setFile(null)
      setError('')
      setSubmitting(false)
    }
  }, [isOpen])

  useEffect(() => {
    if (!file) {
      setPreviewUrl('')
      return undefined
    }
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKey = (e) => {
      if (e.key === 'Escape' && !submitting) onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, submitting, onClose])

  if (!isOpen) return null

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0]
    setError('')
    if (!selected) {
      setFile(null)
      return
    }
    if (!ALLOWED_TYPES.includes(selected.type)) {
      setError('Please choose a JPG, PNG, or WEBP image file.')
      setFile(null)
      return
    }
    if (selected.size > MAX_CLIENT_BYTES) {
      setError('Image must be 4 MB or smaller.')
      setFile(null)
      return
    }
    setFile(selected)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('Please enter the certificate or achievement name.')
      return
    }
    if (!achievementDate) {
      setError('Please select the achievement date.')
      return
    }
    if (!file) {
      setError('Please upload a certificate image (JPG, PNG, or WEBP).')
      return
    }

    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('name', trimmedName)
      formData.append('achievementDate', achievementDate)
      formData.append('image', file)

      const res = await fetch('/api/certificates', {
        method: 'POST',
        body: formData,
        credentials: 'same-origin',
      })

      if (res.status === 401) {
        onSessionExpired?.()
        return
      }

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'Failed to upload certificate.')
        return
      }

      onUploaded(data.certificate, data.expiresAt)
      onClose()
    } catch {
      setError('Network error while uploading certificate.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        onClick={() => !submitting && onClose()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-cert-title"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 10 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-[28px] bg-surface-main dark:bg-[#18181F] text-text-primary p-6 shadow-2xl border border-border-subtle"
        >
          <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
            <div>
              <h2 id="upload-cert-title" className="font-display font-extrabold text-xl tracking-tight">
                Add Certificate
              </h2>
              <p className="text-xs text-text-secondary mt-0.5">
                Stored privately — accessible only when unlocked
              </p>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              aria-label="Close upload dialog"
              className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-text-secondary hover:text-text-primary transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {/* Image Picker */}
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1.5">
                Certificate Image (JPG, PNG, WEBP) <span className="text-brand-terracotta">*</span>
              </label>
              <input
                ref={fileInputRef}
                id="certificate-file-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full rounded-2xl border-2 border-dashed border-border-subtle hover:border-brand-terracotta/60 bg-surface-card p-4 transition-colors flex flex-col items-center justify-center gap-2 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta"
              >
                {previewUrl ? (
                  <div className="w-full space-y-2">
                    <img
                      src={previewUrl}
                      alt="Selected certificate preview"
                      className="w-full max-h-40 object-contain rounded-xl bg-black/5 dark:bg-black/30"
                    />
                    <span className="inline-block text-xs font-semibold text-brand-terracotta">
                      Tap to change image ({file?.name})
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-xl bg-brand-highlight/70 text-brand-terracotta flex items-center justify-center">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-text-primary">Choose certificate file</p>
                      <p className="text-xs text-text-secondary">JPG, PNG or WEBP up to 4 MB</p>
                    </div>
                  </>
                )}
              </button>
            </div>

            {/* Certificate Name */}
            <div>
              <label htmlFor="cert-name-input" className="block text-xs font-semibold text-text-primary mb-1.5">
                Certificate / Achievement Name <span className="text-brand-terracotta">*</span>
              </label>
              <input
                id="cert-name-input"
                type="text"
                maxLength={140}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Smart India Hackathon Finalist"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium bg-surface-card border border-border-subtle focus:border-brand-terracotta focus:outline-none focus:ring-2 focus:ring-brand-terracotta"
              />
            </div>

            {/* Achievement Date */}
            <div>
              <label htmlFor="cert-date-input" className="block text-xs font-semibold text-text-primary mb-1.5">
                Achievement Date <span className="text-brand-terracotta">*</span>
              </label>
              <input
                id="cert-date-input"
                type="date"
                value={achievementDate}
                onChange={(e) => setAchievementDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium bg-surface-card border border-border-subtle focus:border-brand-terracotta focus:outline-none focus:ring-2 focus:ring-brand-terracotta"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border-subtle">
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-text-secondary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-brand-terracotta hover:bg-brand-terracotta/90 disabled:opacity-60 text-white shadow-sm transition-all"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Save Certificate</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

/**
 * Modal to edit certificate name and achievement date.
 */
export function EditCertificateModal({ certificate, onClose, onSaved, onSessionExpired }) {
  const [name, setName] = useState('')
  const [achievementDate, setAchievementDate] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (certificate) {
      setName(certificate.name || '')
      setAchievementDate(certificate.achievementDate || '')
      setError('')
      setSaving(false)
    }
  }, [certificate])

  useEffect(() => {
    if (!certificate) return undefined
    const handleKey = (e) => {
      if (e.key === 'Escape' && !saving) onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [certificate, saving, onClose])

  if (!certificate) return null

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')

    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('Certificate name cannot be empty.')
      return
    }
    if (!achievementDate) {
      setError('Achievement date is required.')
      return
    }

    setSaving(true)
    try {
      const res = await fetch(`/api/certificates/item?id=${encodeURIComponent(certificate.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          name: trimmedName,
          achievementDate,
        }),
      })

      if (res.status === 401) {
        onSessionExpired?.()
        return
      }

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'Failed to update certificate.')
        return
      }

      onSaved(data.certificate, data.expiresAt)
      onClose()
    } catch {
      setError('Network error while saving changes.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={() => !saving && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-cert-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-[28px] bg-surface-main dark:bg-[#18181F] text-text-primary p-6 shadow-2xl border border-border-subtle"
      >
        <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
          <h2 id="edit-cert-title" className="font-display font-extrabold text-xl tracking-tight">
            Edit Certificate
          </h2>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close edit dialog"
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-text-secondary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-4 space-y-4">
          <div>
            <label htmlFor="edit-cert-name" className="block text-xs font-semibold text-text-primary mb-1.5">
              Certificate / Achievement Name <span className="text-brand-terracotta">*</span>
            </label>
            <input
              id="edit-cert-name"
              type="text"
              maxLength={140}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium bg-surface-card border border-border-subtle focus:border-brand-terracotta focus:outline-none focus:ring-2 focus:ring-brand-terracotta"
            />
          </div>

          <div>
            <label htmlFor="edit-cert-date" className="block text-xs font-semibold text-text-primary mb-1.5">
              Achievement Date <span className="text-brand-terracotta">*</span>
            </label>
            <input
              id="edit-cert-date"
              type="date"
              value={achievementDate}
              onChange={(e) => setAchievementDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium bg-surface-card border border-border-subtle focus:border-brand-terracotta focus:outline-none focus:ring-2 focus:ring-brand-terracotta"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border-subtle">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-text-secondary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-brand-terracotta hover:bg-brand-terracotta/90 disabled:opacity-60 text-white shadow-sm transition-all"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

/**
 * Confirmation modal before permanently deleting a private certificate.
 */
export function DeleteCertificateModal({ certificate, onClose, onDeleted, onSessionExpired }) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setError('')
    setDeleting(false)
  }, [certificate])

  if (!certificate) return null

  const handleConfirmDelete = async () => {
    setDeleting(true)
    setError('')
    try {
      const res = await fetch(`/api/certificates/item?id=${encodeURIComponent(certificate.id)}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      })

      if (res.status === 401) {
        onSessionExpired?.()
        return
      }

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'Failed to delete certificate.')
        return
      }

      onDeleted(certificate.id, data.expiresAt)
      onClose()
    } catch {
      setError('Network error while deleting certificate.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={() => !deleting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-cert-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm rounded-[28px] bg-surface-main dark:bg-[#18181F] text-text-primary p-6 shadow-2xl border border-border-subtle"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-red-500/15 text-red-600 dark:text-red-400 flex items-center justify-center flex-shrink-0">
            <Trash2 className="w-5 h-5" />
          </div>
          <div>
            <h2 id="delete-cert-title" className="font-display font-extrabold text-lg tracking-tight">
              Delete Certificate?
            </h2>
            <p className="text-xs text-text-secondary mt-1 leading-relaxed">
              This will permanently remove <span className="font-semibold text-text-primary">{certificate.name}</span> and its private image from storage.
            </p>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 mt-5 pt-3 border-t border-border-subtle">
          <button
            type="button"
            disabled={deleting}
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-text-secondary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleConfirmDelete}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white shadow-sm transition-all"
          >
            {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            <span>{deleting ? 'Deleting...' : 'Delete'}</span>
          </button>
        </div>
      </motion.div>
    </div>
  )
}

/**
 * Full-screen / larger lightbox viewer for an authenticated private certificate image.
 */
export function CertificateViewerModal({ certificate, formattedDate, onClose }) {
  useEffect(() => {
    if (!certificate) return undefined
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [certificate, onClose])

  if (!certificate) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="viewer-cert-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl rounded-[28px] bg-surface-main dark:bg-[#14151E] text-text-primary overflow-hidden shadow-2xl border border-border-subtle"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-subtle">
          <div className="min-w-0 pr-3">
            <h2 id="viewer-cert-title" className="font-display font-extrabold text-base sm:text-lg truncate">
              {certificate.name}
            </h2>
            <div className="flex items-center gap-1.5 text-xs text-text-secondary mt-0.5">
              <Calendar className="w-3.5 h-3.5 text-brand-terracotta" />
              <span>{formattedDate}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image viewer"
            className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-text-secondary hover:text-text-primary transition-colors flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-black/5 dark:bg-black/40 p-3 sm:p-5 flex items-center justify-center max-h-[75vh] overflow-auto">
          <img
            src={certificate.imageUrl}
            alt={certificate.name}
            className="max-w-full max-h-[68vh] object-contain rounded-xl shadow-md"
          />
        </div>
      </motion.div>
    </div>
  )
}
