import pp from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,deviceScaleFactor:1})
await p.setRequestInterception(true)
p.on('request',async(req)=>{let path=new URL(req.url()).pathname; if(!extname(path))path='/index.html'; try{req.respond({status:200,contentType:types[extname(path)]||'application/octet-stream',body:await readFile(join('dist',path))})}catch{req.respond({status:404,body:'nf'})}})
await p.goto('http://gh.local/#/models',{waitUntil:'load'}); await new Promise(r=>setTimeout(r,1200))
console.log(await p.evaluate(()=>{
  const nav=document.querySelector('.nav'), pick=document.querySelector('.picker')
  return {route:document.body.dataset.route, navClass:nav?.className, navBg:nav&&getComputedStyle(nav).backgroundColor, navPos:nav&&getComputedStyle(nav).position, pickMT:pick&&getComputedStyle(pick).marginBlockStart, parent:nav?.parentElement?.className}
}))
await b.close()
