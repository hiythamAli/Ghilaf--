import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { casePhotos } from '../data/photos'
import { addLine, findColor, saveDesign, selectModel, storeNameOf, useStore } from '../lib/store'
import { money } from '../lib/format'
import { t, useLang } from '../lib/i18n'
import { NAMES, STICKERS, catName, priceOf } from '../data/stickers'
import { getPicked, setPicked } from '../lib/picked'
import { accentOf, tintOf } from '../lib/color'
import { useChunked } from '../lib/useChunked'
import { bagSound, frictionSound, popSound, swipeSound, tickSound } from '../lib/sound'

// سعر الباتش من نفس المصدر اللي بيستعمله البورد والسلة (مش رقم ثابت)
const priceOfSrc = (src: string) => { const k = STICKERS.indexOf(src); return k >= 0 ? priceOf(k) : 15 }
const priceOfId = (id: string) => { const m = /^p-(\d+)$/.exec(id); const k = m ? Number(m[1]) - 1 : -1; return k >= 0 && k < STICKERS.length ? priceOf(k) : 15 }

type Item = { id: string; src: string; x: number; y: number; r: number; sc: number; ci: number }
type Drag = { id: string; mode: 'move' | 'rot'; dx: number; dy: number }

export function BuildPage() {
  const s = useStore()
  const [lang] = useLang()
  const d0 = s.design
  const [caseList, setCaseList] = useState<string[]>(() => (d0?.caseList?.length ? d0.caseList : [s.colors[0]?.id || 'burgundy']))
  const [active, setActive] = useState(() => Math.min(Math.max(0, d0?.active || 0), Math.max(0, (d0?.caseList?.length || 1) - 1)))
  const colorId = caseList[active]
  const setColorId = (id: string) => setCaseList((v) => v.map((c, i) => (i === active ? id : c)))
  const [landFade] = useState(() => { try { return sessionStorage.getItem('ghilaf.pickcolor') ? (sessionStorage.getItem('ghilaf.fade') || '') : '' } catch { return '' } })
  const [landing, setLanding] = useState(() => { try { return !!sessionStorage.getItem('ghilaf.pickcolor') } catch { return false } })
  useEffect(() => { const t = window.setTimeout(() => { setLanding(false); try { sessionStorage.removeItem('ghilaf.pickcolor'); sessionStorage.removeItem('ghilaf.fade') } catch { /* ignore */ } }, 2200); return () => window.clearTimeout(t) }, [])
  const [bagged, setBagged] = useState(false)
  const [fly, setFly] = useState(false)
  const [which, setWhich] = useState(false)
  const [viewer, setViewer] = useState(false)
  const [vzoom, setVzoom] = useState(1)
  useEffect(() => { if (!viewer) return; setVzoom(1); const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setViewer(false) }; window.addEventListener('keydown', k); document.body.style.overflow = 'hidden'; return () => { window.removeEventListener('keydown', k); document.body.style.overflow = '' } }, [viewer])
  const [sheet, setSheet] = useState<number | null>(null)
  const prevSheet = useRef<number | null>(null)
  useEffect(() => { if (prevSheet.current === null && sheet !== null) popSound(true); else if (prevSheet.current !== null && sheet === null) popSound(false); else if (prevSheet.current !== null && sheet !== null && prevSheet.current !== sheet) tickSound(1); prevSheet.current = sheet }, [sheet])
  const color = findColor(s, colorId) || s.colors[0]
  const [items, setItems] = useState<Item[]>(() => (d0?.items || []).map((i) => ({ ...i, sc: i.sc ?? 1 })))
  const [sel, setSel] = useState<string | null>(null)
  const [tray, setTray] = useState(false)
  const [storeF, setStoreF] = useState('')
  const [trayQ, setTrayQ] = useState('')
  // السوق كله بصينية وحدة: افتراضي غلاف + ستيكرات كل التجار، كل واحد موسوم بمتجره
  const entries = [
    ...STICKERS.map((src, i) => ({ src, name: NAMES[i], price: priceOf(i), merchantId: undefined as string | undefined, cat: catName(i) })),
    ...s.patches
      .filter((x) => x.art.kind === 'img' && !STICKERS.includes((x.art as { src: string }).src))
      .map((x) => ({ src: (x.art as { src: string }).src, name: x.name, price: x.price, merchantId: x.merchantId, cat: x.category })),
  ]
  const shownEntries = entries.filter((e) =>
    (!storeF || (e.merchantId || 'ghilaf') === storeF) &&
    (!trayQ || e.name.includes(trayQ) || storeNameOf(s, e.merchantId).includes(trayQ)))
  const sheetEntry = sheet !== null ? entries[sheet] : undefined
  const strip = useChunked(entries.length, 40, sheet === null ? '' : 'open')
  const [trayCount, setTrayCount] = useState(60)
  const [pending, setPending] = useState<string[]>([])
  const BOARD_SPOTS = Array.from({ length: 48 }, (_, i) => {
    // توزيع عشوائي ثابت (مش شبكة): كل ستيكر بمكان وحجم وزاوية مختلفة
    const rnd = (n: number) => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x) }
    return {
      x: 10 + rnd(1) * 900,
      y: 10 + rnd(2) * 720,
      r: (rnd(3) * 36) - 18,
      s: 0.75 + rnd(4) * 0.6,
    }
  })
  const [pp, setPp] = useState({ x: -60, y: -50 })
  const [pz, setPz] = useState(1)
  const panDrag = useRef<{ x: number; y: number; px: number; py: number; vx: number; vy: number; t: number; lx: number; ly: number } | null>(null)
  const ptsRef = useRef(new Map<number, { x: number; y: number }>())
  const pinchRef = useRef<{ d: number; z: number } | null>(null)
  const inertia = useRef<number | null>(null)
  const panDown = (e: React.PointerEvent) => {
    if (inertia.current) { cancelAnimationFrame(inertia.current); inertia.current = null }
    ptsRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (ptsRef.current.size === 2) {
      const [a, b] = [...ptsRef.current.values()]
      pinchRef.current = { d: Math.hypot(a.x - b.x, a.y - b.y), z: pz }
      panDrag.current = null
      return
    }
    panDrag.current = { x: e.clientX, y: e.clientY, px: pp.x, py: pp.y, vx: 0, vy: 0, t: performance.now(), lx: e.clientX, ly: e.clientY }
  }
  const panMove = (e: React.PointerEvent) => {
    if (ptsRef.current.has(e.pointerId)) ptsRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pinchRef.current && ptsRef.current.size >= 2) {
      const [a, b] = [...ptsRef.current.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      setPz(Math.min(1.8, Math.max(0.4, (pinchRef.current.z * d) / (pinchRef.current.d || d))))
      return
    }
    const d = panDrag.current
    if (!d) return
    const now = performance.now(), dt = Math.max(8, now - d.t)
    const nx = d.px + (e.clientX - d.x), ny = d.py + (e.clientY - d.y)
    const cap = (v: number) => Math.max(-36, Math.min(36, v))
    d.vx = cap(((e.clientX - d.lx) / dt) * 16)
    d.vy = cap(((e.clientY - d.ly) / dt) * 16)
    d.lx = e.clientX; d.ly = e.clientY; d.t = now
    setPp({ x: nx, y: ny })
  }
  const panUp = (e: React.PointerEvent) => {
    ptsRef.current.delete(e.pointerId)
    if (ptsRef.current.size < 2) pinchRef.current = null
    const d = panDrag.current
    panDrag.current = null
    if (!d) return
    let vx = d.vx, vy = d.vy
    const step = () => {
      vx *= 0.92; vy *= 0.92
      if (Math.abs(vx) < 0.3 && Math.abs(vy) < 0.3) { inertia.current = null; return }
      setPp((v) => ({ x: v.x + vx, y: v.y + vy }))
      inertia.current = requestAnimationFrame(step)
    }
    if (Math.abs(vx) + Math.abs(vy) > 1) inertia.current = requestAnimationFrame(step)
  }
  const [mag, setMag] = useState(false)
  const [acc, setAcc] = useState<null | 'd' | 'r'>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [order, setOrder] = useState<string[]>(() => {
    const pk = getPicked()
    // البورد بيحدّث التصميم مع كل اختيار، فالتصميم هو الأحدث
    if (d0?.order?.length) return d0.order
    return pk
  })
  const putOrder = (next: string[]) => { setOrder(next); setPicked(next) }
  // التصميم كامل بينحفظ: الكفرات، الباتشات ومكانها وحجمها، والاختيار
  useEffect(() => { saveDesign({ caseList, active, items, order }) }, [caseList, active, items, order])
  const [ghost, setGhost] = useState<{ src: string; x: number; y: number; sx: number; sy: number } | null>(null)
  const srcOfId = (id: string) => {
    const p = s.patches.find((x) => x.id === id)
    if (p && p.art.kind === 'img') return (p.art as { kind: 'img'; src: string }).src
    const m = /^p-(\d+)$/.exec(id)
    if (m) { const i = Number(m[1]) - 1; if (i >= 0 && i < STICKERS.length) return STICKERS[i] }
    return ''
  }
  const pickedSrcs = order
    .map((id) => ({ id, src: srcOfId(id) }))
    .filter((p) => !!p.src)
  const available = pickedSrcs
  const pickedCount = pickedSrcs.reduce<Record<string, number>>((m, p) => { m[p.src] = (m[p.src] || 0) + 1; return m }, {})
  // كل باتش مختار إله سطر ثابت تحت الكفر — بيضل موجود بعد ما ينلزق (✓)، والـ× بيشيله من الاتنين
  const stacks = Object.keys(pickedCount).map((src) => ({
    src,
    total: pickedCount[src],
    left: Math.max(0, pickedCount[src] - items.filter((i) => i.src === src).length),
  }))

  useEffect(() => { document.body.classList.add('no-tab'); return () => document.body.classList.remove('no-tab') }, [])
  useEffect(() => {
    const h = () => setWhich(true)
    window.addEventListener('gh-which', h)
    return () => window.removeEventListener('gh-which', h)
  }, [])
  const drag = useRef<(Drag & { sx?: number; sy?: number }) | null>(null)
  const itemPts = useRef(new Map<number, { x: number; y: number }>())
  const itemPinch = useRef<{ id: string; d: number; a: number; sc: number; r: number } | null>(null)
  const lastTick = useRef(0)
  // كاروسيل الكفرات: سحب يتبع الإصبع، زخم، وسناب — والستيكرات طبقة تصميم واحدة
  // تنعرض بنفس مكانها على أي لون كفر تنتقل له
  const swipe = useRef<{ x: number; y: number; lx: number; lt: number; v: number; lock: boolean } | null>(null)
  const [slideX, setSlideX] = useState(0)
  const [sliding, setSliding] = useState(false)
  const swipedRef = useRef(false)
  const settleTimer = useRef<number | null>(null)
  const colorIdx = Math.max(0, s.colors.findIndex((c) => c.id === colorId))
  const prevColor = s.colors[(colorIdx - 1 + s.colors.length) % s.colors.length]
  const nextColor = s.colors[(colorIdx + 1) % s.colors.length]
  const carouselDown = (e: React.PointerEvent) => {
    const el = e.target as HTMLElement
    if (el.closest('.bld2-it') || el.closest('button')) return
    if (settleTimer.current) { window.clearTimeout(settleTimer.current); settleTimer.current = null }
    swipe.current = { x: e.clientX, y: e.clientY, lx: e.clientX, lt: performance.now(), v: 0, lock: false }
    swipedRef.current = false
    setSliding(true)
  }
  const carouselMove = (e: React.PointerEvent) => {
    const st = swipe.current
    if (!st) return
    const dx = e.clientX - st.x, dy = e.clientY - st.y
    if (!st.lock) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
      if (Math.abs(dy) > Math.abs(dx)) { swipe.current = null; setSliding(false); return }
      st.lock = true
      swipedRef.current = true
    }
    const now = performance.now(), dt = Math.max(8, now - st.lt)
    st.v = ((e.clientX - st.lx) / dt) * 16
    st.lx = e.clientX; st.lt = now
    setSlideX(dx)
  }
  const carouselUp = () => {
    const st = swipe.current
    swipe.current = null
    setSliding(false)
    if (!st || !st.lock) { setSlideX(0); return }
    const w = (stage.current?.getBoundingClientRect().width || 220) + 18
    const go = Math.abs(slideX) > w * 0.22 || Math.abs(st.v) > 6
    if (!go) { setSlideX(0); return }
    const dir = (Math.abs(st.v) > 6 ? st.v : slideX) < 0 ? 1 : -1
    setSlideX(-dir * w)
    settleTimer.current = window.setTimeout(() => {
      const next = s.colors[(colorIdx + dir + s.colors.length) % s.colors.length]
      if (next) { swipeSound(); setColorId(next.id) }
      setSliding(true)
      setSlideX(0)
      requestAnimationFrame(() => setSliding(false))
    }, 340)
  }

  const caseTotal = caseList.reduce((n, id) => n + (findColor(s, id)?.price || 0), 0)
  const placedCount = items.length
  const patchTotal = items.reduce((n, it) => n + priceOfSrc(it.src), 0)
  const orderTotal = order.reduce((n, id) => n + priceOfId(id), 0)
  const total = caseTotal + patchTotal
  const cases = caseList.length

  const idOfSrc = (src: string) => s.patches.find((p) => p.art.kind === 'img' && p.art.src === src)?.id
  // أماكن جاهزة حتى ينزل الباتش على الكفر فوراً لما ينضاف بالضغط (متل الفيديو)
  const SPOTS: [number, number][] = [[50, 30], [31, 48], [69, 46], [43, 68], [62, 22], [50, 55], [36, 78], [74, 66], [24, 66], [58, 82]]
  const placeAt = (src: string, n: number) => {
    const [x, y] = SPOTS[n % SPOTS.length]
    const id = 'p' + Math.random().toString(36).slice(2, 7)
    setItems((v) => [...v, { id, src, x, y, r: ((n % 3) - 1) * 8, sc: 1, ci: 0 }])
  }
  const add = (src: string) => {
    frictionSound()
    const pid = idOfSrc(src)
    if (pid) putOrder([...order, pid])
  }
  const dropOne = (src: string) => {
    const pid = idOfSrc(src)
    const k = pid ? order.lastIndexOf(pid) : -1
    if (k >= 0) putOrder(order.filter((_, j) => j !== k))
    setItems((v) => { const idx = [...v].reverse().findIndex((i) => i.src === src); if (idx < 0) return v; const real = v.length - 1 - idx; return v.filter((_, j) => j !== real) })
  }

  const down = (e: React.PointerEvent, id: string, mode: 'move' | 'rot') => {
    e.stopPropagation()
    const box = stage.current?.getBoundingClientRect()
    const it = items.find((i) => i.id === id)
    if (!box || !it) return
    setSel(id)
    itemPts.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (itemPts.current.size === 2) {
      const [a, b] = [...itemPts.current.values()]
      itemPinch.current = { id, d: Math.hypot(a.x - b.x, a.y - b.y), a: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI, sc: it.sc || 1, r: it.r }
      drag.current = null
      return
    }
    drag.current = { id, mode, dx: e.clientX - (box.left + (it.x / 100) * box.width), dy: e.clientY - (box.top + (it.y / 100) * box.height), sx: it.x, sy: it.y }
    try { (e.target as Element).setPointerCapture(e.pointerId) } catch { /* ignore */ }
  }

  const move = (e: React.PointerEvent) => {
    if (itemPts.current.has(e.pointerId)) itemPts.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const g = itemPinch.current
    if (g && itemPts.current.size >= 2) {
      const [a, b] = [...itemPts.current.values()]
      const dist = Math.hypot(a.x - b.x, a.y - b.y)
      const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
      setItems((v) => v.map((i) => {
        if (i.id !== g.id) return i
        const sc = Math.max(0.45, Math.min(1.6, g.sc * (dist / (g.d || dist))))
        const c = clampTo(i.x, i.y, sc)
        return { ...i, sc, x: c.x, y: c.y, r: Math.round(g.r + (ang - g.a)) }
      }))
      return
    }
    const d = drag.current
    const box = stage.current?.getBoundingClientRect()
    if (!d || !box) return
    const it = items.find((i) => i.id === d.id)
    if (!it) return
    const now = Date.now()
    if (now - lastTick.current > 90) { lastTick.current = now; tickSound(d.mode === 'rot' ? 1 : 0) }
    if (d.mode === 'move') {
      const cb = caseBox()
      if (cb && e.clientX < cb.camR && e.clientY < cb.camB) return
      const x = ((e.clientX - d.dx - box.left) / box.width) * 100
      const y = ((e.clientY - d.dy - box.top) / box.height) * 100
      setItems((v) => v.map((i) => (i.id === d.id ? { ...i, ...clampTo(x, y, i.sc) } : i)))
    } else {
      const cx = box.left + (it.x / 100) * box.width
      const cy = box.top + (it.y / 100) * box.height
      const ang = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90
      setItems((v) => v.map((i) => (i.id === d.id ? { ...i, r: Math.round(ang) } : i)))
    }
  }

  const up = (e?: React.PointerEvent) => {
    if (e) itemPts.current.delete(e.pointerId)
    if (itemPts.current.size < 2) {
      itemPinch.current = null
      setItems((v) => resolveOverlap(v) || v)
    }
    const d = drag.current
    drag.current = null
    if (!d || !e) return
    const box = caseBox()
    if (!box) return
    // تسامح بسيط عند الحواف: الباتش الملزوق عالحد ما بينشال لما ترفع إيدك قريب منه
    const tw = (box.right - box.left) * 0.06, th = (box.bottom - box.top) * 0.06
    const inside = e.clientX >= box.left - tw && e.clientX <= box.right + tw && e.clientY >= box.top - th && e.clientY <= box.bottom + th && !(e.clientX < box.camR && e.clientY < box.camB)
    if (!inside) { setItems((v) => v.filter((i) => i.id !== d.id)); tickSound(0); return }
    // ما في باتشين فوق بعض — ندفش برفق
    setItems((v) => {
      const r = resolveOverlap(v)
      if (r) return r
      // ما في مكان: منرجّع اللي سحبته لمكانه
      return v.map((i) => (i.id === d.id ? { ...i, x: d.sx ?? i.x, y: d.sy ?? i.y } : i))
    })
  }

  // حدود الكفر نفسه: الباتش ما بينزل إلا جوّا شكل الكفر
  // الباتش ما بيطلع عن حد الكفر: الهامش بيكبر مع الحجم واللف
  const clampTo = (x: number, y: number, sc: number) => {
    const hw = 13 * sc * 1.18
    const hh = 9.4 * sc * 1.18
    const nx = Math.max(hw, Math.min(100 - hw, x))
    let ny = Math.max(hh, Math.min(100 - hh, y))
    // فوق جنب الكاميرا: الباتش ما بيركب على الكاميرا
    if (nx - hw < 46 && ny - hh < 22) ny = 22 + hh
    return { x: nx, y: ny }
  }
  // ما في باتشين فوق بعض: ندفشهم بعيد عن بعض وبنفس الحدود
  const resolveOverlap = (list: Item[]) => {
    const cur = list.map((i) => ({ ...i }))
    const half = (it: Item) => ({ x: 13 * it.sc * 1.16, y: 9.4 * it.sc * 1.16 })
    for (let k = 0; k < 30; k++) {
      let hit = false
      for (let i = 0; i < cur.length; i++) {
        for (let j = i + 1; j < cur.length; j++) {
          const a = cur[i], b = cur[j]
          const ha = half(a), hb = half(b)
          const dx = b.x - a.x, dy = b.y - a.y
          const ox = ha.x + hb.x - Math.abs(dx)
          const oy = ha.y + hb.y - Math.abs(dy)
          if (ox > 0 && oy > 0) {
            hit = true
            if (ox < oy) {
              const push = (dx >= 0 ? 1 : -1) * (ox / 2 + 0.4)
              a.x -= push; b.x += push
            } else {
              const push = (dy >= 0 ? 1 : -1) * (oy / 2 + 0.4)
              a.y -= push; b.y += push
            }
            const ca = clampTo(a.x, a.y, a.sc), cb = clampTo(b.x, b.y, b.sc)
            a.x = ca.x; a.y = ca.y; b.x = cb.x; b.y = cb.y
          }
        }
      }
      if (!hit) return cur
    }
    return null
  }
  // بترجّع false إذا ما في مكان (وقتها منرجّع الباتش لمكانه أو منشيله)
  const settle = (list: Item[]) => {
    const r = resolveOverlap(list)
    if (!r) return false
    setItems(r)
    return true
  }

  const caseBox = () => {
    const el = document.querySelector('.bld2-slide.cur .bld2-case') as HTMLElement | null
    const r = el?.getBoundingClientRect()
    if (!r) return null
    const insetX = r.width * 0.1, insetY = r.height * 0.04
    return { left: r.left + insetX, right: r.right - insetX, top: r.top + insetY, bottom: r.bottom - insetY, camR: r.left + r.width * 0.46, camB: r.top + r.height * 0.22 }
  }
  const ghostDown = (e: React.PointerEvent, src: string) => {
    e.preventDefault()
    try { (e.target as Element).setPointerCapture(e.pointerId) } catch { /* ignore */ }
    setGhost({ src, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY })
  }
  const ghostMove = (e: React.PointerEvent) => {
    if (ghost) setGhost({ ...ghost, x: e.clientX, y: e.clientY })
  }
  const ghostUp = (e: React.PointerEvent) => {
    const g = ghost
    setGhost(null)
    if (!g) return
    const stock = pickedSrcs.filter((p) => p.src === g.src).length - items.filter((i) => i.src === g.src).length
    if (stock <= 0) return
    // ضغطة بدون سحب: الباتش بينزل على الكفر بمكان جاهز (متل المرجع)
    if (Math.hypot(e.clientX - g.sx, e.clientY - g.sy) < 8) {
      frictionSound()
      const spot = SPOTS[items.length % SPOTS.length]
      const id = 'p' + Math.random().toString(36).slice(2, 7)
      const c = clampTo(spot[0], spot[1], 1)
      const next = [...items, { id, src: g.src, x: c.x, y: c.y, r: ((items.length % 3) - 1) * 8, sc: 1, ci: 0 }]
      const r = resolveOverlap(next)
      if (!r) { tickSound(0); return }
      setItems(r); setSel(id); return
    }
    const box = caseBox()
    if (!box) return
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) return
    // منطقة الكاميرا: الباتش ما بينزل عليها
    if (e.clientX < box.camR && e.clientY < box.camB) return
    const x = ((e.clientX - box.left) / (box.right - box.left)) * 100
    const y = ((e.clientY - box.top) / (box.bottom - box.top)) * 100
    frictionSound()
    const id = 'p' + Math.random().toString(36).slice(2, 7)
    const c = clampTo(x, y, 1)
    const next = [...items, { id, src: g.src, x: c.x, y: c.y, r: 0, sc: 1, ci: 0 }]
    const r = resolveOverlap(next)
    if (!r) { tickSound(0); return } // ما في مكان، ما بنكدّس
    setItems(r)
    setSel(id)
  }

  // من مكان الباتش المرسوم عالشاشة لإحداثيات صورة الكفر نفسها (نسب من عرض/طول الصورة)
  const placeOnCase = (mine: Item[]) => {
    const st = stage.current?.getBoundingClientRect()
    const img = document.querySelector('.bld2-slide.cur .bld2-case') as HTMLImageElement | null
    if (!st || !img || !img.naturalWidth) {
      return mine.map((it) => ({ src: it.src, x: it.x, y: it.y, w: 26 * it.sc, r: it.r }))
    }
    const k = Math.min(st.width / img.naturalWidth, st.height / img.naturalHeight)
    const cw = img.naturalWidth * k, ch = img.naturalHeight * k
    const ox = st.left + (st.width - cw) / 2, oy = st.top + (st.height - ch) / 2
    return mine.map((it) => {
      const el = document.querySelector(`.bld2-it[data-id="${it.id}"]`) as HTMLElement | null
      const r = el?.getBoundingClientRect()
      if (!r) return { src: it.src, x: it.x, y: it.y, w: 26 * it.sc, r: it.r }
      const w = (r.width / cw) * 100
      const x = ((r.x + r.width / 2 - ox) / cw) * 100
      const y = ((r.y + r.height / 2 - oy) / ch) * 100
      return {
        src: it.src,
        x: Math.max(w / 2, Math.min(100 - w / 2, x)),
        y: Math.max(w / 2, Math.min(100 - w / 2, y)),
        w,
        r: it.r,
      }
    })
  }

  const addToBag = () => {
    if (!color) return
    bagSound()
    // الكفر بس بينزل عالسلة (لونه وموديله)، وكل باتش سطر لحاله — الكفر بالباتشات بس معاينة
    // الكفر اللي هو واقف عليه بس بينزل عالسلة
    ;[caseList[active] || colorId].forEach((cid, i) => {
      const c = findColor(s, cid) || color
      addLine({
        kind: 'case',
        refId: `${c.id}#${i}`,
        name: lang === 'ar' ? `كفر ${c.name}` : `${t(c.name, lang)} case`,
        price: c.price,
        qty: 1,
        modelId: s.modelId || fallbackModel?.id,
        modelName: modelName,
        colorHex: c.hex,
        patchNames: [],
        patchSrcs: [],
      })
    })
    // كل باتش (بأي كفر انحط) سطر مستقل، والكمية بتزيد إذا تكرر
    const counts = new Map<string, number>()
    items.forEach((it) => counts.set(it.src, (counts.get(it.src) || 0) + 1))
    counts.forEach((qty, src) => {
      const en = entries.find((e) => e.src === src)
      const nm = en ? t(en.name, lang) : t('باتش', lang)
      addLine({
        kind: 'patch',
        refId: src,
        name: nm,
        price: en?.price ?? priceOfSrc(src),
        qty,
        modelId: s.modelId || fallbackModel?.id,
        modelName: modelName,
        patchNames: [nm],
        patchSrcs: [src],
      })
    })
    setFly(true)
    window.setTimeout(() => setFly(false), 760)
    setBagged(true)
  }



  const basePrice = Math.min(...s.colors.map((c) => c.price))
  const tint = color ? tintOf(color.hex) : '#DCDDDF'
  const accent = color ? accentOf(color.hex) : '#14110F'
  useEffect(() => {
    const r = document.documentElement.style
    r.setProperty('--tint', tint)
    r.setProperty('--accent', accent)
    return () => { r.removeProperty('--tint'); r.removeProperty('--accent') }
  }, [tint, accent])
  const fallbackModel = s.models[1] || s.models[0]
  const modelName = s.models.find((m) => m.id === s.modelId)?.name || fallbackModel?.name || ''

  return (
    <main className={`bld2${landing ? ' landing' : ''}`} style={{ '--tint': tint, '--accent': accent } as React.CSSProperties} onPointerMove={ghostMove} onPointerUp={ghostUp} onPointerCancel={ghostUp}>
      {landing && landFade ? <div className="picker-fade on landing-out" style={{ '--fade': landFade } as React.CSSProperties} aria-hidden /> : null}
      <section className="bld2-tray">
        <div className="bld2-row">
          <div className="bld2-stagewrap">
            <div className="bld2-meta">
              <span>{cases > 1
                ? (lang === 'ar' ? `${cases} كفرات، ${placedCount} ${placedCount === 1 ? 'باتش' : 'باتشات'}` : `${cases} cases, ${placedCount} ${placedCount === 1 ? 'patch' : 'patches'}`)
                : placedCount === 0
                  ? t('كفر بس', lang)
                  : (lang === 'ar' ? `مع ${placedCount} ${placedCount === 1 ? 'باتش' : 'باتشات'}` : `With ${placedCount} ${placedCount === 1 ? 'patch' : 'patches'}`)}</span>
              <b>{money(total)}</b>
            </div>
            <button className="bld2-addcase" onClick={() => setWhich(true)}><span>+</span>{t('أضف كفر', lang)}</button>
            <div className="bld2-carousel" onPointerDown={carouselDown} onPointerMove={carouselMove} onPointerUp={carouselUp} onPointerCancel={carouselUp}>
              <div className="bld2-track" style={{ transform: `translateX(calc(-100% - 18px + ${slideX}px))`, transition: sliding ? 'none' : 'transform .38s cubic-bezier(.32,.72,0,1)' }}>
                {[prevColor, color, nextColor].map((c, si) => c && (
                  <div key={`${si}-${c.id}`} className={`bld2-slide${si === 1 ? ' cur' : ' side'}`}>
                    {si === 1 ? (
            <div className="bld2-stage" ref={stage} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={(e) => { if (swipedRef.current) return; const t = e.target as HTMLElement; if (t.closest('.bld2-it')) return; setSel(null) }}>
              {color && <img key={color.id} className="bld2-case" src={casePhotos[color.id]} alt={`كفر ${color.name}`} draggable={false} />}
              <div className="bld2-layer">
              {items.map((it) => (
                <div
                  key={it.id}
                  className={`bld2-it${sel === it.id ? ' sel' : ''}${drag.current?.id === it.id ? ' drag' : ''}`}
                  data-id={it.id}
                  style={{ left: `${it.x}%`, top: `${it.y}%`, transform: `translate(-50%, -50%) rotate(${it.r}deg) scale(${it.sc})` }}
                  onPointerDown={(e) => down(e, it.id, 'move')}
                  onPointerMove={move}
                  onPointerUp={up}
                  onPointerCancel={up}
                >
                  <img src={it.src} alt="" draggable={false} />
                  {sel === it.id && <span className="bld2-rot" onPointerDown={(e) => down(e, it.id, 'rot')} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>↻</span>}
                </div>
              ))}
              </div>
            </div>
                    ) : (
                      <div className="bld2-stage ghost" aria-hidden>
                        <img className="bld2-case" src={casePhotos[c.id]} alt="" draggable={false} />
                                  <div className="bld2-layer">
                          {items.map((it) => (
                            <div key={it.id} className="bld2-it" style={{ left: `${it.x}%`, top: `${it.y}%`, transform: `translate(-50%, -50%) rotate(${it.r}deg) scale(${it.sc})` }}>
                              <img src={it.src} alt="" draggable={false} />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            {fly && color && <img className="bld2-fly" src={casePhotos[color.id]} alt="" />}
          </div>
        </div>

        <div className="bld2-actions">
          <button type="button" className="bld2-round" aria-label="تكبير" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setViewer(true) }}><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M12.5 3.5H16.5V7.5M7.5 16.5H3.5V12.5M16.5 3.5l-5 5M3.5 16.5l5-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
          <button className="bld2-round" aria-label="السلة" onClick={addToBag}>
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 6.4h14l-1.1 11.2H4.1zM7 6.4V4.9a3 3 0 0 1 6 0v1.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /></svg>
          </button>
        </div>
      </section>

      <section className="bld2-body">
        <div className="bld2-head">
          <h1>{lang === 'ar' ? 'احكِ' : 'Stick your'}<br /><em className="serif-i">{lang === 'ar' ? 'قصتك' : 'story'}</em></h1>
          <div className="bld2-pills">
            <a className="bld2-pill" href="#/models"><span aria-hidden="true">←</span> {t('رجوع', lang)}</a>
            <span className="bld2-model">{t(modelName, lang)}</span>
          </div>
        </div>

          {stacks.length === 0 ? (
            <div className="bld2-addwrap">
              <button className="bld2-addbtn" onClick={() => { try { sessionStorage.setItem('ghilaf.color', colorId) } catch { /* ignore */ } location.hash = '#/board' }}>{t('أضف باتشات', lang)}</button>
            </div>
          ) : (
          <div className="bld2-stacks">
          {stacks.map((st) => (
            <span key={st.src} className={`bld2-stack${st.left === 0 ? ' done' : ''}`}>

              <img className="bld2-stack-top" src={st.src} alt="" draggable={false} onPointerDown={(e) => ghostDown(e, st.src)} />
              <b className="bld2-stack-count">{st.left === 0 ? '✓' : st.left}</b>
              <button className="bld2-stack-x" aria-label={t('شيل', lang)} onClick={() => {
                const pid = idOfSrc(st.src)
                if (pid) { putOrder(order.filter((o) => o !== pid)); setItems((v) => v.filter((i) => i.src !== st.src)) }
              }}>×</button>
            </span>
          ))}
          <button className="bld2-stack-add" onClick={() => { try { sessionStorage.setItem('ghilaf.color', colorId) } catch { /* ignore */ } location.hash = '#/board' }} aria-label={t('أضف باتشات', lang)}>+</button>
          </div>
          )}

        {cases > 1 && (
          <div className="bld2-chips">
            {caseList.map((cid, i) => (
              <span key={`${cid}-${i}`} className={`bld2-chip${i === active ? ' on' : ''}`} onClick={() => setActive(i)}>
                {lang === 'ar' ? `كفر ${i + 1}` : `Case ${i + 1}`}
                <button aria-label={t('شيل الكفر', lang)} onClick={(e) => {
                  e.stopPropagation()
                  if (caseList.length < 2) return
                  const nextList = caseList.filter((_, j) => j !== i)
                  // الستيكرات للتصميم مش للكفر: بتضل بنفس مكانها على الكفر الباقي
                  setCaseList(nextList)
                  setActive(Math.max(0, Math.min(nextList.length - 1, i === 0 ? 0 : i - 1)))
                }}>×</button>
              </span>
            ))}
          </div>
        )}

        <p className="bld2-hint">{t('اسحب الباتش على الكفر، أو اضغطه.', lang)}<br /><b>{t('بنأكد التوصيل معك على واتساب.', lang)}</b></p>

      </section>

      {which && (
        <div className="which" onClick={() => setWhich(false)}>
          <div className="which-card" onClick={(e) => e.stopPropagation()}>
            <div className="which-head">
              <h2>{t('أي آيفون؟', lang)}</h2>
              <button className="which-x" onClick={() => setWhich(false)} aria-label={t('إغلاق', lang)}>×</button>
            </div>
            <div className="which-grid">
              {s.models.slice(0, 4).map((m, n) => (
                <button key={m.id} className={`which-item${m.id === s.modelId ? ' on' : ''}`} onClick={() => { selectModel(m.id); const next = s.colors.find((c) => !caseList.includes(c.id))?.id; if (next) { swipeSound(); setCaseList((v) => [...v, next]); setActive(caseList.length) } setWhich(false) }}>
                  <b>{t(m.name, lang)}</b>
                  <span>{n === 0 ? money(basePrice) : `${t('من', lang)} ${money(basePrice)}`}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {viewer && color && createPortal(
        <div className="bld2-viewer" role="dialog" aria-modal="true" aria-label={t('معاينة الكفر', lang)} onClick={() => setViewer(false)}>
          <div className="bld2-viewer-stage" style={{ transform: `scale(${vzoom})` }} onClick={(e) => e.stopPropagation()} onDoubleClick={() => setVzoom((z) => (z > 1 ? 1 : 1.8))}>
            <img src={casePhotos[color.id]} alt="" />
            {items.map((it) => (
              <img
                key={it.id}
                className="bld2-viewer-patch"
                src={it.src}
                alt=""
                style={{
                  left: `${10 + it.x * 0.8}%`,
                  top: `${4 + it.y * 0.92}%`,
                  width: `${20 * it.sc}%`,
                  transform: `translate(-50%, -50%) rotate(${it.r}deg)`,
                }}
              />
            ))}
          </div>
          <div className="bld2-viewer-bar" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setVzoom((z) => Math.max(1, +(z - 0.4).toFixed(2)))} aria-label={t('تصغير', lang)}>−</button>
            <button type="button" onClick={() => setVzoom((z) => Math.min(2.6, +(z + 0.4).toFixed(2)))} aria-label={t('تكبير', lang)}>+</button>
            <button type="button" className="bld2-viewer-x" onClick={() => setViewer(false)} aria-label={t('إغلاق', lang)}>×</button>
          </div>
        </div>, document.body)}

      {ghost && (
        <img className="bld2-ghost" src={ghost.src} alt="" style={{ left: ghost.x, top: ghost.y }} />
      )}

      {bagged && (
        <div className="bld2-bagged">
          <span className="bld2-bagged-pill">{t('أضفنا للسلة', lang)}</span>
          <a className="bld2-bagged-view" href="#/cart">{t('عرض السلة', lang)}</a>
        </div>
      )}

      {sheet !== null && sheetEntry && (
        <div className="sh" onClick={() => setSheet(null)}>
          <div className="sh-hero">
            <div className="sh-blur" aria-hidden>
              {STICKERS.filter((_, i) => i % 3 === 0).slice(0, 15).map((src, i) => <img key={i} src={src} alt="" loading="lazy" decoding="async" />)}
            </div>
            <button className="sh-nav l" aria-label="السابق" onClick={(e) => { e.stopPropagation(); setSheet((sheet - 1 + entries.length) % entries.length) }}>‹</button>
            <img className="sh-big" src={sheetEntry.src} alt={sheetEntry.name} />
            <button className="sh-nav r" aria-label="التالي" onClick={(e) => { e.stopPropagation(); setSheet((sheet + 1) % entries.length) }}>›</button>
            <div className="sh-dots"><i className="on" /><i /></div>
          </div>
          <div className="sh-card" onClick={(e) => e.stopPropagation()}>
            <span className="sh-grab" />
            <div className="sh-cat"><span className="sh-dot" />{storeNameOf(s, sheetEntry.merchantId)} · {t(sheetEntry.cat, lang)}<button className="sh-x" onClick={() => setSheet(null)} aria-label="إغلاق">×</button></div>
            <div className="sh-head"><h2>{t(sheetEntry.name, lang)}</h2><b>{money(sheetEntry.price)}</b></div>
            <p className="sh-sub">{lang === 'ar' ? `باتش مخملي مطرّز — ${sheetEntry.cat}` : `Embroidered felt patch — ${t(sheetEntry.cat, lang)}`}</p>
            <button className="sh-acc" onClick={() => setAcc(acc === 'd' ? null : 'd')}>التفاصيل<span>{acc === 'd' ? '−' : '+'}</span></button>
            {acc === 'd' && <p className="sh-body">{t('باتش مخملي مقصوص بدقة، الحد الأبيض بيخليه يبان على أي لون كفر. ظهره لاصق قوي بيلزق على القماش وبينشال بسهولة بدون ما يترك أثر، وفيك تعيد لزقه بمكان ثاني على نفس الكفر. المقاس ٦×٦ سم تقريباً، والسمك خفيف فما بيحس فيه بإيدك.', lang)}</p>}
            <button className="sh-acc" onClick={() => setAcc(acc === 'r' ? null : 'r')}>{t('التوصيل والإرجاع', lang)}<span>{acc === 'r' ? '−' : '+'}</span></button>
            {acc === 'r' && <p className="sh-body">{t('بنوصّل لكل مناطق غزة، وبنتفق على التفاصيل معك على واتساب.', lang)}</p>}
            {(() => {
              const n = pickedSrcs.filter((p) => p.src === sheetEntry.src).length
              return n === 0 ? (
                <button className="sh-add bld2-addp" onClick={() => add(sheetEntry.src)}><span>أضف الباتش</span><b>{money(sheetEntry.price)}</b></button>
              ) : (
                <div className="sh-step">
                  <button aria-label="أنقص" onClick={() => dropOne(sheetEntry.src)}>−</button>
                  <span>{n}</span>
                  <button aria-label="زيد" onClick={() => add(sheetEntry.src)}>+</button>
                </div>
              )
            })()}
            {order.length > 0 && (
              <button className="sh-done" onClick={() => { setSheet(null); setTray(false); setAcc(null) }}>
                <span>{lang === 'ar' ? `أضف ${order.length} ${order.length === 1 ? 'باتش' : 'باتشات'}` : `Add ${order.length} ${order.length === 1 ? 'patch' : 'patches'}`}</span>
                <b>{money(orderTotal)}</b>
              </button>
            )}
            <p className="sh-order">{lang === 'ar' ? `طلبك: ${order.length} باتش · ${money(orderTotal)}` : `Your order: ${order.length} ${order.length === 1 ? 'patch' : 'patches'}, ${money(orderTotal)}`}</p>
            <div className="sh-stripwrap">
              <button className="sh-stripnav l" aria-label="السابق" onClick={() => { const el = document.querySelector('.sh-strip'); el?.scrollBy({ left: -180, behavior: 'smooth' }) }}>‹</button>
              <div className="sh-strip">
                {entries.slice(0, strip.count).map((en, i) => (
                  <button key={en.src + i} className={i === sheet ? 'on' : ''} onClick={() => setSheet(i)}><img src={en.src} alt="" loading="lazy" decoding="async" /></button>
                ))}
                {strip.hasMore && <span ref={strip.sentinel} aria-hidden="true" style={{ flex: '0 0 1px' }} />}
              </div>
              <button className="sh-stripnav r" aria-label="التالي" onClick={() => { const el = document.querySelector('.sh-strip'); el?.scrollBy({ left: 180, behavior: 'smooth' }) }}>›</button>
            </div>
          </div>
        </div>
      )}

      {tray && (
        <div className="bld2-trayover">
          <div className="bld2-trayhead">
            <b>اختار باتش</b>
            <a className="bld2-trayall" href="#/board">الطاولة ›</a>
            <button onClick={() => setTray(false)} aria-label="إغلاق">×</button>
          </div>
          <div className="bld2-trayfilter">
            <input value={trayQ} onChange={(e) => { setTrayQ(e.target.value); setTrayCount(60) }} placeholder="دوّر على ستيكر أو متجر" aria-label="بحث الستيكرات" />
            {s.merchants.length > 0 && (
              <div className="bld2-traychips">
                <button className={!storeF ? 'on' : ''} onClick={() => { setStoreF(''); setTrayCount(60) }}>كل المتاجر</button>
                <button className={storeF === 'ghilaf' ? 'on' : ''} onClick={() => { setStoreF('ghilaf'); setTrayCount(60) }}>غلاف</button>
                {s.merchants.map((m) => <button key={m.id} className={storeF === m.id ? 'on' : ''} onClick={() => { setStoreF(m.id); setTrayCount(60) }}>{m.storeName}</button>)}
              </div>
            )}
          </div>
          <div
            className="bld2-pan"
            onPointerDown={panDown}
            onPointerMove={(e) => { panMove(e); setTrayCount((c) => (c >= shownEntries.length ? c : c + 60)) }}
            onPointerUp={panUp}
            onPointerCancel={panUp}
            onWheel={(e) => { setPz((z) => Math.min(1.8, Math.max(0.4, z - e.deltaY * 0.0012))); setTrayCount((c) => Math.min(shownEntries.length, c + 60)) }}
          >
            <div className="bld2-world" style={{ transform: `translate(${pp.x}px, ${pp.y}px) scale(${pz})` }}>
              {shownEntries.slice(0, trayCount).map((en, i) => {
                const src = en.src
                const sp = BOARD_SPOTS[i % BOARD_SPOTS.length]
                const on = pickedSrcs.some((p) => p.src === src)
                return (
                  <button
                    key={src}
                    className={`bld2-pin${on ? ' on' : ''}`}
                    style={{ left: sp.x, top: sp.y, transform: `rotate(${sp.r}deg) scale(${(sp as { s?: number }).s || 1})` }}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => setSheet(entries.indexOf(en))}
                  >
                    <img src={src} alt={en.name} loading="lazy" decoding="async" draggable={false} />
                    <span className="bld2-pin-store">{storeNameOf(s, en.merchantId)}</span>
                    {on && <span className="bld2-pin-check">✓</span>}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="bld2-traybar">
            <button className="bld2-trayadd" disabled={!order.length} onClick={() => { frictionSound(); setTray(false) }}>
              <span>{order.length ? (lang === 'ar' ? `${order.length} ${order.length === 1 ? 'باتش' : 'باتشات'} · ${money(orderTotal)}` : `${order.length} ${order.length === 1 ? 'patch' : 'patches'} · ${money(orderTotal)}`) : t('اختار باتش', lang)}</span>
              <b>{t('تم', lang)}</b>
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
