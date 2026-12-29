import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:393,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2.75})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const touch=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts})
const jitter=async(x,y)=>{ await touch('touchStart',[{x,y,id:1,radiusX:9,radiusY:9,force:1}]); await wait(70); await touch('touchEnd',[]); await wait(700) }
const drag=async(x1,y1,x2,y2,steps=20)=>{ await touch('touchStart',[{x:x1,y:y1,id:1,radiusX:9,radiusY:9,force:1}]); for(let i=1;i<=steps;i++){ await wait(18); await touch('touchMove',[{x:x1+(x2-x1)*i/steps,y:y1+(y2-y1)*i/steps,id:1,radiusX:9,radiusY:9,force:1}]) } await wait(60); await touch('touchEnd',[]); await wait(700) }
const R=async sel=>await p.evaluate(x=>{const e=document.querySelector(x); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2}},sel)
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/build`,{waitUntil:'networkidle2',timeout:60000}); await wait(1200)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(2200)
// patch board -> pick dice -> add -> done
const pill=await R('.bld2-addbtn'); if(pill) await jitter(pill.cx,pill.cy); await wait(900)
const dice=await p.evaluate(()=>{const re=new RegExp('/st20[-._]'); const e=[...document.querySelectorAll('.board-sticker')].find(el=>re.test(el.querySelector('img')?.src||'')); if(!e) return null; const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}})
if(dice){ await jitter(dice.cx,dice.cy); await wait(800) }
const ad=await R('.pd-add'); if(ad) await jitter(ad.cx,ad.cy); await wait(500)
const px=await R('.pd-x'); if(px) await jitter(px.cx,px.cy); await wait(400)
const dn=await R('.board-done'); if(dn) await jitter(dn.cx,dn.cy); await wait(1200)
const stk=await R('.bld2-stack-top'); const cs=await R('.bld2-case')
if(stk&&cs) await drag(stk.cx,stk.cy, cs.x+cs.w*0.45, cs.y+cs.h*0.62)
const bag=await p.evaluate(()=>{const e=[...document.querySelectorAll('.bld2-round')].pop(); if(!e) return null; const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}})
if(bag) await jitter(bag.cx,bag.cy); await wait(900)
const vb=await R('.bld2-bagged-view'); if(vb){ await jitter(vb.cx,vb.cy); await wait(1600) }
await p.screenshot({path:'/tmp/k7/cart-top.png'})
const cart=await p.evaluate(()=>({nav:document.querySelector('.nav-icons')?.innerText.replace(/\n/g,' '), badge:document.querySelector('.nav-badge')?.textContent, rows:document.querySelector('.cart-lines')?.innerText.replace(/\n+/g,' | '), trash:!!document.querySelector('.cart-trash'), patchImg:(()=>{const i=document.querySelector('.cart-line-patch'); if(!i) return null; const r=i.getBoundingClientRect(); const par=i.parentElement.getBoundingClientRect(); return {iw:Math.round(r.width),ih:Math.round(r.height),pw:Math.round(par.width),ph:Math.round(par.height),natural:i.naturalWidth}})(), removeText:!!document.evaluate("//button[contains(.,'شيل')]",document,null,9,null).singleNodeValue}))
// collection sheet
await p.evaluate(()=>{location.hash='#/board'}); await wait(1500)
const all=await R('.board-all'); if(all) await jitter(all.cx,all.cy); await wait(1000)
await p.screenshot({path:'/tmp/k7/coll.png'})
const coll=await p.evaluate(()=>({labels:[...document.querySelectorAll('.coll-slider label, .coll-range label, .coll-slider b')].map(e=>e.textContent.trim()), ranges:[...document.querySelectorAll('.coll-slider input[type=range], input[type=range]')].map(i=>i.min+'-'+i.max), rows:document.querySelectorAll('.coll-grid button').length, selDot:(()=>{const e=document.querySelector('.coll-grid button.on i'); return e?getComputedStyle(e).backgroundColor:null})()}))
console.log(JSON.stringify({cart,coll},null,1))
await b.close()
