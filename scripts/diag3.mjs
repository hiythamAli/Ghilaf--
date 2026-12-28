import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox']})
const cfgs = [
  {name:'dpr1-nomobile', vp:{width:390,height:844,deviceScaleFactor:1}},
  {name:'dpr2-nomobile', vp:{width:390,height:844,deviceScaleFactor:2}},
  {name:'dpr3-mobile', vp:{width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true}},
]
for (const c of cfgs) {
  const p = await b.newPage(); await p.setViewport(c.vp)
  await p.goto('https://files.instinct.com/u3hkqv72zda2', {waitUntil:'networkidle2', timeout:60000})
  await new Promise(r=>setTimeout(r,2500))
  let inner = 'n/a'
  for (const f of p.frames()) { try { const r = await f.evaluate(()=>({iw:innerWidth,sw:document.documentElement.scrollWidth})); if (r.iw && f.url().includes('instinctusercontent')) inner = JSON.stringify(r) } catch(e){} }
  const el = await p.evaluate(()=>{const f=document.querySelector('iframe'); return f?Math.round(f.getBoundingClientRect().width):null})
  console.log(c.name, 'iframeEl', el, 'inner', inner)
  await p.close()
}
await b.close()
