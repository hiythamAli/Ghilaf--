import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--font-render-hinting=none']})
const m = await b.newPage(); await m.setViewport({width:390,height:844,deviceScaleFactor:2, isMobile:true, hasTouch:true})
await m.goto('https://files.instinct.com/u3hkqv72zda2', {waitUntil:'networkidle2', timeout:60000})
await new Promise(r=>setTimeout(r,2500))
const info = await m.evaluate(()=>({
  innerWidth, sw: document.documentElement.scrollWidth, dir: document.documentElement.dir,
  bodyW: Math.round(document.body.getBoundingClientRect().width),
  meta: (document.querySelector('meta[name=viewport]')||{}).content || null,
  widest: [...document.querySelectorAll('body *')].map(e=>({t:e.tagName+'.'+(typeof e.className==='string'?e.className:''), w:Math.round(e.getBoundingClientRect().width)})).sort((a,b)=>b.w-a.w).slice(0,8),
}))
console.log('MOBILE', JSON.stringify(info))
await m.screenshot({path:'/tmp/shots2/live-mobile-top.png'})
await b.close()
