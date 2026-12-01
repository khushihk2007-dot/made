import { put, get, del } from '@vercel/blob'

const METADATA_PATH = '_vault/certificates.json'
const RATE_LIMIT_PREFIX = '_vault/ratelimit/'
const GLOBAL_RATE_LIMIT_KEY = '_global'
const IMAGE_PREFIX = '_vault/images/'

export const MAX_FAILED_ATTEMPTS = 5
export const MAX_GLOBAL_FAILED_ATTEMPTS = 12
export const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000 // 15 minutes
export const LOCKOUT_DURATION_MS = 15 * 60 * 1000 // 15 minutes
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024 // 4 MB (under 4.5 MB Vercel request limit)

function ensureBlobToken() {
  if (!process.env.BLOB_READ_WRITE_TOKEN && !(process.env.VERCEL_OIDC_TOKEN && process.env.BLOB_STORE_ID)) {
    throw new Error('Private Blob storage credentials are not configured.')
  }
}

async function readPrivateJson(pathname, fallbackValue = null) {
  ensureBlobToken()
  try {
    const result = await get(pathname, {
      access: 'private',
      useCache: false,
    })
    if (!result || result.statusCode !== 200 || !result.stream) {
      return fallbackValue
    }
    return await new Response(result.stream).json()
  } catch (err) {
    if (err?.name === 'BlobNotFoundError') return fallbackValue
    throw err
  }
}

async function writePrivateJson(pathname, data) {
  ensureBlobToken()
  await put(pathname, JSON.stringify(data), {
    access: 'private',
    contentType: 'application/json; charset=utf-8',
    addRandomSuffix: false,
    allowOverwrite: true,
  })
}

async function checkLimitBucket(bucketKey, maxAttempts) {
  const path = `${RATE_LIMIT_PREFIX}${bucketKey}.json`
  const record = await readPrivateJson(path, null)
  if (!record) {
    return { allowed: true, attemptsRemaining: maxAttempts, retryAfterSeconds: 0 }
  }

  const now = Date.now()
  if (record.lockedUntil && now < record.lockedUntil) {
    return {
      allowed: false,
      attemptsRemaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((record.lockedUntil - now) / 1000)),
    }
  }

  if (record.windowStart && now - record.windowStart > RATE_LIMIT_WINDOW_MS) {
    return { allowed: true, attemptsRemaining: maxAttempts, retryAfterSeconds: 0 }
  }

  const used = typeof record.attempts === 'number' ? record.attempts : 0
  return {
    allowed: true,
    attemptsRemaining: Math.max(0, maxAttempts - used),
    retryAfterSeconds: 0,
  }
}

async function incrementLimitBucket(bucketKey, maxAttempts) {
  const path = `${RATE_LIMIT_PREFIX}${bucketKey}.json`
  const now = Date.now()
  const existing = await readPrivateJson(path, null)

  let attempts = 1
  let windowStart = now

  if (existing && existing.windowStart && now - existing.windowStart <= RATE_LIMIT_WINDOW_MS) {
    attempts = (existing.attempts || 0) + 1
    windowStart = existing.windowStart
  }

  const isLocked = attempts >= maxAttempts
  const lockedUntil = isLocked ? now + LOCKOUT_DURATION_MS : null

  await writePrivateJson(path, {
    attempts,
    windowStart,
    lockedUntil,
  })

  return {
    locked: isLocked,
    attemptsRemaining: Math.max(0, maxAttempts - attempts),
    retryAfterSeconds: isLocked ? Math.ceil(LOCKOUT_DURATION_MS / 1000) : 0,
  }
}

/**
 * Checks persistent per-IP and global rate-limit state before verifying PIN.
 */
export async function checkPinRateLimit(ipHash) {
  const [ipStatus, globalStatus] = await Promise.all([
    checkLimitBucket(ipHash, MAX_FAILED_ATTEMPTS),
    checkLimitBucket(GLOBAL_RATE_LIMIT_KEY, MAX_GLOBAL_FAILED_ATTEMPTS),
  ])

  if (!ipStatus.allowed) return ipStatus
  if (!globalStatus.allowed) return globalStatus

  return {
    allowed: true,
    attemptsRemaining: Math.min(ipStatus.attemptsRemaining, globalStatus.attemptsRemaining),
    retryAfterSeconds: 0,
  }
}

/**
 * Records a failed PIN attempt against both per-IP and global buckets.
 */
export async function recordFailedPinAttempt(ipHash) {
  const [ipResult, globalResult] = await Promise.all([
    incrementLimitBucket(ipHash, MAX_FAILED_ATTEMPTS),
    incrementLimitBucket(GLOBAL_RATE_LIMIT_KEY, MAX_GLOBAL_FAILED_ATTEMPTS),
  ])

  const locked = ipResult.locked || globalResult.locked
  return {
    locked,
    attemptsRemaining: Math.min(ipResult.attemptsRemaining, globalResult.attemptsRemaining),
    retryAfterSeconds: Math.max(ipResult.retryAfterSeconds, globalResult.retryAfterSeconds),
  }
}

/**
 * Clears rate-limit history after a successful PIN verification.
 */
export async function clearPinRateLimit(ipHash) {
  ensureBlobToken()
  await Promise.all([
    del(`${RATE_LIMIT_PREFIX}${ipHash}.json`).catch(() => {}),
    del(`${RATE_LIMIT_PREFIX}${GLOBAL_RATE_LIMIT_KEY}.json`).catch(() => {}),
  ])
}

/**
 * Validates image binary magic bytes so spoofed MIME types or extensions are rejected.
 */
export function detectValidatedImageFormat(buffer) {
  if (!buffer || buffer.length < 12) return null

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: 'image/jpeg', ext: 'jpg' }
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mimeType: 'image/png', ext: 'png' }
  }

  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mimeType: 'image/webp', ext: 'webp' }
  }

  return null
}

/**
 * Lists stored certificate metadata from private storage. Returns [] when empty.
 */
export async function listStoredCertificates() {
  const data = await readPrivateJson(METADATA_PATH, [])
  if (!Array.isArray(data)) return []
  return data
}

/**
 * Persists updated certificate metadata array into private storage.
 */
export async function saveStoredCertificates(certificates) {
  await writePrivateJson(METADATA_PATH, certificates)
}

/**
 * Uploads an image buffer strictly into private Blob storage.
 */
export async function uploadPrivateImage(certificateId, buffer, mimeType, ext) {
  ensureBlobToken()
  const pathname = `${IMAGE_PREFIX}${certificateId}.${ext}`
  const blob = await put(pathname, buffer, {
    access: 'private',
    contentType: mimeType,
    addRandomSuffix: false,
    allowOverwrite: true,
  })
  return blob.pathname
}

/**
 * Streams a private image blob for authenticated requests only.
 */
export async function getPrivateImageStream(pathname, ifNoneMatch) {
  ensureBlobToken()
  return get(pathname, {
    access: 'private',
    useCache: false,
    ifNoneMatch: ifNoneMatch || undefined,
  })
}

/**
 * Deletes a private certificate image blob.
 */
export async function deletePrivateImage(pathname) {
  ensureBlobToken()
  if (!pathname) return
  try {
    await del(pathname)
  } catch (err) {
    if (err?.name !== 'BlobNotFoundError') throw err
  }
}

/**
 * Formats a stored record for API responses without leaking internal Blob URLs or paths.
 */
export function toPublicCertificateRecord(item) {
  return {
    id: item.id,
    name: item.name,
    achievementDate: item.achievementDate,
    mimeType: item.mimeType,
    size: item.size,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    imageUrl: `/api/certificates/image?id=${encodeURIComponent(item.id)}&v=${encodeURIComponent(item.updatedAt || item.createdAt)}`,
  }
}
