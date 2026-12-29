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
  { id: 'gym', name: 'جيم' },
  { id: 'life', name: 'حياة' },
]

// توزيع ثابت للستيكرات على اللوحة (بدون عشوائية كل مرة)
const SPOTS = [
  { x: 150, y: 520, s: 110, r: -11 },
  { x: 1420, y: 560, s: 104, r: 8 },
  { x: 240, y: 700, s: 124, r: 9 },
  { x: 470, y: 660, s: 132, r: -6 },
  { x: 700, y: 740, s: 116, r: 5 },
  { x: 930, y: 670, s: 140, r: -8 },
  { x: 1160, y: 730, s: 112, r: 7 },
  { x: 1360, y: 820, s: 120, r: -5 },
  { x: 300, y: 880, s: 128, r: 6 },
  { x: 540, y: 900, s: 110, r: -9 },
  { x: 780, y: 860, s: 134, r: 8 },
  { x: 1020, y: 920, s: 118, r: -6 },
  { x: 1260, y: 880, s: 126, r: 10 },
  { x: 160, y: 980, s: 100, r: -7 },
  { x: 400, y: 1060, s: 122, r: 7 },
  { x: 650, y: 1080, s: 136, r: -5 },
  { x: 900, y: 1040, s: 114, r: 9 },
  { x: 1140, y: 1100, s: 128, r: -8 },
  { x: 1340, y: 1020, s: 104, r: 6 },
  { x: 280, y: 1240, s: 118, r: -6 },
  { x: 520, y: 1260, s: 130, r: 8 },
  { x: 760, y: 1220, s: 112, r: -4 },
  { x: 1000, y: 1280, s: 124, r: 7 },
  { x: 1240, y: 1240, s: 116, r: -9 },
  { x: 1400, y: 1360, s: 108, r: 5 },
  { x: 220, y: 1400, s: 104, r: -3 },
]

export function BoardPage() {
  const [lang] = useLang()
  const s = useStore()
  const [cat, setCat] = useState('all')
  const [catOpen, setCatOpen] = useState(false)
  const [picked, setPickedState] = useState<string[]>(getPicked)
  const [sel, setSel] = useState<string | null>(null)
  const [pan, setPan] = useState(() => ({ x: (window.innerWidth - 1600) / 2, y: (window.innerHeight - 1500) / 2 }))
  const [zoom, setZoom] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 560 ? 0.62 : 1))
  const drag = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null)
  const pts = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<{ d: number; z: number } | null>(null)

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
    setPickedState((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  }

  const onDown = (e: React.PointerEvent) => {
    ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pts.current.size === 2) {
      const [a, b] = [...pts.current.values()]
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), z: zoom }
      drag.current = null
      return
    }
    drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false }
  }
  const onMove = (e: React.PointerEvent) => {
    if (pts.current.has(e.pointerId)) pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pinch.current && pts.current.size >= 2) {
      const [a, b] = [...pts.current.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      const z = Math.min(1.8, Math.max(0.45, (pinch.current.z * d) / (pinch.current.d || d)))
      setZoom(z)
      return
    }
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (Math.abs(dx) + Math.abs(dy) > 6) d.moved = true
    setPan({ x: d.px + dx, y: d.py + dy })
  }
  const onUp = (e: React.PointerEvent) => {
    pts.current.delete(e.pointerId)
    if (pts.current.size < 2) pinch.current = null
    if (drag.current) drag.current = null
  }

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
            const raw = SPOTS[i % SPOTS.length]
            const sp = { ...raw, x: 800 + (raw.x - 800) * 1.3, y: 800 + (raw.y - 800) * 1.3 }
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
          <button className="board-done" onClick={() => (location.hash = '#/build')}>
            {picked.length
              ? (lang === 'ar' ? `أضف ${picked.length} ${picked.length === 1 ? 'باتش' : 'باتشات'}` : `Add ${picked.length} ${picked.length === 1 ? 'patch' : 'patches'}`)
              : t('اختار باتش', lang)}
          </button>
        </div>
      </div>
    </section>
  )
}
