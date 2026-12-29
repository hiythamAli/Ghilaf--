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
const box = async (sel) => p.evaluate(s => { const el = document.querySelector(s); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height } }, sel)
const tap = async (sel) => p.evaluate(s => { const el = document.querySelector(s); if (!el) return false; el.click(); return true }, sel)

await p.goto('http://gh.local/#/build', { waitUntil: 'load' }); await wait(1200)
let running = true, n = 0
const rec = (async () => { while (running) { try { await p.screenshot({ path: `/tmp/rec/f${String(n++).padStart(4,'0')}.png` }) } catch {} } })()
await wait(600)
await tap('.bld-add'); await wait(900)
await tap('.bld-grid button:nth-child(11)'); await wait(800)
// drag the placed sticker
let it = await box('.bld-it')
if (it) { await p.mouse.move(it.x, it.y); await p.mouse.down(); for (let k = 1; k <= 12; k++) { await p.mouse.move(it.x - 26 * k / 4, it.y - 30 * k / 4); await wait(40) } await p.mouse.up() }
await wait(500)
// rotate
const rot = await box('.bld-rot')
if (rot && it) { await p.mouse.move(rot.x, rot.y); await p.mouse.down(); for (let k = 1; k <= 10; k++) { await p.mouse.move(rot.x + 6 * k, rot.y - 4 * k); await wait(40) } await p.mouse.up() }
await wait(500)
await tap('.bld-add'); await wait(700)
await tap('.bld-grid button:nth-child(20)'); await wait(800)
await tap('.bld-x'); await wait(700)
await tap('.bld-dot:nth-child(3)'); await wait(900)
await tap('.bld-cta'); await wait(1400)
running = false
await rec
console.log('frames', n, await p.evaluate(() => location.hash))
await b.close()
