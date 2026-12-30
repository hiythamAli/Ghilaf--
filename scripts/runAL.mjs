import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const B='http://127.0.0.1:8099/?v=al1'
await p.goto(B+'#/board',{waitUntil:'networkidle2'}); await wait(2000)
console.log(await p.evaluate(()=>[...new Set([...document.querySelectorAll('div,button,span')].filter(e=>e.querySelector(':scope > img')&&e.getBoundingClientRect().width>50&&e.getBoundingClientRect().width<130).map(e=>e.className))].join(' | ')))
await b.close()
