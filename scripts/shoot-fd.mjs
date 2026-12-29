import puppeteer from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' }
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })
await p.setRequestInterception(true)
p.on('request', async (req) => { let path = new URL(req.url()).pathname; if (!extname(path)) path = '/index.html'; try { req.respond({ status: 200, contentType: types[extname(path)] || 'application/octet-stream', body: await readFile(join('dist', path)) }) } catch { req.respond({ status: 404, body: 'nf' }) } })
await p.goto('http://gh.local/#/', { waitUntil: 'load' })
const wait = ms => new Promise(r => setTimeout(r, ms))
await wait(150); await p.screenshot({ path: '/tmp/OF-00.png' })
await wait(500); await p.screenshot({ path: '/tmp/OF-01.png' })
await wait(2200); await p.screenshot({ path: '/tmp/OF-02.png' })
await wait(2400); await p.screenshot({ path: '/tmp/OF-03.png' })
await wait(2400); await p.screenshot({ path: '/tmp/OF-04.png' })
console.log('sw', await p.evaluate(() => document.documentElement.scrollWidth))
await b.close()
