import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
for(const w of [393,768]){
  const p=await b.newPage()
  await p.setViewport({width:w,height:w<600?844:1024,isMobile:w<600,hasTouch:w<600,deviceScaleFactor:1})
  await p.goto('http://127.0.0.1:8099/?v=ap2#/search?q=patch',{waitUntil:'networkidle2'})
  await new Promise(r=>setTimeout(r,1200))
  console.log(w, JSON.stringify(await p.evaluate(()=>document.body.innerText.split('\n').filter(Boolean).slice(0,10))))
  await p.close()
}
await b.close()
