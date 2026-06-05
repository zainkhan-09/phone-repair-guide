import http from 'http'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = process.env.PORT || 4000
const DATA_DIR = path.join(__dirname, 'server-data')
const DB_FILE = path.join(DATA_DIR, 'db.json')
const AUTH_FILE = path.join(DATA_DIR, 'auth.json')
const DEFAULT_PWD = 'nasib1234'
const DEFAULT_DATA_FILE = path.join(__dirname, 'public', 'defaultData.json')
const DIST_DIR = path.join(__dirname, 'dist')

const contentType = (filePath) => {
  const ext = path.extname(filePath).toLowerCase()
  return {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
    '.txt': 'text/plain; charset=utf-8',
  }[ext] || 'application/octet-stream'
}

const setCors = (res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
}

const sendJSON = (res, data, status = 200) => {
  setCors(res)
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(data))
}

const sendText = (res, text, status = 200) => {
  setCors(res)
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' })
  res.end(text)
}

const parseBody = async (req) => {
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const body = Buffer.concat(chunks).toString('utf8')
  if (!body) return null
  return JSON.parse(body)
}

const ensureDir = async () => {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true })
  } catch {}
}

const ensureFiles = async () => {
  await ensureDir()
  try {
    await fs.access(DB_FILE)
  } catch {
    try {
      const raw = await fs.readFile(DEFAULT_DATA_FILE, 'utf8')
      const data = JSON.parse(raw)
      await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2), 'utf8')
      console.log('Created database from defaultData.json')
    } catch (err) {
      console.error('Unable to create database file:', err)
    }
  }
  try {
    await fs.access(AUTH_FILE)
  } catch {
    await fs.writeFile(AUTH_FILE, JSON.stringify({ password: DEFAULT_PWD }, null, 2), 'utf8')
    console.log('Created auth file with default password')
  }
}

const readJSON = async (filePath, fallback = null) => {
  try {
    const raw = await fs.readFile(filePath, 'utf8')
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

const writeJSON = async (filePath, data) => {
  await ensureDir()
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8')
}

const serveStatic = async (req, res) => {
  const urlPath = new URL(req.url, `http://localhost:${PORT}`).pathname
  const assetPath = urlPath === '/' ? '/index.html' : urlPath
  const filePath = path.join(DIST_DIR, assetPath)
  try {
    const data = await fs.readFile(filePath)
    res.writeHead(200, { 'Content-Type': contentType(filePath) })
    res.end(data)
  } catch {
    if (assetPath !== '/index.html') {
      try {
        const data = await fs.readFile(path.join(DIST_DIR, 'index.html'))
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(data)
      } catch {
        sendText(res, 'Not found', 404)
      }
    } else {
      sendText(res, 'Not found', 404)
    }
  }
}

const requestHandler = async (req, res) => {
  setCors(res)
  const parsed = new URL(req.url, `http://localhost:${PORT}`)
  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    return res.end()
  }

  if (parsed.pathname === '/api/data') {
    if (req.method === 'GET') {
      const data = await readJSON(DB_FILE, [])
      return sendJSON(res, data)
    }
    if (req.method === 'POST') {
      try {
        const payload = await parseBody(req)
        await writeJSON(DB_FILE, payload)
        return sendJSON(res, { ok: true })
      } catch (err) {
        return sendJSON(res, { ok: false, error: String(err) }, 400)
      }
    }
  }

  if (parsed.pathname === '/api/password') {
    if (req.method === 'GET') {
      const data = await readJSON(AUTH_FILE, { password: DEFAULT_PWD })
      return sendJSON(res, { password: data?.password || DEFAULT_PWD })
    }
    if (req.method === 'POST') {
      try {
        const payload = await parseBody(req)
        const password = String(payload?.password || '')
        await writeJSON(AUTH_FILE, { password })
        return sendJSON(res, { ok: true })
      } catch (err) {
        return sendJSON(res, { ok: false, error: String(err) }, 400)
      }
    }
  }

  if (req.method === 'GET' && req.url.startsWith('/api')) {
    return sendJSON(res, { error: 'API route not found' }, 404)
  }

  await serveStatic(req, res)
}

const server = http.createServer(async (req, res) => {
  try {
    await requestHandler(req, res)
  } catch (err) {
    console.error('Server error:', err)
    sendJSON(res, { error: 'Internal server error' }, 500)
  }
})

await ensureFiles()
server.listen(PORT, () => {
  console.log(`Backend server listening on http://localhost:${PORT}`)
})
