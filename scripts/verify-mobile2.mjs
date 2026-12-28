import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox']})
const p = await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true})
await p.goto('https://files.instinct.com/u3hkqv72zda2', {waitUntil:'networkidle2', timeout:60000})
await new Promise(r=>setTimeout(r,3500))
for (const f of p.frames()) { try { const r = await f.evaluate(()=>({iw:innerWidth, sw:document.documentElement.scrollWidth, fix:document.documentElement.getAttribute('data-host-fix')})); if (f.url().includes('instinctusercontent')) console.log('INNER', JSON.stringify(r)) } catch(e){} }
await p.screenshot({path:'/tmp/shots2/fix2-top.png'})
await p.mouse.move(195,600)
for (let i=0;i<10;i++){ await p.mouse.wheel({deltaY:500}); await new Promise(r=>setTimeout(r,150)) }
await new Promise(r=>setTimeout(r,500))
await p.screenshot({path:'/tmp/shots2/fix2-scrolled.png'})
await b.close()
