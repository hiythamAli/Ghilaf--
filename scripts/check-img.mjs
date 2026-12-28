import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox']})
const p = await b.newPage(); await p.setViewport({width:1440,height:1000})
p.on('requestfailed', r=>console.log('FAIL', r.url().slice(-60), r.failure()?.errorText))
p.on('response', r=>{ if (r.status()>=400) console.log('HTTP', r.status(), r.url().slice(-70)) })
await p.goto('https://files.instinct.com/u3hkqv72zda2', {waitUntil:'networkidle2', timeout:60000})
await new Promise(r=>setTimeout(r,3000))
for (const f of p.frames()) { try { const r = await f.evaluate(()=>({imgs:[...document.images].map(i=>({src:i.currentSrc.slice(-40), nw:i.naturalWidth, cw: Math.round(i.getBoundingClientRect().width)})), halves:[...document.querySelectorAll('.landing-half')].map(h=>h.className.replace('landing-half ','')+' '+Math.round(h.getBoundingClientRect().width))})); if (r.imgs.length || r.halves.length) console.log(JSON.stringify(r)) } catch(e){} }
await b.close()
