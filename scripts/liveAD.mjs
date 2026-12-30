import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const cart=[{id:'c1',kind:'case',refId:'burgundy',name:'كفر خمري',price:45,qty:1,modelName:'iPhone 15 Pro Max',colorHex:'#6E2231',patchPlace:[]},
 {id:'c2',kind:'patch',refId:'p-1',name:'صقر',price:18,qty:1},{id:'c3',kind:'patch',refId:'p-2',name:'زيتون',price:15,qty:2}]
const p=await b.newPage()
await p.setViewport({width:393,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
await p.goto('https://hiythamali.github.io/Ghilaf--/?v='+Date.now()+'#/cart',{waitUntil:'networkidle2'})
await p.evaluate(c=>localStorage.setItem('ghilaf.v1',JSON.stringify({cart:c})),cart)
await p.reload({waitUntil:'networkidle2'}); await new Promise(r=>setTimeout(r,1500))
const info=await p.evaluate(()=>({gpay:!!document.querySelector('.cart-gpay'),disc:!!document.querySelector('.cart-disc'),h:document.documentElement.scrollHeight}))
console.log(JSON.stringify(info))
await p.screenshot({path:'/downloads/AH-cart.png',fullPage:true})
await b.close()
