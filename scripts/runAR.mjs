import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
await p.goto('http://127.0.0.1:8099/?v=ar1#/build',{waitUntil:'networkidle2'})
await new Promise(r=>setTimeout(r,1800))
console.log(await p.evaluate(()=>[...document.querySelectorAll('.bld2 *')].map(e=>{const c=getComputedStyle(e);const r=e.getBoundingClientRect();return (c.backgroundColor!=='rgba(0, 0, 0, 0)'||c.backgroundImage!=='none')?`${e.className}|${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.width)},${Math.round(r.height)}|${c.backgroundColor}|${c.backgroundImage.slice(0,40)}`:null}).filter(Boolean).slice(0,12).join('\n')))
await b.close()
