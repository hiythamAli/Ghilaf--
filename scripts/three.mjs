import puppeteer from 'puppeteer-core'
import { readFile, mkdir, rm } from 'fs/promises'
import { extname, join } from 'path'
const types = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json' }
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage'] })
const mk = async (w,h) => { const p = await b.newPage(); await p.setViewport({ width:w, height:h, isMobile:true, hasTouch:true, deviceScaleFactor:2 }); await p.setRequestInterception(true); p.on('request', async (req) => { let path = new URL(req.url()).pathname; if (!extname(path)) path = '/index.html'; try { req.respond({ status:200, contentType: types[extname(path)]||'application/octet-stream', body: await readFile(join('dist', path)) }) } catch { req.respond({ status:404, body:'nf' }) } }); return p }
const wait = ms => new Promise(r => setTimeout(r, ms))
await rm('/tmp/t3', { recursive:true, force:true }); await mkdir('/tmp/t3', { recursive:true })
for (const [w,h,tag] of [[390,844,'tall'],[390,640,'short']]) {
  const p = await mk(w,h)
  await p.goto('http://gh.local/#/', { waitUntil:'load' }); await wait(2600)
  await p.screenshot({ path:`/tmp/t3/home-${tag}.png` })
  await p.evaluate(() => { const el=document.querySelector('.fd-card--patches'); if(el) el.scrollIntoView({block:'start'}) }); await wait(600)
  await p.screenshot({ path:`/tmp/t3/pile-${tag}.png` })
  await p.close()
}
const p = await mk(390,844)
await p.goto('http://gh.local/#/build', { waitUntil:'load' }); await wait(1600)
let n=0
const shot = async () => p.screenshot({ path:`/tmp/t3/s${String(n++).padStart(2,'0')}.png` })
await shot()
await p.evaluate(() => document.querySelector('.bld2-plus')?.click()); await wait(700); await shot()
await p.evaluate(() => document.querySelector('.bld2-grid button:nth-child(9)')?.click()); await wait(800); await shot()
await p.evaluate(() => document.querySelector('.bld2-strip button:nth-child(16)')?.click()); await wait(700); await shot()
await p.evaluate(() => document.querySelector('.bld2-addp')?.click()); await wait(900); await shot()
console.log('ok', n)
await b.close()
