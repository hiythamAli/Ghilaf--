import puppeteer from 'puppeteer-core'
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']})
const d=await b.newPage(); await d.setViewport({width:1440,height:900})
await d.goto('https://anzrout.com/',{waitUntil:'networkidle2',timeout:60000}); await new Promise(r=>setTimeout(r,2000))
const out=await d.evaluate(()=>{
  const info=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return{tag:e.tagName,cls:(e.className||'').toString().slice(0,60),x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),fs:c.fontSize,fw:c.fontWeight,ls:c.letterSpacing,ff:c.fontFamily.split(',')[0],color:c.color,bg:c.backgroundColor,br:c.borderRadius,pad:c.padding,gap:c.gap,txt:(e.textContent||'').trim().slice(0,40)}}
  const res={}
  const h1=[...document.querySelectorAll('h1,h2,h3,div,span,a,button')].filter(e=>/^iPhone Cases$/.test((e.textContent||'').trim())).map(info)
  res.caseTitle=h1.slice(-3)
  const sub=[...document.querySelectorAll('*')].filter(e=>/^Stand Out More$/.test((e.textContent||'').trim())&&e.children.length===0).map(info)
  res.sub=sub.slice(-2)
  const btn=[...document.querySelectorAll('a,button')].filter(e=>/Shop Cases/i.test(e.textContent||'')).map(info)
  res.btn=btn.slice(-2)
  const lc=document.getElementById('lcols'); res.lcols=lc?[...lc.children].map(info):null
  const logo=document.getElementById('logo'); res.logo=logo?info(logo):null
  const links=document.getElementById('links'); res.links=links?info(links):null
  const nav=document.getElementById('nav'); res.nav=nav?info(nav):null
  const st=document.getElementById('stage'); res.stage=st?info(st):null
  const art=[...document.querySelectorAll('img')].map(info).slice(0,6); res.imgs=art
  return res
})
console.log(JSON.stringify(out,null,1))
await b.close()
