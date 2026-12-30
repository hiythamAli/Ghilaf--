import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
// board light + dark at 393
const p=await b.newPage()
await p.setViewport({width:393,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
await p.goto('http://127.0.0.1:8099/?v=aj1#/board',{waitUntil:'networkidle2'}); await wait(1500)
await p.screenshot({path:'/downloads/AJ-board-dark.png'})
await p.evaluate(()=>document.querySelectorAll('.ps-round')[1]?.click()); await wait(800)
await p.screenshot({path:'/downloads/AJ-board-light.png'})
await p.close()
// tablet + landscape inner pages
for(const [w,h,tag] of [[768,1024,'t768'],[844,390,'l844'],[1280,800,'d1280']]){
  const q=await b.newPage()
  await q.setViewport({width:w,height:h,isMobile:w<900,hasTouch:w<900,deviceScaleFactor:1})
  for(const [n,r] of [['cases','cases'],['patchshop','collections/shop-patches'],['cart','cart'],['search','search?q=patch']]){
    await q.goto(`http://127.0.0.1:8099/?v=aj1#/${r}`,{waitUntil:'networkidle2'}); await wait(900)
    const ov=await q.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth}))
    if(ov.sw>ov.iw+1) console.log('OVERFLOW',tag,n,JSON.stringify(ov))
    if(tag!=='d1280') await q.screenshot({path:`/downloads/AJ-${tag}-${n}.png`})
  }
  await q.close()
}
console.log('done')
await b.close()
