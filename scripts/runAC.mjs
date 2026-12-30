import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const cart=[
 {id:'c1',kind:'case',refId:'falcon',name:'كفر خمري',price:45,qty:1,modelId:'ip15pm',modelName:'iPhone 15 Pro Max',colorHex:'#6E1F2A'},
 {id:'c2',kind:'patch',refId:'p1',name:'Falcon',price:18,qty:2},
 {id:'c3',kind:'patch',refId:'p2',name:'Palestine',price:18,qty:1},
]
const widths=[[320,568],[360,640],[393,844],[430,740]]
const out=[]
for(const [w,h] of widths){
  const p=await b.newPage()
  await p.setViewport({width:w,height:h,isMobile:w<600,hasTouch:w<600,deviceScaleFactor:1})
  await p.goto('http://127.0.0.1:8099/?v=ac1',{waitUntil:'domcontentloaded'})
  await p.evaluate((c)=>localStorage.setItem('ghilaf.v1',JSON.stringify({cart:c})),cart)
  for(const r of ['cart','checkout']){
    await p.goto(`http://127.0.0.1:8099/?v=ac1#/${r}`,{waitUntil:'networkidle2'})
    await new Promise(x=>setTimeout(x,900))
    const res=await p.evaluate(()=>{
      const iw=window.innerWidth, sw=document.documentElement.scrollWidth
      const bad=[]
      document.querySelectorAll('body *').forEach(e=>{
        const r=e.getBoundingClientRect()
        if(r.width>0&&r.right>iw+1&&getComputedStyle(e).position!=='fixed') bad.push(`${e.tagName}.${(e.className||'').toString().slice(0,24)}@${Math.round(r.right)}`)
      })
      return {sw,iw,bad:[...new Set(bad)].slice(0,5),h:document.documentElement.scrollHeight}
    })
    out.push(`${r}@${w}: sw=${res.sw} iw=${res.iw} h=${res.h} ${res.bad.join(' | ')}`)
    if(w===393) await p.screenshot({path:`/downloads/AC-${r}.png`,fullPage:true})
  }
  await p.close()
}
console.log(out.join('\n'))
await b.close()
