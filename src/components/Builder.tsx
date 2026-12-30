import { useRef, useState } from 'react'
import { caseColors } from '../data/catalog'
import { money } from '../lib/format'
import { addLine, findModel, useStore } from '../lib/store'
import { type Placed } from './CaseArt'
import { CasePhoto, BODY } from './CasePhoto'
import { ModelPicker } from './ModelPicker'
import { PatchSheet } from './PatchSheet'

const SLOTS = [
  { x: 160, y: 268 },
  { x: 104, y: 360 },
  { x: 216, y: 360 },
  { x: 160, y: 452 },
  { x: 108, y: 520 },
]

export function Builder() {
  const s = useStore()
  const [ci, setCi] = useState(0)
  const [placed, setPlaced] = useState<Placed[]>([])
  const [sheet, setSheet] = useState(false)
  const [picker, setPicker] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const [added, setAdded] = useState(false)

  const color = s.colors[ci] || caseColors[0]
  const model = findModel(s, s.modelId)
  const pickedIds = placed.map((p) => p.patchId)
  const patchTotal = placed.reduce((n, p) => n + (s.patches.find((x) => x.id === p.patchId)?.price || 0), 0)
  const total = color.price + patchTotal

  const wrapRef = useRef<HTMLDivElement | null>(null)
  const drag = useRef<{ id: string; moved: boolean; startX: number; startY: number } | null>(null)
  const tiltRef = useRef<{ x: number; y: number } | null>(null)

  const toLocal = (clientX: number, clientY: number) => {
    const el = wrapRef.current
    if (!el) return { x: 0, y: 0 }
    const r = el.getBoundingClientRect()
    const fx = (clientX - r.left) / r.width
    const fy = (clientY - r.top) / r.height
    return {
      x: Math.max(0, Math.min(320, ((fx - BODY.x) / BODY.w) * 320)),
      y: Math.max(0, Math.min(640, ((fy - BODY.y) / BODY.h) * 640)),
    }
  }

  const togglePatch = (id: string) => {
    if (pickedIds.includes(id)) {
      setPlaced(placed.filter((p) => p.patchId !== id))
      return
    }
    if (placed.length >= 5) return
    const slot = SLOTS[placed.length % SLOTS.length]
    setPlaced([...placed, { id: `pl-${id}-${Date.now()}`, patchId: id, x: slot.x, y: slot.y, rot: Math.random() * 16 - 8 }])
  }

  const onPointerMove = (e: React.PointerEvent) => {
    if (drag.current) {
      const d = drag.current
      if (Math.abs(e.clientX - d.startX) + Math.abs(e.clientY - d.startY) > 3) d.moved = true
      if (d.moved) {
        const { x, y } = toLocal(e.clientX, e.clientY)
        setPlaced((prev) => prev.map((p) => (p.id === d.id ? { ...p, x: Math.max(34, Math.min(286, x)), y: Math.max(34, Math.min(606, y)) } : p)))
      }
      return
    }
    if (tiltRef.current) {
      const t = tiltRef.current
      const dx = e.clientX - t.x
      const dy = e.clientY - t.y
      setTilt({ x: Math.max(-9, Math.min(9, -dy / 16)), y: Math.max(-15, Math.min(15, dx / 11)) })
    }
  }

  const onPointerUp = () => {
    if (drag.current && !drag.current.moved) {
      const id = placed.find((p) => p.id === drag.current?.id)?.patchId || null
      setActive((cur) => (cur === id ? null : id))
    }
    drag.current = null
    tiltRef.current = null
    setTilt({ x: 0, y: 0 })
  }

  const addToBag = () => {
    addLine({
      kind: 'case',
      refId: color.id,
      name: `كفر ${color.name}${model ? ` — ${model.name}` : ''}`,
      price: total,
      qty: 1,
      modelId: model?.id,
      modelName: model?.name,
      colorHex: color.hex,
      patchIds: pickedIds,
      patchNames: placed.map((p) => s.patches.find((x) => x.id === p.patchId)?.name || '').filter(Boolean),
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 2200)
  }

  const activePatch = active ? s.patches.find((p) => p.id === active) : null

  return (
    <section className="hero">
      <div className="hero-visual">
        <div className="hero-panel" style={{ background: color.panel }}>
          <span className="hero-letter" style={{ color: color.panelHi }}>{color.letter}</span>
          <div className="hero-panel-foot" style={{ color: color.on }}>
            <span className="hero-color-name">{color.name}</span>
            <span className="hero-color-price">{money(color.price)}</span>
          </div>
        </div>

        <div
          className="hero-case"
          style={{ transform: `perspective(1200px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
          onPointerDown={(e) => { if ((e.target as HTMLElement).closest('.hero-hit circle')) return; tiltRef.current = { x: e.clientX, y: e.clientY }; setActive(null) }}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
        >
          <div className="hero-case-inner" ref={wrapRef}>
            <CasePhoto color={color} layout={model?.layout || 'applePro'} placed={placed} patches={s.patches} />
            <svg className="hero-hit" viewBox="0 0 320 640" onPointerMove={onPointerMove} onPointerUp={onPointerUp}>
              {placed.map((p) => {
                const patch = s.patches.find((x) => x.id === p.patchId)
                if (!patch) return null
                const r = patch.size === 'l' ? 40 : patch.size === 'm' ? 32 : 24
                return (
                  <g
                    key={p.id}
                    transform={`translate(${p.x} ${p.y})`}
                    style={{ cursor: 'grab' }}
                    onPointerDown={(e) => {
                      e.stopPropagation()
                      ;(e.currentTarget as Element).setPointerCapture?.(e.pointerId)
                      drag.current = { id: p.id, moved: false, startX: e.clientX, startY: e.clientY }
                    }}
                  >
                    <circle r={r} fill="transparent" />
                  </g>
                )
              })}
            </svg>
          </div>
          {activePatch && (
            <div className="patch-pop">
              <strong>{activePatch.name}</strong>
              <span>{money(activePatch.price)}</span>
              <button className="btn tiny" onClick={() => { togglePatch(activePatch.id); setActive(null) }}>شيله</button>
            </div>
          )}
        </div>

        <div className="hero-controls">
          <button className="round" aria-label="اللون السابق" onClick={() => setCi((ci - 1 + s.colors.length) % s.colors.length)}>
            <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><path d="M13 7H1M6 2 1 7l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <div className="swatches">
            {s.colors.map((c, i) => (
              <button
                key={c.id}
                className={`swatch ${i === ci ? 'on' : ''}`}
                style={{ background: c.hex }}
                aria-label={c.name}
                aria-pressed={i === ci}
                onClick={() => setCi(i)}
              />
            ))}
          </div>
          <button className="round" aria-label="اللون التالي" onClick={() => setCi((ci + 1) % s.colors.length)}>
            <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><path d="M1 7h12M8 2l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      </div>

      <div className="hero-copy">
        <h1 className="hero-title">
          مغرم <span className="hero-word" style={{ color: color.on }}>{color.name}</span>
        </h1>
        <p className="hero-sub">
          كفر مخملي، فتحات كاميرا مظبوطة على موبايلك، وباتشات بتخيّطها على ذوقك.
          اختار لونك، حط باتشاتك، وبنوصّله لبابك.
        </p>

        <button className="model-chip" onClick={() => setPicker(true)}>
          <svg viewBox="0 0 18 18" width="16" height="16" aria-hidden="true"><rect x="5" y="1.5" width="8" height="15" rx="2" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M7.5 4h3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg>
          {model ? `موبايلك: ${model.name}` : 'شو موبايلك؟ ابحث هنا'}
          <span className="model-chip-arrow">‹</span>
        </button>

        <div className="hero-actions">
          <button className="btn primary" onClick={addToBag}>
                        {added ? (
              'انضاف للسلة ✓'
            ) : (
              <>
                <span>أضف للسلة</span>
                <span className="btn-sep" aria-hidden="true">—</span>
                <bdi className="btn-price">{money(total)}</bdi>
              </>
            )}
          </button>
          <button className="btn ghost" onClick={() => setSheet(true)}>
            {placed.length ? `الباتشات (${placed.length})` : 'أضف باتشات'}
          </button>
        </div>

        <p className="hero-note">
          {patchTotal > 0
            ? `الكفر ${money(color.price)} + باتشات ${money(patchTotal)}`
            : 'الباتش من ١٠ ₪ — بيوصل مركّب على الكفر وجاهز.'}
        </p>

        <div className="hero-facts">
          <span>باتشات مخمّلة</span>
          <span>كفرات لكل الموديلات</span>
          <span>تبديل بلا حدود</span>
        </div>
      </div>

      <PatchSheet open={sheet} onClose={() => setSheet(false)} picked={pickedIds} onToggle={togglePatch} />
      <ModelPicker open={picker} onClose={() => setPicker(false)} />
    </section>
  )
}
