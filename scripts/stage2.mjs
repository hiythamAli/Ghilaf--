import puppeteer from 'puppeteer-core'
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']})
const d=await b.newPage(); await d.setViewport({width:1440,height:900})
const cands=['#iphone-16-pro-max','#iphone-16-pro','#iphone-18','#iphone-18-pro-max']
for(const h of cands){
  await d.goto('https://anzrout.com/'+h,{waitUntil:'networkidle2',timeout:60000})
  await new Promise(r=>setTimeout(r,3500))
  const info=await d.evaluate(()=>{const g=id=>{const e=document.getElementById(id);if(!e)return null;const r=e.getBoundingClientRect();const c=getComputedStyle(e);return{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),op:c.opacity,vis:c.visibility,txt:(e.textContent||'').trim().slice(0,60)}};return{cls:document.body.className,hash:location.hash,title:g('title'),panel:g('panel'),obig:g('obig'),ctitle:g('ctitle'),addp:g('addp'),ototal:g('ototal'),oname:g('oname'),plus:g('plus'),tiles:g('tiles')}})
  console.log(h, JSON.stringify(info))
  await d.screenshot({path:'/tmp/stg-'+h.replace('#','')+'.png'})
}
await b.close()
