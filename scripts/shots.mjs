import pp from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
await p.setRequestInterception(true)
p.on('request',async(req)=>{let path=new URL(req.url()).pathname; if(!extname(path))path='/index.html'; try{req.respond({status:200,contentType:types[extname(path)]||'application/octet-stream',body:await readFile(join('dist',path))})}catch{req.respond({status:404,body:'nf'})}})
for (const [name,route] of [['home','#/'],['models','#/models'],['build','#/build'],['cart','#/cart']]) {
  await p.goto('http://gh.local/'+route,{waitUntil:'load'}); await new Promise(r=>setTimeout(r,3200))
  await p.screenshot({path:`/tmp/en-${name}.png`})
  console.log(name, await p.evaluate(()=>document.documentElement.dir+' '+document.documentElement.lang+' | '+document.querySelector('.nav-logo')?.textContent))
}
await b.close()
