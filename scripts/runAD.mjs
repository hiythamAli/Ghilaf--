import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const w=390,h=844
const p=await b.newPage()
await p.setViewport({width:w,height:h,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
await p.goto('http://127.0.0.1:8099/?v=ad1#/build',{waitUntil:'networkidle2'})
await p.evaluate(()=>localStorage.removeItem('ghilaf.v1'))
await p.reload({waitUntil:'networkidle2'}); await wait(1800)
// place two patches by tapping grid items
for(const i of [0,2]){ await p.evaluate(i=>document.querySelectorAll('.bld2-grid button')[i]?.click(), i); await wait(500) }
// add to bag
await p.evaluate(()=>document.querySelector('.bld2-round[aria-label="السلة"]')?.click()); await wait(700)
const lines=await p.evaluate(()=>JSON.parse(localStorage.getItem('ghilaf.v1')||'{}').cart?.map(l=>`${l.kind}:${l.name}:${l.price}x${l.qty}:${(l.patchPlace||[]).length}pins`))
console.log('cart:',JSON.stringify(lines))
await p.goto('http://127.0.0.1:8099/?v=ad1#/cart',{waitUntil:'networkidle2'}); await wait(1200)
await p.screenshot({path:'/downloads/AD-cart.png',fullPage:true})
const ov=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth,h:document.documentElement.scrollHeight}))
console.log('cart ov',JSON.stringify(ov))
await p.goto('http://127.0.0.1:8099/?v=ad1#/checkout',{waitUntil:'networkidle2'}); await wait(1000)
await p.screenshot({path:'/downloads/AD-checkout.png',fullPage:true})
console.log('checkout ov',JSON.stringify(await p.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth,h:document.documentElement.scrollHeight}))))
await b.close()
