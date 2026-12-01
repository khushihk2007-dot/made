import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Lock,
  Unlock,
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  Maximize2,
  Calendar,
  Award,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import {
  UploadCertificateModal,
  EditCertificateModal,
  DeleteCertificateModal,
  CertificateViewerModal,
} from '../components/vault/CertificateModals'

function sortCertificates(list) {
  return [...list].sort((a, b) => {
    const dateA = a.achievementDate || ''
    const dateB = b.achievementDate || ''
    if (dateB !== dateA) return dateB.localeCompare(dateA)
    return (b.createdAt || '').localeCompare(a.createdAt || '')
  })
}

function formatAchievementDate(isoDate) {
  if (!isoDate) return ''
  try {
    const [y, m, d] = isoDate.split('-').map(Number)
    const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1))
    return dt.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    })
  } catch {
    return isoDate
  }
}

function formatRemainingTime(expiresAt, nowMs) {
  if (!expiresAt) return ''
  const diffMs = Math.max(0, expiresAt - nowMs)
  const mins = Math.ceil(diffMs / 60000)
  return `${mins}m session`
}

/**
 * CertificateVaultPage
 * Dedicated PIN entry screen and private certificate gallery under /about/vault.
 */
export default function CertificateVaultPage() {
  const [checkingSession, setCheckingSession] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [expiresAt, setExpiresAt] = useState(null)
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState('')

  // PIN form state
  const [pin, setPin] = useState('')
  const [showPin, setShowPin] = useState(false)
  const [unlocking, setUnlocking] = useState(false)
  const [pinError, setPinError] = useState('')
  const [retryCountdown, setRetryCountdown] = useState(0)

  // Gallery state
  const [certificates, setCertificates] = useState([])
  const [loadingCerts, setLoadingCerts] = useState(false)
  const [galleryError, setGalleryError] = useState('')

  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState(false)
  const [editingCert, setEditingCert] = useState(null)
  const [deletingCert, setDeletingCert] = useState(null)
  const [viewingCert, setViewingCert] = useState(null)

  const handleForceLock = useCallback((reason = '') => {
    setAuthenticated(false)
    setExpiresAt(null)
    setCertificates([])
    setIsUploadOpen(false)
    setEditingCert(null)
    setDeletingCert(null)
    setViewingCert(null)
    setPin('')
    if (reason) {
      setSessionExpiredNotice(reason)
    }
  }, [])

  const fetchCertificates = useCallback(async () => {
    setLoadingCerts(true)
    setGalleryError('')
    try {
      const res = await fetch('/api/certificates', {
        credentials: 'same-origin',
        cache: 'no-store',
      })
      if (res.status === 401) {
        handleForceLock('Your session expired. The vault has been locked automatically.')
        return
      }
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setGalleryError(data.error || 'Failed to load private certificates.')
        return
      }
      setCertificates(Array.isArray(data.certificates) ? data.certificates : [])
      if (data.expiresAt) setExpiresAt(data.expiresAt)
    } catch {
      setGalleryError('Network error while loading certificates.')
    } finally {
      setLoadingCerts(false)
    }
  }, [handleForceLock])

  // Check active server session on mount
  useEffect(() => {
    let cancelled = false
    async function check() {
      try {
        const res = await fetch('/api/vault/session', {
          credentials: 'same-origin',
          cache: 'no-store',
        })
        const data = await res.json().catch(() => ({}))
        if (cancelled) return
        if (res.ok && data.authenticated) {
          setAuthenticated(true)
          setExpiresAt(data.expiresAt || null)
          await fetchCertificates()
        } else {
          setAuthenticated(false)
          setExpiresAt(null)
        }
      } catch {
        if (!cancelled) setAuthenticated(false)
      } finally {
        if (!cancelled) setCheckingSession(false)
      }
    }
    check()
    return () => {
      cancelled = true
    }
  }, [fetchCertificates])

  // Auto-lock timer + periodic UI countdown tick when session expires
  useEffect(() => {
    if (!authenticated || !expiresAt) return undefined
    setNowMs(Date.now())
    const remaining = expiresAt - Date.now()
    if (remaining <= 0) {
      handleForceLock('Your session expired. The vault has been locked automatically.')
      return undefined
    }
    const timer = setTimeout(() => {
      handleForceLock('Your session expired. The vault has been locked automatically.')
    }, remaining)
    const tick = setInterval(() => {
      const current = Date.now()
      setNowMs(current)
      if (current >= expiresAt) {
        handleForceLock('Your session expired. The vault has been locked automatically.')
      }
    }, 15000)
    return () => {
      clearTimeout(timer)
      clearInterval(tick)
    }
  }, [authenticated, expiresAt, handleForceLock])

  // Re-verify session when returning to tab
  useEffect(() => {
    if (!authenticated) return undefined
    const handleVisibility = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        const res = await fetch('/api/vault/session', {
          credentials: 'same-origin',
          cache: 'no-store',
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok || !data.authenticated) {
          handleForceLock('Your session expired. The vault has been locked automatically.')
        }
      } catch {
        // Keep current view unless server explicitly rejects
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [authenticated, handleForceLock])

  // Lockout countdown tick when rate limited
  useEffect(() => {
    if (retryCountdown <= 0) return undefined
    const timer = setInterval(() => {
      setRetryCountdown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [retryCountdown])

  const handleUnlockSubmit = async (e) => {
    e.preventDefault()
    if (unlocking || retryCountdown > 0) return

    const trimmed = pin.trim()
    if (!trimmed) {
      setPinError('Please enter your access PIN.')
      return
    }

    setUnlocking(true)
    setPinError('')
    setSessionExpiredNotice('')

    try {
      const res = await fetch('/api/vault/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ pin: trimmed }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        if (res.status === 429 && typeof data.retryAfterSeconds === 'number') {
          setRetryCountdown(data.retryAfterSeconds)
        }
        setPinError(data.error || 'Incorrect PIN.')
        setPin('')
        return
      }

      setAuthenticated(true)
      setExpiresAt(data.expiresAt || null)
      setPin('')
      await fetchCertificates()
    } catch {
      setPinError('Unable to reach authentication server.')
    } finally {
      setUnlocking(false)
    }
  }

  const handleManualLock = async () => {
    try {
      await fetch('/api/vault/lock', {
        method: 'POST',
        credentials: 'same-origin',
      })
    } finally {
      handleForceLock('')
    }
  }

  if (checkingSession) {
    return (
      <div className="pt-8 pb-12 max-w-md mx-auto flex flex-col items-center justify-center gap-3 text-text-secondary">
        <Loader2 className="w-6 h-6 animate-spin text-brand-terracotta" />
        <p className="text-xs font-medium">Checking vault session...</p>
      </div>
    )
  }

  // Dedicated PIN Entry Screen
  if (!authenticated) {
    return (
      <div className="pt-3 pb-10 max-w-sm mx-auto space-y-5">
        <Link
          to="/about"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-brand-terracotta transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to About</span>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-3xl bg-surface-card border border-border-subtle p-6 shadow-card-soft space-y-5"
        >
          <div className="flex flex-col items-center text-center space-y-2.5">
            <div className="w-14 h-14 rounded-2xl bg-brand-highlight text-brand-terracotta flex items-center justify-center">
              <Lock className="w-7 h-7" strokeWidth={2.2} />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-xl text-text-primary tracking-tight">
                Private Certificate Vault
              </h1>
              <p className="text-xs text-text-secondary mt-1">
                Enter your PIN to access your private achievements and certificates.
              </p>
            </div>
          </div>

          {sessionExpiredNotice && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-2xl bg-brand-highlight/70 border border-brand-orange/40 px-3.5 py-2.5 text-xs text-text-primary"
            >
              <AlertCircle className="w-4 h-4 text-brand-terracotta flex-shrink-0 mt-0.5" />
              <span>{sessionExpiredNotice}</span>
            </div>
          )}

          <form onSubmit={handleUnlockSubmit} className="space-y-4">
            <div>
              <label htmlFor="vault-pin-input" className="block text-xs font-semibold text-text-secondary mb-1.5">
                Access PIN
              </label>
              <div className="relative">
                <input
                  id="vault-pin-input"
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  autoComplete="off"
                  autoFocus
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value)
                    if (pinError) setPinError('')
                  }}
                  placeholder="Enter PIN"
                  disabled={unlocking || retryCountdown > 0}
                  className="w-full px-4 py-3 pr-11 rounded-2xl text-center tracking-[0.35em] font-display font-bold text-lg bg-surface-main border border-border-subtle focus:border-brand-terracotta focus:outline-none focus:ring-2 focus:ring-brand-terracotta text-text-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPin((prev) => !prev)}
                  aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-text-secondary hover:text-text-primary transition-colors"
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {pinError && (
              <p role="alert" className="text-xs font-semibold text-red-600 dark:text-red-400 text-center">
                {pinError}
              </p>
            )}

            {retryCountdown > 0 && (
              <p className="text-xs font-medium text-text-secondary text-center">
                Rate-limited. Retry available in {Math.floor(retryCountdown / 60)}:
                {String(retryCountdown % 60).padStart(2, '0')}
              </p>
            )}

            <button
              type="submit"
              disabled={unlocking || retryCountdown > 0}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-display font-bold text-sm bg-brand-terracotta hover:bg-brand-terracotta/90 disabled:opacity-60 text-white shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta"
            >
              {unlocking ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <Unlock className="w-4 h-4" />
                  <span>Unlock Vault</span>
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    )
  }

  // Authenticated Private Certificate Gallery
  return (
    <div className="pt-3 pb-10 space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <Link
          to="/about"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-brand-terracotta transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>About</span>
        </Link>

        <div className="flex items-center gap-2">
          {expiresAt && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-surface-chip text-text-secondary border border-border-subtle">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-terracotta" />
              <span>{formatRemainingTime(expiresAt, nowMs)}</span>
            </span>
          )}
          <button
            type="button"
            onClick={handleManualLock}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-surface-card border border-border-subtle hover:border-brand-terracotta/50 text-text-primary transition-colors"
          >
            <Lock className="w-3.5 h-3.5 text-brand-terracotta" />
            <span>Lock</span>
          </button>
        </div>
      </div>

      {/* Header + Add CTA */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-text-primary tracking-tight">
            Private Certificate Vault
          </h1>
          <p className="text-xs text-text-secondary mt-0.5">
            {certificates.length} {certificates.length === 1 ? 'certificate' : 'certificates'} stored privately
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsUploadOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-display font-bold bg-brand-terracotta hover:bg-brand-terracotta/90 text-white shadow-sm transition-all flex-shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          <span>Add</span>
        </button>
      </div>

      {galleryError && (
        <div role="alert" className="rounded-2xl bg-red-500/10 border border-red-500/30 p-3 text-xs text-red-600 dark:text-red-400 font-medium">
          {galleryError}
        </div>
      )}

      {/* Certificate Gallery Grid */}
      {loadingCerts ? (
        <div className="py-12 flex flex-col items-center justify-center gap-2 text-text-secondary">
          <Loader2 className="w-6 h-6 animate-spin text-brand-terracotta" />
          <p className="text-xs font-medium">Loading private certificates...</p>
        </div>
      ) : certificates.length === 0 ? (
        <div className="rounded-3xl bg-surface-card border border-border-subtle p-8 text-center space-y-3 shadow-card-soft">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-brand-highlight text-brand-terracotta flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base text-text-primary">
              No certificates uploaded yet
            </h2>
            <p className="text-xs text-text-secondary mt-1 max-w-xs mx-auto">
              Upload your first certificate image to store it securely in private storage.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsUploadOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-display font-bold bg-brand-terracotta hover:bg-brand-terracotta/90 text-white shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Certificate</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {certificates.map((cert) => (
            <motion.article
              key={cert.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="group rounded-3xl bg-surface-card border border-border-subtle overflow-hidden shadow-card-soft flex flex-col"
            >
              {/* Authenticated Private Image Preview */}
              <button
                type="button"
                onClick={() => setViewingCert(cert)}
                aria-label={`View ${cert.name} in full screen`}
                className="relative w-full aspect-[4/3] bg-black/5 dark:bg-black/30 overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta"
              >
                <img
                  src={cert.imageUrl}
                  alt={cert.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/55 text-white backdrop-blur-sm opacity-90 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-3.5 h-3.5" />
                </span>
              </button>

              {/* Details & Actions */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-base text-text-primary leading-snug line-clamp-2">
                    {cert.name}
                  </h2>
                  <div className="flex items-center gap-1.5 text-xs text-text-secondary mt-1">
                    <Calendar className="w-3.5 h-3.5 text-brand-terracotta flex-shrink-0" />
                    <span>{formatAchievementDate(cert.achievementDate)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-border-subtle">
                  <button
                    type="button"
                    onClick={() => setEditingCert(cert)}
                    aria-label={`Edit ${cert.name}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-text-secondary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingCert(cert)}
                    aria-label={`Delete ${cert.name}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {/* Modals */}
      <UploadCertificateModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploaded={(newCert, nextExp) => {
          setCertificates((prev) => sortCertificates([newCert, ...prev]))
          if (nextExp) setExpiresAt(nextExp)
        }}
        onSessionExpired={() =>
          handleForceLock('Your session expired. The vault has been locked automatically.')
        }
      />

      <EditCertificateModal
        certificate={editingCert}
        onClose={() => setEditingCert(null)}
        onSaved={(updatedCert, nextExp) => {
          setCertificates((prev) =>
            sortCertificates(prev.map((item) => (item.id === updatedCert.id ? updatedCert : item)))
          )
          if (nextExp) setExpiresAt(nextExp)
        }}
        onSessionExpired={() =>
          handleForceLock('Your session expired. The vault has been locked automatically.')
        }
      />

      <DeleteCertificateModal
        certificate={deletingCert}
        onClose={() => setDeletingCert(null)}
        onDeleted={(deletedId, nextExp) => {
          setCertificates((prev) => prev.filter((item) => item.id !== deletedId))
          if (nextExp) setExpiresAt(nextExp)
        }}
        onSessionExpired={() =>
          handleForceLock('Your session expired. The vault has been locked automatically.')
        }
      />

      <CertificateViewerModal
        certificate={viewingCert}
        formattedDate={viewingCert ? formatAchievementDate(viewingCert.achievementDate) : ''}
        onClose={() => setViewingCert(null)}
      />
    </div>
  )
}
