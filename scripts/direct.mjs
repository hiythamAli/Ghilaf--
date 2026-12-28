import puppeteer from 'puppeteer-core'
const url = 'https://filerevision-01maywgevkg0xj7tyje0gat339.instinctusercontent.com/index.html'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox']})
const p = await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true})
const r = await p.goto(url, {waitUntil:'networkidle2', timeout:60000})
console.log('status', r && r.status())
await new Promise(r=>setTimeout(r,3000))
console.log('info', JSON.stringify(await p.evaluate(()=>({iw:innerWidth, sw:document.documentElement.scrollWidth, title:document.title, rootChildren: document.getElementById('root')?.children.length}))))
await p.screenshot({path:'/tmp/shots2/direct-mobile.png'})
await b.close()
