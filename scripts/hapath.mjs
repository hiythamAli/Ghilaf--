import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const v=Date.now()
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${v}#/models`,{waitUntil:'networkidle2',timeout:60000}); await wait(2400)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()})
await p.evaluate(()=>document.querySelectorAll('.picker-row')[0]?.click()); await wait(2600)
const shots=[]
const tap=async(sel,ms=600)=>{ await p.evaluate(s=>document.querySelector(s)?.click(),sel); await wait(ms) }
// change colour twice like he does
await tap('.bld2-case',500); await p.screenshot({path:'/tmp/keys/ha-0.png'})
await p.evaluate(()=>document.querySelectorAll('.bld2-pop button')[2]?.click()); await wait(500)
await p.evaluate(()=>document.querySelectorAll('.bld2-pop button')[3]?.click()); await wait(600)
await p.evaluate(()=>document.querySelector('.bld2-pop')&&document.querySelector('.bld2-pop button')?.click()); await wait(300)
// add rose
await tap('.bld2-stack-add',700)
await p.evaluate(()=>{const btns=[...document.querySelectorAll('.bld2-grid button')]; btns[14]?.click()}); await wait(700)
await tap('.sh-add',600)
await p.evaluate(()=>document.querySelector('.sh-x')?.click()); await wait(600)
await p.evaluate(()=>document.querySelector('.bld2-trayhead button')?.click()); await wait(500)
await p.screenshot({path:'/tmp/keys/ha-1.png'})
// add boxing glove + cactus
for (const idx of [13,8]) {
  await tap('.bld2-stack-add',700)
  await p.evaluate(i=>{const btns=[...document.querySelectorAll('.bld2-grid button')]; btns[i]?.click()}, idx); await wait(700)
  await tap('.sh-add',600)
  await p.evaluate(()=>document.querySelector('.sh-x')?.click()); await wait(500)
  await p.evaluate(()=>document.querySelector('.bld2-trayhead button')?.click()); await wait(500)
}
await p.screenshot({path:'/tmp/keys/ha-2.png'})
console.log('meta', await p.evaluate(()=>document.querySelector('.bld2-meta')?.innerText), 'items', await p.evaluate(()=>document.querySelectorAll('.bld2-it').length))
await b.close()
