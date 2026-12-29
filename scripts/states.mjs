import puppeteer from 'puppeteer-core'
import { readFile, mkdir, rm } from 'fs/promises'
import { extname, join } from 'path'
const types = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json' }
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage'] })
const p = await b.newPage(); await p.setViewport({ width:390, height:844, isMobile:true, hasTouch:true, deviceScaleFactor:2 })
await p.setRequestInterception(true)
p.on('request', async (req) => { let path = new URL(req.url()).pathname; if (!extname(path)) path = '/index.html'; try { req.respond({ status:200, contentType: types[extname(path)]||'application/octet-stream', body: await readFile(join('dist', path)) }) } catch { req.respond({ status:404, body:'nf' }) } })
const wait = ms => new Promise(r => setTimeout(r, ms))
await rm('/tmp/st', { recursive:true, force:true }); await mkdir('/tmp/st', { recursive:true })
await p.goto('http://gh.local/#/', { waitUntil:'load' }); await wait(1600)
const counts = []
for (let k=0;k<4;k++) {
  await p.screenshot({ path:`/tmp/st/s${k}.png` })
  counts.push(await p.evaluate(() => [...document.querySelectorAll('.fd-case')].map(e => getComputedStyle(e).opacity)))
  await wait(2450)
}
console.log(JSON.stringify(counts))
await p.goto('http://gh.local/#/collections/shop-patches', { waitUntil:'load' }); await wait(1400)
await p.screenshot({ path:'/tmp/st/coll.png' })
await b.close()
