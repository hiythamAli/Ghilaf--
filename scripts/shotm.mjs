import puppeteer from 'puppeteer-core'
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']})
const d=await b.newPage(); await d.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const go=async(u,n)=>{await d.goto('http://localhost:8099/'+u,{waitUntil:'networkidle0'});await new Promise(r=>setTimeout(r,700));await d.screenshot({path:'/tmp/shots2/m-'+n+'.png'})}
await go('#/','home')
await go('#/models','models')
await d.goto('http://localhost:8099/#/',{waitUntil:'networkidle0'});await new Promise(r=>setTimeout(r,500))
await d.evaluate(()=>{const b=[...document.querySelectorAll('.navhome-links button')].find(x=>/القائمة/.test(x.textContent||''));b&&b.click()})
await new Promise(r=>setTimeout(r,700)); await d.screenshot({path:'/tmp/shots2/m-menu.png'})
await go('#/patches','patches')
console.log(JSON.stringify(await d.evaluate(()=>({iw:innerWidth}))))
await b.close()
