import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })
const wait = ms => new Promise(r => setTimeout(r, ms))
await p.goto('https://anzrout.com/', { waitUntil: 'networkidle2', timeout: 60000 }); await wait(1200)
for (let k = 0; k < 6; k++) {
  await wait(1300)
  const st = await p.evaluate(() => {
    const card = document.querySelector('button.hcard')
    const bg = card ? getComputedStyle(card).backgroundColor : ''
    const imgs = [...document.querySelectorAll('button.hcard img')].map(el => { const r = el.getBoundingClientRect(); const c = getComputedStyle(el); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), tf: c.transform, op: c.opacity, tr: c.transition.slice(0, 60), src: (el.currentSrc||'').split('/').pop().split('?')[0] } })
    const h1 = document.querySelector('button.hcard h1'); const pill = document.querySelector('button.hcard a,button.hcard span')
    return { bg, imgs, ink: h1 ? getComputedStyle(h1).color : '', pillBg: pill ? getComputedStyle(pill).backgroundColor : '', pillC: pill ? getComputedStyle(pill).color : '' }
  })
  console.log('STATE' + k, JSON.stringify(st))
  await p.screenshot({ path: `/tmp/ST-${k}.png` })
}
await b.close()
