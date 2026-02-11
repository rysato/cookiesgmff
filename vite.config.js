import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import loginHandler from './api/login.js'
import registerHandler from './api/register.js'
import logoutHandler from './api/logout.js'
import meHandler from './api/me.js'

const apiRoutes = {
  '/login': loginHandler,
  '/register': registerHandler,
  '/logout': logoutHandler,
  '/me': meHandler
}

async function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (chunk) => {
      data += chunk
    })
    req.on('end', () => {
      if (!data) return resolve(null)
      try {
        resolve(JSON.parse(data))
      } catch (error) {
        reject(error)
      }
    })
    req.on('error', reject)
  })
}

const localApiPlugin = {
  name: 'local-api',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url || !req.url.startsWith('/api')) return next()

      const url = new URL(req.url, `http://${req.headers.host}`)
      const path = url.pathname.replace(/^\/api/, '') || '/'
      const handler = apiRoutes[path]

      if (!handler) {
        res.statusCode = 404
        res.end('Not Found')
        return
      }

      res.status = (code) => {
        res.statusCode = code
        return res
      }
      res.json = (data) => {
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(data))
      }
      res.send = (data) => {
        if (typeof data === 'object' && data !== null) {
          return res.json(data)
        }
        res.end(String(data))
      }

      const needsBody = ['POST', 'PUT', 'PATCH'].includes(req.method)
      if (needsBody && req.headers['content-type']?.includes('application/json')) {
        try {
          req.body = await parseJsonBody(req)
        } catch {
          res.statusCode = 400
          res.end('Invalid JSON')
          return
        }
      } else {
        req.body = null
      }

      handler(req, res)
    })
  }
}

export default defineConfig({
  plugins: [react(), localApiPlugin]
})