import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const routes=['/','/cases','/collections/f','/patches','/p/p-1','/search','/cart','/checkout','/build','/board','/pages/about-us-1']
const widths=[[320,568],[360,640],[375,667],[393,844],[430,740],[768,1024],[1280,800]]
const out=[]
for (const [w,h] of widths) {
  const p=await b.newPage()
  await p.setViewport({width:w,height:h,isMobile:w<600,hasTouch:w<600,deviceScaleFactor:1})
  for (const r of routes) {
    await p.goto('http://127.0.0.1:8099/?v=au1#'+r,{waitUntil:'domcontentloaded'})
    await wait(700)
    const res=await p.evaluate(()=>{
      const sw=document.documentElement.scrollWidth, iw=window.innerWidth
      const bad=[]
      if (sw>iw+1) {
        document.querySelectorAll('body *').forEach(e=>{
          const r=e.getBoundingClientRect()
          if (r.width>0 && r.right>iw+1 && getComputedStyle(e).position!=='fixed') {
            const par=e.parentElement
            const pr=par?par.getBoundingClientRect():null
            if (!pr || pr.right<=iw+1 || par===document.body) bad.push(`${e.tagName.toLowerCase()}.${(e.className||'').toString().split(' ')[0]}:${Math.round(r.right)}`)
          }
        })
      }
      return {sw,iw,bad:bad.slice(0,4)}
    })
    if (res.sw>res.iw+1) out.push(`${w}px ${r} sw=${res.sw} :: ${res.bad.join(' ')}`)
  }
  await p.close()
}
console.log(out.join('\n')||'no overflow')
await b.close()
