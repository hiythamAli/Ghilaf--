// سيرفر صغير بدون أي مكتبات: بيخدم ملفات الواجهة (dist) وبيخزّن الطلبات بملف JSON.
// شغّله بـ: npm run build && npm run serve
import { createServer } from 'node:http'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { existsSync, statSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'

const PORT = process.env.PORT || 8080
const ROOT = new URL('../dist/', import.meta.url).pathname
const DATA_DIR = new URL('./data/', import.meta.url).pathname
const ORDERS = join(DATA_DIR, 'orders.json')

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
}

async function readOrders() {
  try { return JSON.parse(await readFile(ORDERS, 'utf8')) } catch { return [] }
}

async function saveOrders(orders) {
  await mkdir(DATA_DIR, { recursive: true })
  await writeFile(ORDERS, JSON.stringify(orders, null, 2))
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`)
  const send = (code, body, type = 'application/json; charset=utf-8') => {
    res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' })
    res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body))
  }

  if (url.pathname === '/api/orders') {
    if (req.method === 'GET') return send(200, await readOrders())
    if (req.method === 'POST') {
      let raw = ''
      for await (const chunk of req) raw += chunk
      try {
        const order = JSON.parse(raw)
        if (!order?.id || !Array.isArray(order.items)) return send(400, { error: 'bad order' })
        const orders = await readOrders()
        if (!orders.some((o) => o.id === order.id)) orders.unshift(order)
        await saveOrders(orders)
        console.log(`طلب جديد ${order.id} — ${order.total} شيكل — ${order.name}`)
        return send(201, { ok: true, id: order.id })
      } catch {
        return send(400, { error: 'invalid json' })
      }
    }
    return send(405, { error: 'method not allowed' })
  }

  if (url.pathname === '/api/health') return send(200, { ok: true, orders: (await readOrders()).length })

  let path = normalize(join(ROOT, decodeURIComponent(url.pathname)))
  if (!path.startsWith(ROOT)) return send(403, 'forbidden', 'text/plain; charset=utf-8')
  if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html')
  if (url.pathname === '/' || !existsSync(path)) path = join(ROOT, 'index.html')
  try {
    const body = await readFile(path)
    const type = MIME[extname(path)] || 'application/octet-stream'
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': path.endsWith('index.html') ? 'no-cache' : 'public, max-age=31536000, immutable' })
    res.end(body)
  } catch {
    send(404, 'not found', 'text/plain; charset=utf-8')
  }
})

server.listen(PORT, () => console.log(`غلاف شغّال على http://localhost:${PORT}`))
