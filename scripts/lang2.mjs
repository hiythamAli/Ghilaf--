import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
for(const r of ['pages/about-us-1','pages/faqs','search','cases']){
  const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1})
  await p.goto(`http://127.0.0.1:8099/?v=l2${r}#/${r}`,{waitUntil:'networkidle2'}); await new Promise(x=>setTimeout(x,1000))
  const txt=await p.evaluate(()=>document.body.innerText.split('\n').filter(l=>/[\u0600-\u06FF]/.test(l)&&!/العربية|^غ$/.test(l.trim())).slice(0,6))
  console.log(r, JSON.stringify(txt))
  await p.close()
}
await b.close()
