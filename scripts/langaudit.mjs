import pp from 'puppeteer-core'
const routes=['','cases','collections/shop-patches','p/falcon','patches','search?q=patch','cart','checkout','models','build','board','pages/about-us-1','pages/shipping-delivery','pages/returns-refunds','pages/faqs','pages/contact-us','policies/privacy-policy','policies/refund-policy','policies/shipping-policy','policies/terms-of-service','admin']
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
for(const r of routes){
  const p=await b.newPage()
  await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1})
  await p.goto(`http://127.0.0.1:8099/?v=la1#/${r}`,{waitUntil:'networkidle2'})
  await new Promise(x=>setTimeout(x,1200))
  const bad=await p.evaluate(()=>{
    const out=[]
    const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
    let n
    while((n=tw.nextNode())){
      const t=(n.nodeValue||'').trim()
      if(!t) continue
      if(!/[\u0600-\u06FF]/.test(t)) continue
      const p=n.parentElement
      out.push(`${p?.tagName}.${(p?.className||'').toString().slice(0,28)} :: ${t.slice(0,90)}`)
    }
    return [...new Set(out)]
  })
  console.log(`\n## /${r} — ${bad.length}`)
  bad.slice(0,12).forEach(x=>console.log('  '+x))
  await p.close()
}
await b.close()
