import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const touch=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts})
const tapAt=async(x,y)=>{ await touch('touchStart',[{x,y,id:1}]); await wait(60); await touch('touchEnd',[]); await wait(400) }
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/build`,{waitUntil:'networkidle2',timeout:60000}); await wait(2200)
const add=await p.evaluate(()=>{const e=document.querySelector('.bld2-stack-add'); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}})
await tapAt(add.x,add.y); await wait(700)
await p.screenshot({path:'/tmp/keys/b1.png'})
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:300,y:600,id:1}]})
for(let i=1;i<=12;i++){ await wait(16); await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:300-i*12,y:600-i*9,id:1}]}) }
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await wait(700)
await p.screenshot({path:'/tmp/keys/b2.png'})
await b.close()
