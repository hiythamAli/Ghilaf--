import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })
const wait = ms => new Promise(r => setTimeout(r, ms))
await p.goto('https://anzrout.com/', { waitUntil: 'networkidle2', timeout: 60000 }); await wait(2000)
await p.evaluate(() => { const t=[...document.querySelectorAll('a,button')].find(x=>/shop cases/i.test(x.textContent||'')); if(t) t.click() }); await wait(1800)
await p.screenshot({ path: '/tmp/C-00.png' })
const m = await p.evaluate(() => {
  const out=[]
  document.querySelectorAll('a,button,div,img,h1,h2,p,span,section').forEach(el=>{
    const r=el.getBoundingClientRect(); if(!r.height||r.width<40||r.height<18) return
    const c=getComputedStyle(el); const t=(el.textContent||'').trim()
    if (el.tagName==='IMG' || (t && t.length<40) || (r.width>300 && r.height>120)) out.push({tag:el.tagName,cls:String(el.className||'').slice(0,18),y:Math.round(r.y+scrollY),x:Math.round(r.x),w:Math.round(r.width),h:Math.round(r.height),fs:c.fontSize,lh:c.lineHeight,wt:c.fontWeight,c:c.color,bg:c.backgroundColor,br:c.borderRadius,pos:c.position,txt:t.slice(0,26)})
  })
  return out.slice(0,40)
})
console.log(JSON.stringify(m))
await wait(1200); await p.screenshot({ path: '/tmp/C-01.png' })
// menu
await p.goto('https://anzrout.com/', { waitUntil: 'networkidle2', timeout: 60000 }); await wait(1800)
await p.evaluate(() => { const t=[...document.querySelectorAll('a,button')].find(x=>/^menu$/i.test((x.textContent||'').trim())); if(t) t.click() }); await wait(1200)
await p.screenshot({ path: '/tmp/C-02.png' })
const mm = await p.evaluate(() => {
  const out=[]
  document.querySelectorAll('a,button,div,h2,h3,p,span').forEach(el=>{
    const r=el.getBoundingClientRect(); if(!r.height||r.width<40||r.height<16) return
    const c=getComputedStyle(el); const t=(el.textContent||'').trim()
    if (t && t.length<40) out.push({tag:el.tagName,cls:String(el.className||'').slice(0,16),y:Math.round(r.y),x:Math.round(r.x),w:Math.round(r.width),h:Math.round(r.height),fs:c.fontSize,wt:c.fontWeight,c:c.color,bg:c.backgroundColor,txt:t.slice(0,24)})
  })
  return out.slice(0,30)
})
console.log('MENU', JSON.stringify(mm))
await b.close()
