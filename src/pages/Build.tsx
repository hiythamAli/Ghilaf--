import { useRef, useState } from 'react'
import { casePhotos } from '../data/photos'
import { addLine, findColor, useStore } from '../lib/store'
import { money } from '../lib/format'

const STICKERS = Object.values(import.meta.glob('../assets/stickers/*.png', { eager: true, import: 'default' })) as string[]
const PATCH_PRICE = 15

type Item = { id: string; src: string; x: number; y: number; s: number; r: number }
type Drag = { id: string; mode: 'move' | 'rot'; dx: number; dy: number }

export function BuildPage() {
  const s = useStore()
  const [colorId, setColorId] = useState(s.colors[0]?.id || 'burgundy')
  const color = findColor(s, colorId) || s.colors[0]
  const [items, setItems] = useState<Item[]>([])
  const [sel, setSel] = useState<string | null>(null)
  const [tray, setTray] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag | null>(null)

  const total = (color?.price || 0) + items.length * PATCH_PRICE

  const add = (src: string) => {
    const id = 'p' + Math.random().toString(36).slice(2, 7)
    setItems((v) => [...v, { id, src, x: 50, y: 42, s: 1, r: 0 }])
    setSel(id)
    setTray(false)
  }

  const down = (e: React.PointerEvent, id: string, mode: 'move' | 'rot') => {
    e.stopPropagation()
    const box = stage.current?.getBoundingClientRect()
    const it = items.find((i) => i.id === id)
    if (!box || !it) return
    drag.current = { id, mode, dx: e.clientX - (box.left + (it.x / 100) * box.width), dy: e.clientY - (box.top + (it.y / 100) * box.height) }
    setSel(id)
    try { (e.target as Element).setPointerCapture(e.pointerId) } catch { /* ignore */ }
  }

  const move = (e: React.PointerEvent) => {
    const d = drag.current
    const box = stage.current?.getBoundingClientRect()
    if (!d || !box) return
    const it = items.find((i) => i.id === d.id)
    if (!it) return
    if (d.mode === 'move') {
      const x = ((e.clientX - d.dx - box.left) / box.width) * 100
      const y = ((e.clientY - d.dy - box.top) / box.height) * 100
      setItems((v) => v.map((i) => (i.id === d.id ? { ...i, x: Math.max(3, Math.min(97, x)), y: Math.max(3, Math.min(97, y)) } : i)))
    } else {
      const cx = box.left + (it.x / 100) * box.width
      const cy = box.top + (it.y / 100) * box.height
      const ang = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90
      setItems((v) => v.map((i) => (i.id === d.id ? { ...i, r: Math.round(ang) } : i)))
    }
  }

  const up = () => { drag.current = null }

  const addToBag = () => {
    if (!color) return
    addLine({
      kind: 'case',
      refId: color.id,
      name: `كفر ${color.name}${items.length ? ` + ${items.length} باتش` : ''}`,
      price: total,
      qty: 1,
      modelName: s.models.find((m) => m.id === s.modelId)?.name,
      colorHex: color.hex,
      patchNames: items.map(() => 'باتش'),
    })
    location.hash = '#/cart'
  }

  return (
    <main className="bld">
      <div className="bld-head">
        <h1>احكِ قصتك</h1>
        <p>اضغط باتش لينزل على الكفر، اسحبه لتحرّكه، دوّره من المقبض، وشيله بالـ×.</p>
      </div>

      <div className="bld-stage" ref={stage} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={() => setSel(null)}>
        {color && <img className="bld-case" src={casePhotos[color.id]} alt={`كفر ${color.name}`} draggable={false} />}
        {items.map((it) => (
          <div
            key={it.id}
            className={`bld-it${sel === it.id ? ' sel' : ''}`}
            style={{ left: `${it.x}%`, top: `${it.y}%`, width: `${19 * it.s}%`, transform: `translate(-50%, -50%) rotate(${it.r}deg)` }}
            onPointerDown={(e) => down(e, it.id, 'move')}
          >
            <img src={it.src} alt="" draggable={false} />
            {sel === it.id && (
              <>
                <button className="bld-x" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setItems((v) => v.filter((i) => i.id !== it.id)); setSel(null) }}>×</button>
                <span className="bld-rot" onPointerDown={(e) => down(e, it.id, 'rot')}>↻</span>
              </>
            )}
          </div>
        ))}
        {!items.length && <p className="bld-hint">لسا فاضي — اضغط «أضف باتشات»</p>}
      </div>

      <div className="bld-colors">
        {s.colors.map((c) => (
          <button key={c.id} className={`bld-dot${c.id === colorId ? ' on' : ''}`} style={{ background: c.hex }} onClick={() => setColorId(c.id)} aria-label={c.name} />
        ))}
      </div>

      <div className="bld-bar">
        <div className="bld-price">
          <b>{money(total)}</b>
          <span>{items.length} باتش</span>
        </div>
        <button className="bld-add" onClick={() => setTray(true)}>أضف باتشات</button>
        <button className="bld-cta" onClick={addToBag}>أضف للسلة</button>
      </div>

      {tray && (
        <div className="bld-tray">
          <div className="bld-tray-head">
            <b>اختار باتش</b>
            <button onClick={() => setTray(false)} aria-label="إغلاق">×</button>
          </div>
          <div className="bld-grid">
            {STICKERS.map((src) => (
              <button key={src} onClick={() => add(src)}><img src={src} alt="" /></button>
            ))}
          </div>
        </div>
      )}
    </main>
  )
}
