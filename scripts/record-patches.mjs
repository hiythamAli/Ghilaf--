import puppeteer from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' }
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })
await p.setRequestInterception(true)
p.on('request', async (req) => { let path = new URL(req.url()).pathname; if (!extname(path)) path = '/index.html'; try { req.respond({ status: 200, contentType: types[extname(path)] || 'application/octet-stream', body: await readFile(join('dist', path)) }) } catch { req.respond({ status: 404, body: 'nf' }) } })
const wait = ms => new Promise(r => setTimeout(r, ms))
const tap = async (sel) => p.evaluate(s => { const el = document.querySelector(s); if (!el) return false; el.click(); return true }, sel)
await p.goto('http://gh.local/#/patches', { waitUntil: 'load' }); await wait(1200)
let running = true, n = 0
const rec = (async () => { while (running) { try { await p.screenshot({ path: `/tmp/rec/f${String(n++).padStart(4,'0')}.png` }) } catch {} } })()
await wait(600)
await tap('.ps-grid button:nth-child(13)'); await wait(1100)
await tap('.ps-qty button:last-child'); await wait(500)
await tap('.ps-qty button:last-child'); await wait(600)
await tap('.ps-strip > button:last-child'); await wait(900)
await tap('.ps-strip > button:last-child'); await wait(900)
await tap('.ps-add'); await wait(900)
await tap('.ps-chips button:nth-child(3)'); await wait(900)
await tap('.ps-chips button:nth-child(1)'); await wait(600)
await p.goto('http://gh.local/#/search', { waitUntil: 'load' }); await wait(900)
await p.type('.sd-input', 'قطة'); await wait(900)
await p.evaluate(() => { const i = document.querySelector('.sd-input'); if (i) i.value = '' })
await tap('.sd-chips button:nth-child(2)'); await wait(900)
await tap('.sd-chips button:nth-child(1)'); await wait(800)
running = false
await rec
console.log('frames', n)
await b.close()
