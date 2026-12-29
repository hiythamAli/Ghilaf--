import { useEffect, useState } from 'react'
import { useStore, findModel } from '../lib/store'
import { CasePhoto } from '../components/CasePhoto'
import { PatchSVG } from '../components/PatchArt'

const MOODS = [
  { bg: '#F5F5F7', ink: '#14110F', pill: '#0B57D0', pillInk: '#FFFFFF' },
  { bg: '#1B2A44', ink: '#F5F5F7', pill: '#FFFFFF', pillInk: '#14110F' },
  { bg: '#5E1F27', ink: '#F5F5F7', pill: '#FFFFFF', pillInk: '#14110F' },
  { bg: '#C9AA88', ink: '#14110F', pill: '#FFFFFF', pillInk: '#14110F' },
]

export function Home() {
  const s = useStore()
  const model = findModel(s, s.modelId)
  const [i, setI] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 80)
    return () => clearTimeout(t)
  }, [])
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setI((v) => (v + 1) % MOODS.length), 2400)
    return () => clearInterval(id)
  }, [])

  const m = MOODS[i]
  const vars = { '--bg': m.bg, '--ink': m.ink, '--pill': m.pill, '--pill-ink': m.pillInk } as React.CSSProperties

  return (
    <div className={`fd${ready ? ' in' : ''}`}>
      <a className="fd-card fd-card--cases" href="#/collections/f" style={vars}>
        <h1>كفرات آيفون</h1>
        <p className="fd-sub">تميّز أكثر</p>
        <span className="fd-pill">تسوّق الكفرات</span>
        <div className="fd-cases" key={i}>
          {s.colors.slice(0, 4).map((c, n) => (
            <span className="fd-case" style={{ animationDelay: `${n * 80}ms` }} key={c.id}>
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
          {s.patches.slice(0, 7).map((p, n) => (
            <span className="fd-patch" style={{ animationDelay: `${120 + n * 70}ms` }} key={p.id}>
              <PatchSVG art={p.art} />
            </span>
          ))}
        </div>
      </a>
    </div>
  )
}
