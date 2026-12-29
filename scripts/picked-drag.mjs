import puppeteer from 'puppeteer-core'
import { readFile, mkdir, rm } from 'fs/promises'
import { extname, join } from 'path'
const types = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json' }
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage'] })
const p = await b.newPage(); await p.setViewport({ width:390, height:844, isMobile:true, hasTouch:true, deviceScaleFactor:1 })
await p.setRequestInterception(true)
p.on('request', async (req) => { let path = new URL(req.url()).pathname; if (!extname(path)) path = '/index.html'; try { req.respond({ status:200, contentType: types[extname(path)]||'application/octet-stream', body: await readFile(join('dist', path)) }) } catch { req.respond({ status:404, body:'nf' }) } })
const wait = ms => new Promise(r => setTimeout(r, ms))
await rm('/tmp/pk', { recursive:true, force:true }); await mkdir('/tmp/pk', { recursive:true })
let n=0
const shot = async () => p.screenshot({ path:`/tmp/pk/f${String(n++).padStart(3,'0')}.png` })
const cdp = await p.createCDPSession()
const touch = async (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
const drag = async (x1,y1,x2,y2, steps=14) => {
  await touch('touchStart', x1, y1)
  for (let i=1;i<=steps;i++) { await touch('touchMove', x1+(x2-x1)*i/steps, y1+(y2-y1)*i/steps); await wait(16) }
  await touch('touchEnd', x2, y2)
}
await p.goto('http://gh.local/#/board', { waitUntil:'load' }); await wait(1500)
await shot()
await drag(200, 500, 200, 330)
await wait(400); await shot()
const spots = await p.evaluate(() => [...document.querySelectorAll('.board-sticker')].map(e => { const r = e.getBoundingClientRect(); return {x:r.x+r.width/2, y:r.y+r.height/2, w:r.width} }).filter(s => s.x > 20 && s.x < 370 && s.y > 140 && s.y < 800 && s.w > 60).slice(0,2))
const pickOne = async (sp) => {
  if (!sp) return
  await p.touchscreen.tap(sp.x, sp.y); await wait(500)
  await p.evaluate(() => { const b = document.querySelector('.board-card .btn'); if (b) b.click() }); await wait(400)
  await p.evaluate(() => { const x = document.querySelector('.board-card-x'); if (x) x.click() }); await wait(300)
}
await pickOne(spots[0]); await pickOne(spots[1])
await shot()
const picked = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem('ghilaf.picked')||'[]') } catch { return [] } })
console.log('picked ids', JSON.stringify(picked))
await p.goto('http://gh.local/#/build', { waitUntil:'load' }); await wait(1600)
await shot()
const thumb = await p.evaluate(() => { const t = document.querySelector('.bld2-picked-thumb'); if (!t) return null; const r = t.getBoundingClientRect(); return {x:r.x+r.width/2, y:r.y+r.height/2} })
const stageBox = await p.evaluate(() => { const s = document.querySelector('.bld2-stage'); if (!s) return null; const r = s.getBoundingClientRect(); return {x:r.x+r.width/2, y:r.y+r.height*0.42} })
console.log('thumb', JSON.stringify(thumb), 'stage', JSON.stringify(stageBox))
if (thumb && stageBox) { await drag(thumb.x, thumb.y, stageBox.x, stageBox.y); await wait(600); await shot() }
const placed = await p.evaluate(() => document.querySelectorAll('.bld2-it').length)
console.log('placed items', placed)
await wait(400); await shot()
await b.close()
