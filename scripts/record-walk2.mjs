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
let n = 0
const shot = async () => { await p.screenshot({ path: `/tmp/walk2/f${String(n++).padStart(4,'0')}.png`, optimizeForSpeed: true }) }
const shots = async (k, gap = 160) => { for (let i = 0; i < k; i++) { await shot(); await wait(gap) } }

await p.goto('http://gh.local/#/', { waitUntil: 'load' })
await shots(4, 200)                 // splash
await wait(1400); await shots(3)    // home grey
await wait(1600); await shots(3)    // navy
await wait(1500); await shots(3)    // red
await p.evaluate(() => window.scrollTo(0, 620)); await wait(900); await shots(3)
await p.evaluate(() => window.scrollTo(0, 0)); await wait(400)
await p.goto('http://gh.local/#/models', { waitUntil: 'load' }); await wait(1200); await shots(4, 200)
await p.evaluate(() => window.scrollTo(0, 800)); await wait(900); await shots(3)
await p.evaluate(() => window.scrollTo(0, 0)); await wait(400)
await tap('.picker-row'); await wait(1400); await shots(3)
await tap('.bld2-plus'); await wait(800); await shots(2)
await tap('.bld2-grid button:nth-child(11)'); await wait(700); await shots(2)
const it = await p.evaluate(() => { const el = document.querySelector('.bld2-it'); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })
if (it) { await p.mouse.move(it.x, it.y); await p.mouse.down(); for (let k = 1; k <= 8; k++) { await p.mouse.move(it.x - 6 * k, it.y - 5 * k); await wait(60); await shot() } await p.mouse.up() }
await wait(300)
const rot = await p.evaluate(() => { const el = document.querySelector('.bld2-rot'); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })
if (rot) { await p.mouse.move(rot.x, rot.y); await p.mouse.down(); for (let k = 1; k <= 6; k++) { await p.mouse.move(rot.x + 8 * k, rot.y - 3 * k); await wait(60); await shot() } await p.mouse.up() }
await wait(400); await shots(2)
await tap('.bld2-tile.add'); await wait(600); await shots(2)
await tap('.bld2-plus'); await wait(500); await tap('.bld2-grid button:nth-child(24)'); await wait(600); await shots(2)
await tap('.bld2-tile'); await wait(500); await shots(2)
await tap('.bld2-pop button:nth-child(3)'); await wait(700); await shots(2)
await tap('.bld2-actions .bld2-round:nth-child(2)'); await wait(900); await shots(3)
await tap('.bld2-bagged a'); await wait(1200); await shots(3)
await p.goto('http://gh.local/#/patches', { waitUntil: 'load' }); await wait(1000); await shots(3)
await tap('.ps-grid button:nth-child(13)'); await wait(1000); await shots(3)
await tap('.ps-add'); await wait(700); await shots(2)
await p.goto('http://gh.local/#/search', { waitUntil: 'load' }); await wait(800); await shots(2)
await tap('.sd-chips button:nth-child(2)'); await wait(800); await shots(3)
console.log('frames', n, await p.evaluate(() => location.hash))
await b.close()
