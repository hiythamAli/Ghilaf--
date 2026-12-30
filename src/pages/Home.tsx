import { useEffect, useState } from 'react'
import { useStore, findModel } from '../lib/store'
import { CasePhoto } from '../components/CasePhoto'
import { STICKERS } from '../data/stickers'


// مواضع الستيكرات باللوح الثاني (مقيسة من الأصل: يسار، أعلى نسبةً للوح، عرض)
const SPOTS: [number, number, number, number][] = [
  [-60, 18, 244, 0], [10, 74, 252, 4], [58, 4, 204, 12], [120, 46, 238, 7],
  [182, 112, 216, 15], [232, -10, 272, 2], [268, 86, 238, 21], [-88, 98, 230, 9],
  [90, 142, 216, 26], [170, -18, 192, 18], [292, 24, 202, 5], [0, -22, 198, 24],
  [42, 122, 234, 3], [-22, 172, 208, 11], [152, 182, 232, 8], [246, 152, 210, 28],
]

const MOODS = [
  { bg: '#9F2C19', ink: '#F5F5F7', pill: '#FFFFFF', pillInk: '#14110F' },
  { bg: '#32445F', ink: '#F5F5F7', pill: '#FFFFFF', pillInk: '#14110F' },
  { bg: '#ECDED7', ink: '#14110F', pill: '#FFFFFF', pillInk: '#14110F' },
  { bg: '#F5F5F7', ink: '#14110F', pill: '#0B57D0', pillInk: '#FFFFFF' },
]

export function Home() {
  const s = useStore()
  const model = findModel(s, s.modelId)
  const [i, setI] = useState(0)
  const [ready, setReady] = useState(false)
  const [rise, setRise] = useState(true)
  const [splash, setSplash] = useState(() => { try { return !sessionStorage.getItem('gh.splash') } catch { return true } })

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 80)
    return () => clearTimeout(t)
  }, [])
  useEffect(() => {
    if (!splash) return
    try { sessionStorage.setItem('gh.splash', '1') } catch { /* ignore */ }
    const t = setTimeout(() => setSplash(false), 950)
    return () => clearTimeout(t)
  }, [splash])
  useEffect(() => {
    const onScroll = () => {
      const h = window.innerHeight || 780
      const p = Math.max(0, Math.min(1, window.scrollY / (h * 0.9)))
      const idx = Math.min(MOODS.length - 1, Math.floor(p * MOODS.length))
      setI(idx)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setRise(false)
    let raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => setRise(true)) })
    return () => cancelAnimationFrame(raf)
  }, [i])

  const m = MOODS[i]
  const vars = { '--bg': m.bg, '--ink': m.ink, '--pill': m.pill, '--pill-ink': m.pillInk } as React.CSSProperties

  return (
    <div className={`fd${ready ? ' in' : ''}`}>
      {splash && (
        <div className="fd-splash" aria-hidden="true" onClick={() => setSplash(false)}>
          <span>غ</span>
        </div>
      )}
      <a className="fd-card fd-card--cases" href="#/models" style={vars} aria-label="كفرات آيفون">
        <div className="fd-cases-head">
          <h2>كفرات آيفون</h2>
          <p className="fd-sub">تميّز أكثر</p>
          <span className="fd-pill">تسوّق الكفرات</span>
        </div>
        <div className="fd-cases">
          {s.colors.slice(0, 4).map((c, n) => (
            <span className={`fd-case${rise ? ' on' : ''}`} style={{ transitionDelay: `${n * 90}ms` }} key={c.id}>
              <CasePhoto color={c} layout={model?.layout || 'applePro'} patches={[]} showLogo={false} />
            </span>
          ))}
        </div>
      </a>

      <a className="fd-card fd-card--patches" href="#/patches">
        <h2>باتشات غلاف</h2>
        <p className="fd-sub">احكِ قصتك</p>
        <span className="fd-pill">تسوّق الباتشات</span>
        <div className="fd-patches">
          {SPOTS.map((sp, n) => (
            <span className="fd-patch" style={{ right: 390 - sp[0] - Math.round(sp[2] * 0.55), top: Math.round(sp[1] * 0.95), width: Math.round(sp[2] * 0.55), animationDelay: `${120 + n * 60}ms` }} key={n}>
              <img src={STICKERS[(sp[3] || n) % STICKERS.length]} alt="" loading="lazy" />
            </span>
          ))}
        </div>
      </a>
    </div>
  )
}
