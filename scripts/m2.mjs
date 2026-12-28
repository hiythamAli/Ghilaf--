import puppeteer from 'puppeteer-core'
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']})
const d=await b.newPage(); await d.setViewport({width:1440,height:900})
await d.goto('http://localhost:8099/#/',{waitUntil:'networkidle0'})
await d.evaluate(()=>{const b=[...document.querySelectorAll('.navhome-links button')].find(x=>/القائمة/.test(x.textContent||'')); b&&b.click()})
await new Promise(r=>setTimeout(r,600))
console.log(JSON.stringify(await d.evaluate(()=>{
  const g=s=>{const e=document.querySelector(s); if(!e)return null; const r=e.getBoundingClientRect(); return {x:Math.round(r.x),w:Math.round(r.width),dir:getComputedStyle(e).direction,ta:getComputedStyle(e).textAlign,pl:getComputedStyle(e).paddingInlineStart}}
  return {wrap:g('.sheet-wrap.is-side'), sheet:g('.sheet'), body:g('.sheet-body'), menu:g('.menu-sheet'), big:g('.menu-big'), firstA:g('.menu-big a'), ul:g('.menu-big')}
}),null,1)); await b.close()
