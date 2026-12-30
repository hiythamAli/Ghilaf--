import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const B='http://127.0.0.1:8099/?v=ah1'
await p.goto(B+'#/build',{waitUntil:'networkidle2'}); await wait(2200)
await p.screenshot({path:'/downloads/AH-build.png'})
console.log(await p.evaluate(()=>[...document.querySelectorAll('button,[role=button]')].slice(0,14).map(e=>(e.className||'')+'|'+(e.getAttribute('aria-label')||'')+'|'+(e.textContent||'').trim().slice(0,18)).join('\n')))
await b.close()
