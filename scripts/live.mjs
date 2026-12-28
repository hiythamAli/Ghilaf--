import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-gpu','--hide-scrollbars'] })
const p = await b.newPage()
const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,120)))
await p.setViewport({width:1280,height:900})
await p.goto('https://files.instinct.com/u3hkqv72zda2',{waitUntil:'networkidle2',timeout:45000})
await new Promise(r=>setTimeout(r,6000))
await p.screenshot({path:'/tmp/shots2/live.png'})
const f = p.frames().find(f=>f.url().includes('instinctusercontent'))
if (f) { await f.evaluate(()=>window.scrollTo(0,900)); await new Promise(r=>setTimeout(r,600)); await p.screenshot({path:'/tmp/shots2/live2.png'}) }
console.log(JSON.stringify({errs, frames:p.frames().length}))
await b.close()
