import puppeteer from 'puppeteer-core'
const url = process.argv[2]
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-gpu','--hide-scrollbars'] })
const p = await browser.newPage()
const logs = []
p.on('console', m => logs.push(m.type()+': '+m.text().slice(0,200)))
p.on('pageerror', e => logs.push('PAGEERROR: '+e.message.slice(0,300)))
await p.setViewport({width:1280,height:900})
await p.goto(url, { waitUntil:'networkidle2', timeout: 45000 }).catch(e=>logs.push('NAV '+e.message.slice(0,120)))
await new Promise(r=>setTimeout(r,6000))
const html = await p.evaluate(()=>document.body.innerHTML.slice(0,300))
const frames = p.frames().map(f=>f.url().slice(0,90))
await p.screenshot({path:'/tmp/shots2/prev2.png'})
console.log(JSON.stringify({logs: logs.slice(0,12), html, frames}, null, 1))
await browser.close()
