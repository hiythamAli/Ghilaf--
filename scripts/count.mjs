import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/build`,{waitUntil:'networkidle2',timeout:60000}); await wait(2000)
for (let k=0;k<3;k++){
  await p.evaluate(()=>document.querySelector('.bld2-stack-add')?.click()); await wait(600)
  console.log('grid buttons', await p.evaluate(()=>document.querySelectorAll('.bld2-grid button').length))
  await p.evaluate(()=>document.querySelectorAll('.bld2-grid button')[3]?.click()); await wait(500)
  await p.evaluate(()=>document.querySelector('.sh-add')?.click()); await wait(400)
  await p.evaluate(()=>document.querySelector('.sh-x')?.click()); await wait(350)
  await p.evaluate(()=>document.querySelector('.bld2-trayhead button')?.click()); await wait(300)
  console.log('k',k,'counts', await p.evaluate(()=>[...document.querySelectorAll('.bld2-stack-count')].map(e=>e.textContent)), 'meta', await p.evaluate(()=>document.querySelector('.bld2-meta')?.innerText))
}
await b.close()
