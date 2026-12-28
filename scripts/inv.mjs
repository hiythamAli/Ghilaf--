import puppeteer from 'puppeteer-core'
import fs from 'fs'
const out=[]
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']})
const p=await b.newPage(); await p.setViewport({width:1440,height:900})
const wait=(ms)=>new Promise(r=>setTimeout(r,ms))
const snap=async(name,note)=>{
  const i=await p.evaluate(()=>{
    const vis=[...document.querySelectorAll('[id]')].filter(e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'}).map(e=>e.id)
    return {url:location.href, visibleIds:[...new Set(vis)].slice(0,60), text:document.body.innerText.replace(/\n{2,}/g,'\n').slice(0,900)}
  })
  out.push({name,note,...i}); await p.screenshot({path:`/tmp/inv-${name}.png`}); console.log('OK',name,i.url)
}
const clickJs=async(sel)=>{const r=await p.evaluate((s)=>{const e=document.querySelector(s); if(!e) return 'missing'; e.click(); return 'clicked'},sel); await wait(1200); return r}
try{
  await p.goto('https://anzrout.com/',{waitUntil:'networkidle2',timeout:45000}); await wait(2500)
  await snap('01-home-landing')
  console.log('hcases card:', await clickJs('#hcases')); await wait(1500); await snap('02-hcases')
  console.log('next:', await clickJs('#next')); await snap('03-next')
  console.log('models:', await clickJs('#models')); await snap('04-models')
  console.log('menu:', await clickJs('#menu-open')); await snap('05-menu')
  console.log('plus:', await clickJs('#plus')); await snap('06-plus')
}catch(e){ out.push({name:'home-err',err:String(e).slice(0,200)}) }
try{
  await p.goto('https://anzrout.com/collections/shop-patches',{waitUntil:'networkidle2',timeout:45000}); await wait(2500)
  await snap('07-patches')
  const box=await p.evaluate(()=>{const e=document.querySelector('#hpatches, #cb-patches, #holder')||document.body; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}})
  await p.mouse.move(box.x,box.y); await p.mouse.down(); await p.mouse.move(box.x-160,box.y-120,{steps:14}); await wait(300); await p.mouse.up(); await wait(900)
  await snap('08-patches-dragged')
  const sticker=await p.evaluate(()=>{const cand=[...document.querySelectorAll('img,svg,a[href*="/products/"]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>40&&r.width<400&&r.height>40&&r.y>60}); const e=cand[Math.floor(cand.length/2)]; if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,tag:e.tagName} })
  if(sticker){ await p.mouse.click(sticker.x,sticker.y); await wait(1400); await snap('09-sticker-tap') } else out.push({name:'09-sticker-tap',err:'no sticker found'})
}catch(e){ out.push({name:'patches-err',err:String(e).slice(0,200)}) }
try{
  await p.goto('https://anzrout.com/collections/f',{waitUntil:'networkidle2',timeout:45000}); await wait(2200)
  await snap('10-cases')
  const card=await p.evaluate(()=>{const a=document.querySelector('a[href*="/products/"]'); if(!a) return null; const r=a.getBoundingClientRect(); return {href:a.getAttribute('href'),x:r.x+r.width/2,y:r.y+r.height/2}})
  if(card){ await p.mouse.click(card.x,card.y); await wait(2500); await snap('11-product') } else out.push({name:'11-product',err:'no product link'})
}catch(e){ out.push({name:'cases-err',err:String(e).slice(0,200)}) }
try{
  await p.goto('https://anzrout.com/cart',{waitUntil:'networkidle2',timeout:45000}); await wait(2000); await snap('12-cart')
  const btn=await p.evaluate(()=>{const b=[...document.querySelectorAll('button,a')].find(e=>/check\s?out/i.test(e.textContent||'')); if(!b) return null; b.click(); return b.textContent.trim().slice(0,40)})
  await wait(3500); await snap('13-checkout'); out.push({name:'checkout-button',note:String(btn)})
}catch(e){ out.push({name:'cart-err',err:String(e).slice(0,200)}) }
fs.writeFileSync('/workspace/_private-spec/inventory.json',JSON.stringify(out,null,1))
await b.close()
