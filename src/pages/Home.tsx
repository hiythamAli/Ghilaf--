import { useEffect, useState } from 'react'
import { useStore, findModel } from '../lib/store'
import { CasePhoto } from '../components/CasePhoto'
import { STICKERS } from '../data/stickers'


// مواضع الستيكرات باللوح الثاني: كسر من المساحة المتبقية بعد حجم الستيكر
// (fx, fy بين 0 و1، مقياس الحجم، رقم الستيكر، نسبة الارتفاع/العرض)
// بهذا يبقى كل ستيكر داخل اللوح كاملًا بأي مقاس شاشة، مع تداخل الكولاج.
const SPOTS: [number, number, number, number, number][] = [
  [0, 0, 1.06, 0, 0.983], [0.34, 0.02, 0.94, 12, 0.8], [0.66, 0, 1, 2, 0.95], [1, 0.03, 0.96, 5, 1.208],
  [0.03, 0.32, 0.96, 9, 1.011], [0.31, 0.3, 1.08, 7, 1.029], [0.63, 0.34, 0.94, 15, 1.006], [0.99, 0.31, 1.02, 21, 1.034],
  [0.01, 0.63, 1, 4, 0.933], [0.35, 0.6, 0.92, 26, 0.956], [0.62, 0.65, 1.06, 3, 1.333], [1, 0.62, 0.94, 18, 0.944],
  [0, 1, 0.98, 11, 1], [0.33, 0.98, 1.04, 24, 0.761], [0.65, 1, 0.96, 8, 1.078], [1, 0.97, 1, 28, 0.972],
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
            <span className="fd-patch" style={{ '--fx': sp[0], '--fy': sp[1], '--fs': sp[2], '--ar': sp[4], animationDelay: `${120 + n * 60}ms` } as React.CSSProperties} key={n}>
              <img src={STICKERS[(sp[3] || n) % STICKERS.length]} alt="" loading="lazy" />
            </span>
          ))}
        </div>
      </a>
    </div>
  )
}
