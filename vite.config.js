import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/**
 * Loads server-only secrets from .env.local into Node's process.env
 * during local Vite development. Client bundles never receive these keys
 * unless prefixed with VITE_.
 */
function loadLocalServerEnv(rootDir) {
  const envPath = path.join(rootDir, '.env.local')
  if (!fs.existsSync(envPath)) return

  const raw = fs.readFileSync(envPath, 'utf8')
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx <= 0) continue

    const key = trimmed.slice(0, eqIdx).trim()
    let val = trimmed.slice(eqIdx + 1).trim()
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1)
    }

    if (!process.env[key]) {
      process.env[key] = val
    }
  }
}

const API_ROUTE_MAP = {
  '/api/vault/session': 'api/vault/session.js',
  '/api/vault/unlock': 'api/vault/unlock.js',
  '/api/vault/lock': 'api/vault/lock.js',
  '/api/certificates': 'api/certificates/index.js',
  '/api/certificates/item': 'api/certificates/item.js',
  '/api/certificates/image': 'api/certificates/image.js',
}

/**
 * Dev-only middleware that executes Vercel Serverless Functions (/api/*)
 * directly inside the local Vite dev server.
 */
function localVercelApiPlugin() {
  return {
    name: 'local-vercel-api-bridge',
    configureServer(server) {
      const rootDir = server.config.root
      loadLocalServerEnv(rootDir)

      server.middlewares.use(async (req, res, next) => {
        const reqUrl = req.url || '/'
        const parsedUrl = new URL(reqUrl, `http://${req.headers.host || 'localhost'}`)
        const normalizedPath = parsedUrl.pathname.replace(/\/+$/, '') || '/'
        const handlerRelPath = API_ROUTE_MAP[normalizedPath]

        if (!handlerRelPath) {
          if (normalizedPath.startsWith('/api/')) {
            res.statusCode = 404
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'API route not found' }))
            return
          }
          next()
          return
        }

        try {
          const chunks = []
          if (req.method !== 'GET' && req.method !== 'HEAD') {
            for await (const chunk of req) {
              chunks.push(chunk)
            }
          }
          const bodyBuffer = chunks.length > 0 ? Buffer.concat(chunks) : undefined

          const headers = new Headers()
          for (const [k, v] of Object.entries(req.headers)) {
            if (Array.isArray(v)) {
              for (const item of v) headers.append(k, item)
            } else if (typeof v === 'string') {
              headers.set(k, v)
            }
          }
          if (!headers.has('x-forwarded-for') && req.socket?.remoteAddress) {
            headers.set('x-forwarded-for', req.socket.remoteAddress)
          }

          const webRequest = new Request(parsedUrl.toString(), {
            method: req.method,
            headers,
            body: bodyBuffer,
          })

          const modUrl = pathToFileURL(path.join(rootDir, handlerRelPath)).href
          const mod = await import(modUrl)
          const webResponse = await mod.default.fetch(webRequest)

          res.statusCode = webResponse.status
          const setCookies =
            typeof webResponse.headers.getSetCookie === 'function'
              ? webResponse.headers.getSetCookie()
              : []

          webResponse.headers.forEach((value, key) => {
            if (key.toLowerCase() === 'set-cookie') return
            res.setHeader(key, value)
          })
          if (setCookies.length > 0) {
            res.setHeader('Set-Cookie', setCookies)
          }

          const responseBuffer = Buffer.from(await webResponse.arrayBuffer())
          res.end(responseBuffer)
        } catch (err) {
          console.error('Local API bridge error:', err)
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Internal dev API error' }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localVercelApiPlugin()],
})
