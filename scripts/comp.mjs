import pp from 'puppeteer-core'
import fs from 'fs'
const dir='/tmp/keys/comp'; fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir,{recursive:true})
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/models`,{waitUntil:'networkidle2',timeout:60000}); await wait(2600)
try{await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()})}catch{}
await p.screenshot({path:`${dir}/mine-bands.png`})
await p.evaluate(()=>document.querySelectorAll('.picker-row')[0]?.click())
await wait(560); await p.screenshot({path:`${dir}/mine-blur.png`})
await wait(1600); await p.screenshot({path:`${dir}/mine-config.png`})
// stacks + sheet
await p.evaluate(()=>document.querySelector('.bld2-stack-add')?.click()); await wait(700)
for (const n of [3,5,6]) {
  await p.evaluate(i=>document.querySelectorAll('.bld2-grid button')[i]?.click(), n); await wait(600)
  await p.evaluate(()=>document.querySelector('.sh-add')?.click()); await wait(400)
  await p.evaluate(()=>document.querySelector('.sh-x')?.click()); await wait(400)
  if(n!==6){ await p.evaluate(()=>document.querySelector('.bld2-stack-add')?.click()); await wait(600) }
}
await p.screenshot({path:`${dir}/mine-stacks.png`})
await p.evaluate(()=>document.querySelector('.bld2-stack-add')?.click()); await wait(650)
await p.evaluate(()=>document.querySelectorAll('.bld2-grid button')[3]?.click()); await wait(900)
await p.screenshot({path:`${dir}/mine-sheet.png`})
await p.evaluate(()=>document.querySelector('.sh-add')?.click()); await wait(500)
await p.evaluate(()=>document.querySelector('.sh-x')?.click()); await wait(400)
await p.evaluate(()=>document.querySelector('.bld2-addbtn')?.click()); await wait(420)
await p.screenshot({path:`${dir}/mine-toast.png`})
await b.close(); console.log('ok')
