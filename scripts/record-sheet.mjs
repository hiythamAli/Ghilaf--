import puppeteer from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' }
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] })
const p = await b.newPage(); await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })
await p.setRequestInterception(true)
p.on('request', async (req) => { let path = new URL(req.url()).pathname; if (!extname(path)) path = '/index.html'; try { req.respond({ status: 200, contentType: types[extname(path)] || 'application/octet-stream', body: await readFile(join('dist', path)) }) } catch { req.respond({ status: 404, body: 'nf' }) } })
const wait = ms => new Promise(r => setTimeout(r, ms))
const tap = async (sel) => p.evaluate(s => { const el = document.querySelector(s); if (!el) return false; el.click(); return true }, sel)
let n = 0
const shot = async () => { await p.screenshot({ path: `/tmp/walk3/f${String(n++).padStart(4,'0')}.png`, optimizeForSpeed: true }) }
await p.goto('http://gh.local/#/build', { waitUntil: 'load' }); await wait(1100)
await tap('.bld2-plus'); await wait(700); await shot()
await tap('.bld2-grid button:nth-child(11)'); await wait(900); await shot(); await shot()
await tap('.bld2-strip button:nth-child(20)'); await wait(700); await shot()
await tap('.bld2-addp'); await wait(900); await shot(); await shot()
await tap('.bld2-plus'); await wait(600); await tap('.bld2-grid button:nth-child(24)'); await wait(700); await shot()
await tap('.bld2-addp'); await wait(900); await shot(); await shot()
await tap('.bld2-actions .bld2-round:nth-child(2)'); await wait(900); await shot()
console.log('frames', n); await b.close()
