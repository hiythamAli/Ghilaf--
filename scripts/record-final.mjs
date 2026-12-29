import puppeteer from 'puppeteer-core'
import { readFile, mkdir, rm } from 'fs/promises'
import { extname, join } from 'path'
const types = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json' }
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage'] })
const p = await b.newPage(); await p.setViewport({ width:390, height:844, isMobile:true, hasTouch:true, deviceScaleFactor:1 })
await p.setRequestInterception(true)
p.on('request', async (req) => { let path = new URL(req.url()).pathname; if (!extname(path)) path = '/index.html'; try { req.respond({ status:200, contentType: types[extname(path)]||'application/octet-stream', body: await readFile(join('dist', path)) }) } catch { req.respond({ status:404, body:'nf' }) } })
const wait = ms => new Promise(r => setTimeout(r, ms))
const tap = async (sel) => p.evaluate(s => { const el = document.querySelector(s); if (!el) return false; el.click(); return true }, sel)
await rm('/tmp/rec4', { recursive:true, force:true }); await mkdir('/tmp/rec4', { recursive:true })
let n = 0
const shot = async () => { await p.screenshot({ path:`/tmp/rec4/f${String(n++).padStart(4,'0')}.png`, optimizeForSpeed:true }) }
const hold = async (ms, fps=6) => { const k = Math.max(1, Math.round(ms/1000*fps)); for (let i=0;i<k;i++) { await shot(); await wait(1000/fps) } }
await p.goto('http://gh.local/#/build', { waitUntil:'load' }); await wait(900)
await hold(700)
await tap('.bld2-tile'); await hold(900)
await tap('.bld2-pop button:nth-child(2)'); await hold(1200)
await tap('.bld2-stage'); await hold(500)
await tap('.bld2-tile'); await hold(500)
await tap('.bld2-pop button:nth-child(4)'); await hold(1000)
await tap('.bld2-round[aria-label="السلة"]'); await hold(1100)
await p.goto('http://gh.local/#/cart', { waitUntil:'load' }); await wait(900)
await hold(700)
await p.evaluate(() => { const el = document.querySelector('.cart-also'); if (el) window.scrollTo(0, el.offsetTop - 70) }); await hold(1600)
await p.evaluate(() => { const r = document.querySelector('.cart-also-row'); if (r) r.scrollLeft = -r.scrollWidth })
await hold(1400)
console.log('frames', n); await b.close()
