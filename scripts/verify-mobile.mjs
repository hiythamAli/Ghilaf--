import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox']})
const p = await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true})
await p.goto('https://files.instinct.com/u3hkqv72zda2', {waitUntil:'networkidle2', timeout:60000})
await new Promise(r=>setTimeout(r,3000))
for (const f of p.frames()) { try { const r = await f.evaluate(()=>({iw:innerWidth, sw:document.documentElement.scrollWidth, meta:(document.querySelector('meta[name=viewport]')||{}).content})); if (f.url().includes('instinctusercontent')) console.log('INNER', JSON.stringify(r)) } catch(e){} }
await p.screenshot({path:'/tmp/shots2/fix-mobile-top.png'})
const q = await b.newPage(); await q.setViewport({width:1440,height:1000})
await q.goto('https://anzrout.com/', {waitUntil:'networkidle2', timeout:60000}); await new Promise(r=>setTimeout(r,2000))
const links = await q.evaluate(()=>[...document.querySelectorAll('a')].map(a=>({t:(a.textContent||'').trim().slice(0,30), h:a.getAttribute('href')})).filter(x=>x.h).slice(0,40))
console.log('LINKS', JSON.stringify(links))
await b.close()
