import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:393,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2.75})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const BASE='http://localhost:8099/'
const out={}
await p.goto(BASE+'#/',{waitUntil:'networkidle2'}); await wait(2200)
out.home=await p.evaluate(()=>{
  const g=s=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); const cs=getComputedStyle(e); return {w:Math.round(r.width),h:Math.round(r.height),fs:cs.fontSize,pct:+(r.width/window.innerWidth*100).toFixed(1)}}
  return {vw:window.innerWidth, nav:g('.nav'), h1:g('h1'), body:getComputedStyle(document.body).fontSize, cards:document.querySelectorAll('.card, .cg-card, .p-card').length}
})
await p.screenshot({path:'/tmp/k16/home.png'})
await p.goto(BASE+'#/cases',{waitUntil:'networkidle2'}); await wait(1800)
out.cases=await p.evaluate(()=>{
  const g=s=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); const cs=getComputedStyle(e); return {w:Math.round(r.width),h:Math.round(r.height),fs:cs.fontSize,pct:+(r.width/window.innerWidth*100).toFixed(1)}}
  return {title:g('.cg-title'), card:g('.cg-card'), desc:g('.cg-desc'), bar:g('.cg-bar'), nav:g('.nav')}
})
await p.screenshot({path:'/tmp/k16/cases.png'})
await p.goto(BASE+'#/build',{waitUntil:'networkidle2'}); await wait(1800)
out.build=await p.evaluate(()=>{
  const g=s=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); const cs=getComputedStyle(e); return {w:Math.round(r.width),h:Math.round(r.height),fs:cs.fontSize,pct:+(r.width/window.innerWidth*100).toFixed(1)}}
  return {tray:g('.bld2-tray'), stage:g('.bld2-stage'), h1:g('.bld2-head h1'), meta:g('.bld2-meta'), addcase:g('.bld2-addcase')}
})
await p.screenshot({path:'/tmp/k16/build.png'})
console.log(JSON.stringify(out,null,1))
await b.close()
