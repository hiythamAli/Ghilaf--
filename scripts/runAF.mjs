import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const cart=[{id:'c1',kind:'case',refId:'burgundy',name:'كفر خمري',price:45,qty:1,modelName:'iPhone 15 Pro Max',colorHex:'#6E2231',patchPlace:[]},
 {id:'c2',kind:'patch',refId:'p-1',name:'صقر',price:18,qty:1},{id:'c3',kind:'patch',refId:'p-2',name:'زيتون',price:15,qty:2}]
const p=await b.newPage()
await p.setViewport({width:393,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
await p.goto('http://127.0.0.1:8099/?v=af1#/cart',{waitUntil:'networkidle2'})
await p.evaluate(c=>localStorage.setItem('ghilaf.v1',JSON.stringify({cart:c})),cart)
await p.reload({waitUntil:'networkidle2'}); await new Promise(r=>setTimeout(r,1200))
const ar=await p.evaluate(()=>[...document.body.innerText.split('\n')].filter(l=>/[\u0600-\u06FF]/.test(l)&&!/العربية|^غ$/.test(l.trim())).slice(0,8))
console.log('cart arabic:',JSON.stringify(ar))
await p.screenshot({path:'/downloads/AF-cart.png',fullPage:true})
await p.goto('http://127.0.0.1:8099/?v=af1#/checkout',{waitUntil:'networkidle2'}); await new Promise(r=>setTimeout(r,1000))
const ar2=await p.evaluate(()=>[...document.body.innerText.split('\n')].filter(l=>/[\u0600-\u06FF]/.test(l)&&!/العربية|^غ$/.test(l.trim())).slice(0,10))
console.log('checkout arabic:',JSON.stringify(ar2))
await p.screenshot({path:'/downloads/AF-checkout.png',fullPage:true})
console.log('ov',JSON.stringify(await p.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth}))))
await b.close()
