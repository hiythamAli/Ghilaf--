import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--font-render-hinting=none']})
const m = await b.newPage(); await m.setViewport({width:390,height:844,deviceScaleFactor:2, isMobile:true, hasTouch:true})
await m.goto('https://files.instinct.com/u3hkqv72zda2', {waitUntil:'networkidle2', timeout:60000})
await new Promise(r=>setTimeout(r,3000))
for (const f of m.frames()) {
  try {
    const r = await f.evaluate(()=>({url: location.href.slice(0,80), iw: innerWidth, ih: innerHeight, sw: document.documentElement.scrollWidth, bodyW: Math.round(document.body.getBoundingClientRect().width), zoom: getComputedStyle(document.documentElement).zoom, fs: getComputedStyle(document.documentElement).fontSize, meta: (document.querySelector('meta[name=viewport]')||{}).content||null, dir: document.documentElement.dir}))
    console.log(JSON.stringify(r))
  } catch(e) { console.log('frame err', f.url().slice(0,60), e.message.slice(0,60)) }
}
const ifr = await m.evaluate(()=>{ const f=document.querySelector('iframe'); if(!f) return null; const s=getComputedStyle(f); return {w:f.getBoundingClientRect().width,h:f.getBoundingClientRect().height,transform:s.transform,zoom:s.zoom,widthAttr:f.getAttribute('width')} })
console.log('IFRAME', JSON.stringify(ifr))
await b.close()
