import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:393,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2.75})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const T=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts})
const tap=async(x,y)=>{ await T('touchStart',[{x,y,id:1,radiusX:9,radiusY:9,force:1}]); await wait(70); await T('touchEnd',[]); await wait(800) }
await p.goto('http://localhost:8099/#/build',{waitUntil:'networkidle2'}); await wait(2200)
// افتح بوبوفر اللون واضغط برتقالي
const st=await p.evaluate(()=>{const e=document.querySelector('.bld2-stage'); const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height*0.62}})
await tap(st.cx,st.cy); await wait(700)
const dots=await p.evaluate(()=>[...document.querySelectorAll('.bld2-pop-row button')].map(e=>{const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}}))
if(dots[0]) await tap(dots[0].cx,dots[0].cy); await wait(800)
await p.screenshot({path:'/tmp/k19/orange.png'})
console.log(JSON.stringify({dots:dots.length, name:await p.evaluate(()=>document.querySelector('.bld2-pop-name')?.textContent)}))
await b.close()
