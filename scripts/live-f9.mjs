import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const v=Date.now()
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${v}#/models`,{waitUntil:'networkidle2',timeout:60000}); await wait(2500)
await p.evaluate(()=>localStorage.removeItem('ghilaf.picked'))
await p.screenshot({path:'/tmp/keys/L9-bands.png'})
await p.evaluate(()=>document.querySelectorAll('.picker-row')[0]?.click()); await wait(300)
await p.screenshot({path:'/tmp/keys/L9-fade.png'})
await wait(1500); await p.screenshot({path:'/tmp/keys/L9-landed.png'})
// add 3 patches
await p.evaluate(()=>document.querySelector('.bld2-case')?.dispatchEvent(new MouseEvent('click',{bubbles:true}))); await wait(300)
await p.evaluate(()=>document.querySelector('.bld2-stage')?.dispatchEvent(new MouseEvent('click',{bubbles:true}))); await wait(300)
await p.evaluate(()=>document.querySelector('.bld2-stack-add')?.click()); await wait(700)
for (const n of [3,5,6]) {
  await p.evaluate(i=>document.querySelectorAll('.bld2-grid button')[i]?.click(), n); await wait(500)
  await p.evaluate(()=>document.querySelector('.sh-add')?.click()); await wait(350)
  await p.evaluate(()=>document.querySelector('.sh-x')?.click()); await wait(350)
  if (n!==6) { await p.evaluate(()=>document.querySelector('.bld2-stack-add')?.click()); await wait(500) }
}
await p.screenshot({path:'/tmp/keys/L9-stacks.png'})
await p.evaluate(()=>document.querySelector('.bld2-stack-add')?.click()); await wait(600)
await p.evaluate(()=>document.querySelectorAll('.bld2-grid button')[3]?.click()); await wait(700)
await p.evaluate(()=>document.querySelector('.sh-add')?.click()); await wait(500)
await p.evaluate(()=>document.querySelector('.sh-step button:last-child')?.click()); await wait(500)
await p.screenshot({path:'/tmp/keys/L9-sheet.png'})
await b.close(); console.log('ok')
