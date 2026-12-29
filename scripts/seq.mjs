import pp from 'puppeteer-core'
import fs from 'fs'
const dir='/tmp/keys/seq'; fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir,{recursive:true})
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const v=Date.now()
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${v}#/models`,{waitUntil:'networkidle2',timeout:60000}); await wait(2500)
try{await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()})}catch{}
await p.evaluate(()=>document.querySelectorAll('.picker-row')[0]?.click())
for(let i=0;i<12;i++){ await p.screenshot({path:`${dir}/A${String(i).padStart(2,'0')}.png`}); await wait(220) }
await wait(1200)
await p.evaluate(()=>document.querySelector('.bld2-case')?.dispatchEvent(new MouseEvent('click',{bubbles:true}))); await wait(400)
await p.evaluate(()=>document.querySelector('.bld2-stack-add')?.click()); await wait(700)
await p.screenshot({path:`${dir}/S00.png`})
await p.evaluate(()=>document.querySelectorAll('.bld2-grid button')[3]?.click())
for(let i=1;i<8;i++){ await wait(110); await p.screenshot({path:`${dir}/S${String(i).padStart(2,'0')}.png`}) }
await b.close(); console.log('ok '+dir)
