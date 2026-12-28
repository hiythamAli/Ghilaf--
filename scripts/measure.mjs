import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox']})
for (const cfg of [{n:'dpr3-mobile',vp:{width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true}},{n:'dpr3-plain',vp:{width:390,height:844,deviceScaleFactor:3}}]) {
  const p = await b.newPage(); await p.setViewport(cfg.vp)
  await p.goto('https://files.instinct.com/u3hkqv72zda2', {waitUntil:'networkidle2', timeout:60000})
  await new Promise(r=>setTimeout(r,3000))
  for (const f of p.frames()) { try { const r = await f.evaluate(()=>({iw:innerWidth, vv: window.visualViewport? Math.round(window.visualViewport.width):null, sw:screen.width, dpr:devicePixelRatio, htmlW: document.documentElement.getBoundingClientRect().width})); if (f.url().includes('instinctusercontent')) console.log(cfg.n, JSON.stringify(r)) } catch(e){} }
  const outer = await p.evaluate(()=>{const f=document.querySelector('iframe'); const r=f.getBoundingClientRect(); return {w:Math.round(r.width), h:Math.round(r.height), iw:innerWidth, sw:screen.width}})
  console.log(cfg.n,'OUTER', JSON.stringify(outer))
  await p.close()
}
await b.close()
