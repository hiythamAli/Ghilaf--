import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setViewport({width:393,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
await p.goto('http://127.0.0.1:8099/?v=ao1#/patches',{waitUntil:'networkidle2'}); await new Promise(r=>setTimeout(r,1500))
await p.screenshot({path:'/downloads/AO-dark.png',clip:{x:0,y:400,width:393,height:320}})
await p.evaluate(()=>[...document.querySelectorAll('button')].find(x=>x.getAttribute('aria-label')==='إضاءة')?.click()); await new Promise(r=>setTimeout(r,600))
await p.screenshot({path:'/downloads/AO-light.png',clip:{x:0,y:400,width:393,height:320}})
await b.close()
