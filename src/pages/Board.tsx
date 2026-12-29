import { useEffect, useMemo, useRef, useState } from 'react'
import { PatchSVG } from '../components/PatchArt'
import { money } from '../lib/format'
import { t, useLang } from '../lib/i18n'
import { getPicked, setPicked } from '../lib/picked'
import { useStore } from '../lib/store'

// بورد الباتشات: لوحة كبيرة تتسحب، ستيكرات مبعثرة، الضغط على باتش يبيّن سعره ويضيفه.
// نفس بنية الأصل: خلفية بلون الكفر، عنوان كبير، شريط تصنيف تحت، وشريط أسود فيه الإجمالي و"تم".

const CATS = [
  { id: 'all', name: 'الكل' },
  { id: 'palestine', name: 'فلسطين' },
  { id: 'arabic', name: 'عربي' },
  { id: 'coffee', name: 'قهوة' },
  { id: 'sport', name: 'رياضة' },
  { id: 'cars', name: 'سيارات' },
  { id: 'gym', name: 'جيم' },
  { id: 'life', name: 'حياة' },
]

// توزيع ثابت للستيكرات على اللوحة (بدون عشوائية كل مرة)
const SPOTS = [
  { x: 240, y: 200, s: 128, r: -9 },
  { x: 470, y: 150, s: 108, r: 6 },
  { x: 700, y: 250, s: 140, r: -4 },
  { x: 930, y: 170, s: 112, r: 10 },
  { x: 1160, y: 280, s: 132, r: -7 },
  { x: 330, y: 460, s: 116, r: 8 },
  { x: 570, y: 420, s: 148, r: -5 },
  { x: 830, y: 500, s: 118, r: 4 },
  { x: 1080, y: 470, s: 126, r: -11 },
  { x: 1290, y: 590, s: 104, r: 7 },
  { x: 250, y: 720, s: 122, r: 5 },
  { x: 500, y: 700, s: 132, r: -8 },
  { x: 760, y: 760, s: 108, r: 9 },
  { x: 1000, y: 720, s: 144, r: -3 },
  { x: 1240, y: 830, s: 118, r: 6 },
  { x: 400, y: 960, s: 126, r: -6 },
  { x: 660, y: 990, s: 112, r: 11 },
  { x: 900, y: 950, s: 134, r: -4 },
  { x: 1140, y: 1010, s: 120, r: 8 },
  { x: 300, y: 1180, s: 130, r: -10 },
  { x: 560, y: 1220, s: 114, r: 5 },
  { x: 820, y: 1190, s: 138, r: -6 },
  { x: 1080, y: 1240, s: 110, r: 9 },
  { x: 1300, y: 1160, s: 124, r: -5 },
  { x: 200, y: 980, s: 100, r: 12 },
  { x: 1300, y: 380, s: 96, r: -12 },
]

export function BoardPage() {
  const [lang] = useLang()
  const s = useStore()
  const [cat, setCat] = useState('all')
  const [catOpen, setCatOpen] = useState(false)
  const [picked, setPickedState] = useState<string[]>(getPicked)
  const [sel, setSel] = useState<string | null>(null)
  const [pan, setPan] = useState(() => ({ x: (window.innerWidth - 1600) / 2, y: (window.innerHeight - 1500) / 2 }))
  const [zoom, setZoom] = useState(1)
  const drag = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null)

  const colorId = useMemo(() => {
    try { return sessionStorage.getItem('ghilaf.color') || '' } catch { return '' }
  }, [])
  const color = s.colors.find((c) => c.id === colorId) || s.colors[0]
  const tint = color?.panel || '#EBCFD2'

  const shown = useMemo(
    () => s.patches.filter((p) => cat === 'all' || p.category === cat),
    [s.patches, cat],
  )

  const patchSum = picked.reduce((n, id) => n + (s.patches.find((p) => p.id === id)?.price || 0), 0)
  const total = (color?.price || 0) + patchSum

  useEffect(() => { setPicked(picked) }, [picked])

  const toggle = (id: string) => {
    setPickedState((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 3 ? p : [...p, id]))
  }

  const onDown = (e: React.PointerEvent) => {
    ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false }
  }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (Math.abs(dx) + Math.abs(dy) > 6) d.moved = true
    setPan({ x: d.px + dx, y: d.py + dy })
  }
  const onUp = () => { if (drag.current) drag.current = null }

  return (
    <section className="board" style={{ background: tint }}>
      <div className="board-top">
        <button className="board-circle" onClick={() => (location.hash = '#/search')} aria-label={t('بحث', lang)}>
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="11" cy="11" r="6" /><path d="M16 16l4 4" />
          </svg>
        </button>
        <button
          className="board-circle"
          onClick={() => setPickedState([])}
          aria-label={t('شيل الكل', lang)}
          title={t('شيل الكل', lang)}
        >
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13" />
          </svg>
        </button>
        <button className="board-circle x" onClick={() => (location.hash = '#/stage')} aria-label={t('سكّر', lang)}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div
        className="board-canvas"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onWheel={(e) => setZoom((z) => Math.min(1.5, Math.max(0.62, z - e.deltaY * 0.0012)))}
      >
        <div
          className="board-world"
          style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
        >
          {shown.map((p, i) => {
            const sp = SPOTS[i % SPOTS.length]
            const on = picked.includes(p.id)
            return (
              <button
                key={p.id}
                className={`board-sticker${on ? ' on' : ''}${sel === p.id ? ' sel' : ''}`}
                style={{ left: sp.x, top: sp.y, width: sp.s, height: sp.s, rotate: `${sp.r}deg` }}
                onClick={() => {
                  if (drag.current?.moved) return
                  setSel(p.id)
                }}
                aria-label={p.name}
              >
                <PatchSVG art={p.art} className="board-sticker-art" />
                {on && <span className="board-sticker-check">✓</span>}
              </button>
            )
          })}
        </div>
      </div>

      <header className="board-head">
        <h1>{t('الباتشات', lang)}</h1>
        <p>{t('اسحب اللوحة تتفرّج، واضغط على أي باتش يبيّن سعره.', lang)}</p>
      </header>

      {sel && (() => {
        const p = s.patches.find((x) => x.id === sel)
        if (!p) return null
        const on = picked.includes(p.id)
        return (
          <div className="board-card">
            <span className="board-card-art"><PatchSVG art={p.art} /></span>
            <div className="board-card-body">
              <strong>{p.name}</strong>
              <span className="board-card-price">{money(p.price)}</span>
            </div>
            <button className="btn" onClick={() => toggle(p.id)}>
              {on ? t('شيله', lang) : t('أضفه', lang)}
            </button>
            <button className="board-card-x" onClick={() => setSel(null)} aria-label={t('سكّر', lang)}>✕</button>
          </div>
        )
      })()}

      <div className="board-foot">
        <button className="board-filter" onClick={() => setCatOpen((v) => !v)}>
          <span className="board-filter-dot" />
          {CATS.find((c) => c.id === cat)?.name}
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        {catOpen && (
          <div className="board-cats">
            {CATS.map((c) => (
              <button
                key={c.id}
                className={c.id === cat ? 'on' : ''}
                onClick={() => { setCat(c.id); setCatOpen(false) }}
              >{c.name}</button>
            ))}
          </div>
        )}
        <div className="board-bar">
          <span className="board-bar-total">
            {t('الكفر فقط', lang)}, {money(total)}
          </span>
          <button className="board-done" onClick={() => (location.hash = '#/stage')}>
            {t('تم', lang)}
          </button>
        </div>
      </div>
    </section>
  )
}
