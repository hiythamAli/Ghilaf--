import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const [route, tag, sc, mob] = [process.argv[2], process.argv[3], Number(process.argv[4] || 0), process.argv[5] === 'm']
const p = await b.newPage()
await p.setViewport(mob ? { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { width: 1440, height: 900 })
await p.goto('https://hiythamali.github.io/Ghilaf--/?v=' + Date.now() + '#/' + route, { waitUntil: 'networkidle2', timeout: 45000 })
await new Promise(x => setTimeout(x, 1500))
if (sc) { await p.evaluate((y) => window.scrollTo(0, y), sc); await new Promise(x => setTimeout(x, 800)) }
await p.screenshot({ path: `/tmp/P-${tag}.png` })
console.log(tag, JSON.stringify(await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth }))))
await b.close()
