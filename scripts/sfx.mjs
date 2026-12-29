import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
await p.evaluateOnNewDocument(() => {
  window.__sfx = 0
  const AC = window.AudioContext
  const wrap = (C) => class extends C { createOscillator() { window.__sfx++; return super.createOscillator() } createBufferSource() { window.__sfx++; return super.createBufferSource() } }
  window.AudioContext = wrap(AC)
})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/build`,{waitUntil:'networkidle2',timeout:60000}); await wait(2200)
const add = async (n) => { await p.evaluate(()=>document.querySelector('.bld2-stack-add')?.click()); await wait(650); await p.evaluate(i=>document.querySelectorAll('.bld2-grid button')[i]?.click(), n); await wait(600); await p.evaluate(()=>document.querySelector('.sh-add')?.click()); await wait(450); await p.evaluate(()=>document.querySelector('.sh-x')?.click()); await wait(400) }
await add(3); await add(3); await add(3); await add(5); await add(5)
console.log('sfx after adds', await p.evaluate(()=>window.__sfx))
await p.screenshot({path:'/tmp/keys/comp/mine-stacks.png'})
await p.evaluate(()=>document.querySelector('.bld2-addbtn')?.click()); await wait(400)
console.log('sfx after bag', await p.evaluate(()=>window.__sfx))
await p.screenshot({path:'/tmp/keys/comp/mine-toast.png'})
await b.close()
