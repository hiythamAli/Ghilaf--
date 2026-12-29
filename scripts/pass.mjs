import puppeteer from 'puppeteer-core'
import { readFile, mkdir, rm } from 'fs/promises'
import { extname, join } from 'path'
const types = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json' }
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage'] })
const p = await b.newPage(); await p.setViewport({ width:390, height:844, isMobile:true, hasTouch:true, deviceScaleFactor:2 })
await p.setRequestInterception(true)
p.on('request', async (req) => { let path = new URL(req.url()).pathname; if (!extname(path)) path = '/index.html'; try { req.respond({ status:200, contentType: types[extname(path)]||'application/octet-stream', body: await readFile(join('dist', path)) }) } catch { req.respond({ status:404, body:'nf' }) } })
const wait = ms => new Promise(r => setTimeout(r, ms))
await rm('/tmp/pass', { recursive:true, force:true }); await mkdir('/tmp/pass', { recursive:true })
await p.goto('http://gh.local/#/', { waitUntil:'load' }); await wait(1500)
for (let k=0;k<4;k++) { await p.screenshot({ path:`/tmp/pass/home-state${k}.png` }); await wait(2450) }
const routes = ['cases','models','stage','build','board','collections/shop-patches','patches','search','cart','checkout','admin','pages/about-us-1','pages/shipping-delivery','pages/returns-refunds','pages/faqs','pages/contact-us','policies/privacy-policy','policies/terms-of-service','p/p-1']
for (const r of routes) {
  await p.goto('http://gh.local/#/'+r, { waitUntil:'load' }); await wait(1200)
  const name = r.replace(/\//g,'-')
  await p.screenshot({ path:`/tmp/pass/r-${name}.png` })
}
console.log('done', routes.length)
await b.close()
