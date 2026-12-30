import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const cart=[
 {id:'c1',kind:'case',refId:'burgundy',name:'كفر خمري',price:45,qty:1,modelName:'iPhone 15 Pro Max',colorHex:'#6E2231',patchPlace:[]},
 {id:'c2',kind:'patch',refId:'p-1',name:'صقر',price:18,qty:1},
 {id:'c3',kind:'patch',refId:'p-2',name:'زيتون',price:15,qty:2},
]
const out=[]
for(const [w,h] of [[320,568],[360,640],[393,844],[430,740]]){
  const p=await b.newPage()
  await p.setViewport({width:w,height:h,isMobile:w<600,hasTouch:w<600,deviceScaleFactor:1})
  await p.goto('http://127.0.0.1:8099/?v=ae1',{waitUntil:'domcontentloaded'})
  await p.evaluate(c=>localStorage.setItem('ghilaf.v1',JSON.stringify({cart:c})),cart)
  for(const r of ['cart','checkout']){
    await p.goto(`http://127.0.0.1:8099/?v=ae1#/${r}`,{waitUntil:'networkidle2'})
    await new Promise(x=>setTimeout(x,900))
    const res=await p.evaluate(()=>{
      const iw=innerWidth, sw=document.documentElement.scrollWidth, bad=[]
      document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width>0&&r.right>iw+1&&getComputedStyle(e).position!=='fixed')bad.push(`${e.tagName}.${(e.className||'').toString().slice(0,20)}@${Math.round(r.right)}`)})
      return {sw,iw,bad:[...new Set(bad)].slice(0,4),h:document.documentElement.scrollHeight,lines:document.querySelectorAll('.cart-line').length}
    })
    out.push(`${r}@${w}: sw=${res.sw} iw=${res.iw} h=${res.h} lines=${res.lines} ${res.bad.join(' | ')}`)
    if(w===393||w===320) await p.screenshot({path:`/downloads/AE-${r}-${w}.png`,fullPage:true})
  }
  await p.close()
}
console.log(out.join('\n'))
await b.close()
