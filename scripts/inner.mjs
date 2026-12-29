import pp from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
await p.setRequestInterception(true)
p.on('request',async(req)=>{let path=new URL(req.url()).pathname; if(!extname(path))path='/index.html'; try{req.respond({status:200,contentType:types[extname(path)]||'application/octet-stream',body:await readFile(join('dist',path))})}catch{req.respond({status:404,body:'nf'})}})
const go=async(r,wait=1500)=>{await p.goto('http://gh.local/'+r,{waitUntil:'load'});await new Promise(t=>setTimeout(t,wait))}
await go('#/build',1800)
// add to bag twice
for (let i=0;i<2;i++){const btn=await p.$('.bld2-round:last-child'); if(btn) await btn.click(); await new Promise(t=>setTimeout(t,600))}
await go('#/cart',1500); await p.screenshot({path:'/tmp/our-cart.png'}); console.log('cart ok')
await go('#/patches',1800); await p.screenshot({path:'/tmp/our-patches.png'}); console.log('patches ok')
await go('#/build',1800)
const menu=await p.evaluateHandle(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Menu'))
if(menu) { await menu.asElement().click(); await new Promise(t=>setTimeout(t,900)) }
await p.screenshot({path:'/tmp/our-menu.png'}); console.log('menu ok')
await b.close()
