import { useMemo, useState } from 'react'
import { brands, patchCategories, type CameraLayout, type IconName } from '../data/catalog'
import { money, timeAr } from '../lib/format'
import {
  addModel, addPatchProduct, importOrders, setAdminPin, setOrderStatus, setSettings,
  updateColor, updatePatch, useStore,
} from '../lib/store'
import { PatchSVG } from '../components/PatchArt'

const TABS = [
  ['orders', 'الطلبات'],
  ['models', 'الموبايلات'],
  ['colors', 'الكفرات'],
  ['patches', 'الباتشات'],
  ['settings', 'الإعدادات'],
] as const

export function AdminPage() {
  const s = useStore()
  const [pin, setPin] = useState('')
  const [ok, setOk] = useState(false)
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('orders')

  if (!ok) {
    return (
      <main className="page narrow">
        <header className="page-head">
          <p className="eyebrow">لوحة التاجر</p>
          <h1>أدخل الرمز</h1>
          <p className="lede">الرمز الافتراضي ١٢٣٤ — غيّره من الإعدادات.</p>
        </header>
        <form className="admin-gate" onSubmit={(e) => { e.preventDefault(); if (pin === s.adminPin) setOk(true); else setPin('') }}>
          <input value={pin} onChange={(e) => setPin(e.target.value)} inputMode="numeric" placeholder="••••" aria-label="رمز الدخول" />
          <button className="btn primary">دخول</button>
        </form>
        {pin !== '' && pin !== s.adminPin && <p className="err center">الرمز غلط</p>}
      </main>
    )
  }

  return (
    <main className="page">
      <header className="page-head">
        <p className="eyebrow">لوحة التاجر</p>
        <h1>إدارة المتجر</h1>
        <p className="lede">كل التعديلات بتنحفظ على هذا الجهاز. الطلبات بتنحفظ محلياً وبتنرسل للسيرفر إذا كان شغّال.</p>
      </header>

      <div className="chips">
        {TABS.map(([id, label]) => (
          <button key={id} className={`chip ${tab === id ? 'on' : ''}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {tab === 'orders' && <OrdersTab />}
      {tab === 'models' && <ModelsTab />}
      {tab === 'colors' && <ColorsTab />}
      {tab === 'patches' && <PatchesTab />}
      {tab === 'settings' && <SettingsTab />}
    </main>
  )
}

function OrdersTab() {
  const s = useStore()
  const [msg, setMsg] = useState('')
  const csv = () => {
    const rows = [['id', 'date', 'name', 'phone', 'zone', 'address', 'items', 'total', 'status']]
    s.orders.forEach((o) => rows.push([
      o.id, o.at, o.name, o.phone, o.zoneName, o.address,
      o.items.map((i) => `${i.name} x${i.qty}`).join(' | '), String(o.total), o.status,
    ]))
    const blob = new Blob(['\uFEFF' + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
  }
  return (
    <section>
      <div className="admin-bar">
        <span className="muted small">{s.orders.length} طلب</span>
        <div className="row-gap">
          <button className="btn tiny ghost" onClick={csv}>تصدير CSV</button>
          <button
            className="btn tiny ghost"
            onClick={async () => {
              try {
                const r = await fetch('api/orders')
                if (!r.ok) throw new Error()
                importOrders(await r.json())
                setMsg('تم جلب الطلبات من السيرفر')
              } catch { setMsg('ما في سيرفر شغّال — الطلبات محفوظة محلياً') }
            }}
          >جلب من السيرفر</button>
        </div>
      </div>
      {msg && <p className="note-box">{msg}</p>}
      {!s.orders.length && <div className="empty"><p>ما في طلبات بعد.</p></div>}
      <div className="orders">
        {s.orders.map((o) => (
          <article key={o.id} className="order-row">
            <div className="order-row-head">
              <strong>{o.id}</strong>
              <span className={`status ${o.status}`}>{o.status === 'new' ? 'جديد' : o.status === 'confirmed' ? 'مؤكد' : 'تم'}</span>
              {o.unsent && <span className="status warn">ما انبعت</span>}
              <span className="muted small">{timeAr(o.at)}</span>
            </div>
            <p>{o.name} · <span dir="ltr">{o.phone}</span> · {o.zoneName}</p>
            <p className="muted small">{o.address}</p>
            <ul className="order-items">
              {o.items.map((i, n) => <li key={n}>{i.name} × {i.qty} — {money(i.price * i.qty)}</li>)}
            </ul>
            <div className="admin-bar">
              <strong>{money(o.total)}</strong>
              <div className="row-gap">
                {o.status !== 'confirmed' && <button className="btn tiny" onClick={() => setOrderStatus(o.id, 'confirmed')}>تأكيد</button>}
                {o.status !== 'done' && <button className="btn tiny ghost" onClick={() => setOrderStatus(o.id, 'done')}>تم التسليم</button>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function ModelsTab() {
  const s = useStore()
  const [q, setQ] = useState('')
  const [brand, setBrand] = useState('xiaomi')
  const [name, setName] = useState('')
  const [layout, setLayout] = useState<CameraLayout>('circle')
  const [note, setNote] = useState('')

  const list = useMemo(() => {
    const nq = q.trim().toLowerCase()
    return s.models.filter((m) => !nq || m.name.toLowerCase().includes(nq)).slice(0, 80)
  }, [s.models, q])

  return (
    <section>
      <div className="panel">
        <h3>أضف موبايل</h3>
        <div className="form-grid">
          <label className="label">الماركة
            <select value={brand} onChange={(e) => setBrand(e.target.value)}>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.nameAr} — {b.name}</option>)}
            </select>
          </label>
          <label className="label">اسم الجهاز
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثلاً: Redmi Note 15" />
          </label>
          <label className="label">شكل الكاميرا
            <select value={layout} onChange={(e) => setLayout(e.target.value as CameraLayout)}>
              <option value="circle">دايرة</option>
              <option value="vert3">عامودي ٣</option>
              <option value="vert2">عامودي ٢</option>
              <option value="applePro">آيفون برو</option>
              <option value="appleDual">آيفون عادي</option>
              <option value="wide">عريض</option>
            </select>
          </label>
        </div>
        <button
          className="btn primary"
          onClick={() => {
            if (name.trim().length < 2) { setNote('اكتب اسم الجهاز'); return }
            const added = addModel({ brand, name: name.trim(), layout })
            setNote(added ? `انضاف: ${name.trim()}` : 'الجهاز موجود أصلاً')
            if (added) setName('')
          }}
        >أضف</button>
        {note && <p className="note-box">{note}</p>}
      </div>

      <div className="admin-bar">
        <span className="muted small">{s.models.length} جهاز بالمخزن</span>
        <input className="inline-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث" aria-label="بحث الأجهزة" />
      </div>
      <div className="model-list">
        {list.map((m) => {
          const b = brands.find((x) => x.id === m.brand)
          return <div key={m.id} className="model-row static"><span>{m.name}</span><small>{b?.nameAr}</small></div>
        })}
      </div>
    </section>
  )
}

function ColorsTab() {
  const s = useStore()
  return (
    <section>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>اللون</th><th>السعر</th><th>المخزون</th></tr></thead>
          <tbody>
            {s.colors.map((c) => (
              <tr key={c.id}>
                <td><span className="dot" style={{ background: c.hex }} /> {c.name}</td>
                <td><input className="inline-input num" type="number" value={c.price} onChange={(e) => updateColor(c.id, { price: Number(e.target.value) })} /></td>
                <td><input className="inline-input num" type="number" value={c.stock} onChange={(e) => updateColor(c.id, { stock: Number(e.target.value) })} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

const ICON_OPTIONS: IconName[] = ['olive', 'watermelon', 'keffiyeh', 'tatreez', 'coffee', 'karak', 'football', 'car', 'dumbbell', 'heart', 'star', 'sun', 'cat', 'dome']

function PatchesTab() {
  const s = useStore()
  const [name, setName] = useState('')
  const [price, setPrice] = useState(15)
  const [stock, setStock] = useState(20)
  const [cat, setCat] = useState('arabic')
  const [kind, setKind] = useState<'text' | 'icon'>('text')
  const [text, setText] = useState('')
  const [icon, setIcon] = useState<IconName>('olive')
  const [bg, setBg] = useState('#FFF0D6')
  const [fg, setFg] = useState('#4A111C')

  const preview = kind === 'text'
    ? ({ kind: 'text', text: text || 'نص', bg, fg } as const)
    : ({ kind: 'icon', icon, bg, fg } as const)

  return (
    <section>
      <div className="panel">
        <h3>أضف باتش</h3>
        <div className="form-grid">
          <label className="label">الاسم<input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثلاً: كرك زيادة" /></label>
          <label className="label">السعر<input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} /></label>
          <label className="label">المخزون<input type="number" value={stock} onChange={(e) => setStock(Number(e.target.value))} /></label>
          <label className="label">التصنيف
            <select value={cat} onChange={(e) => setCat(e.target.value)}>
              {patchCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="label">النوع
            <select value={kind} onChange={(e) => setKind(e.target.value as 'text' | 'icon')}>
              <option value="text">كتابة</option>
              <option value="icon">رسمة</option>
            </select>
          </label>
          {kind === 'text'
            ? <label className="label">النص<input value={text} onChange={(e) => setText(e.target.value)} placeholder="كرك" /></label>
            : <label className="label">الرسمة
                <select value={icon} onChange={(e) => setIcon(e.target.value as IconName)}>
                  {ICON_OPTIONS.map((i) => <option key={i} value={i}>{i}</option>)}
                </select>
              </label>}
          <label className="label">الخلفية<input type="color" value={bg} onChange={(e) => setBg(e.target.value)} /></label>
          <label className="label">اللون<input type="color" value={fg} onChange={(e) => setFg(e.target.value)} /></label>
        </div>
        <div className="admin-bar">
          <span className="patch-preview"><PatchSVG art={preview as never} /></span>
          <button
            className="btn primary"
            onClick={() => {
              if (name.trim().length < 2) return
              addPatchProduct({
                name: name.trim(), category: cat, price, stock, size: 'm',
                art: kind === 'text' ? { kind: 'text', text: text || name, bg, fg } : { kind: 'icon', icon, bg, fg },
              })
              setName(''); setText('')
            }}
          >أضف الباتش</button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>الباتش</th><th>التصنيف</th><th>السعر</th><th>المخزون</th></tr></thead>
          <tbody>
            {s.patches.map((p) => (
              <tr key={p.id}>
                <td className="cell-patch">
                  <span className="tiny-art"><PatchSVG art={p.art} /></span>
                  {p.name}
                </td>
                <td>{patchCategories.find((c) => c.id === p.category)?.name || p.category}</td>
                <td><input className="inline-input num" type="number" value={p.price} onChange={(e) => updatePatch(p.id, { price: Number(e.target.value) })} /></td>
                <td><input className="inline-input num" type="number" value={p.stock} onChange={(e) => updatePatch(p.id, { stock: Number(e.target.value) })} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function SettingsTab() {
  const s = useStore()
  const [wa, setWa] = useState(s.settings.whatsapp)
  const [ann, setAnn] = useState(s.settings.announcement)
  const [pickup, setPickup] = useState(s.settings.pickupNote)
  const [freeOver, setFreeOver] = useState(s.settings.freeOver)
  const [pin, setPin] = useState(s.adminPin)
  const [saved, setSaved] = useState(false)

  return (
    <section className="panel">
      <div className="form-grid">
        <label className="label">رقم واتساب المتجر (بصيغة دولية)
          <input value={wa} onChange={(e) => setWa(e.target.value)} placeholder="9705xxxxxxxx" dir="ltr" />
        </label>
        <label className="label">شريط الإعلان
          <input value={ann} onChange={(e) => setAnn(e.target.value)} />
        </label>
        <label className="label">عنوان نقطة الاستلام
          <input value={pickup} onChange={(e) => setPickup(e.target.value)} />
        </label>
        <label className="label">توصيل مجاني فوق
          <input type="number" value={freeOver} onChange={(e) => setFreeOver(Number(e.target.value))} />
        </label>
        <label className="label">رمز لوحة التاجر
          <input value={pin} onChange={(e) => setPin(e.target.value)} inputMode="numeric" />
        </label>
      </div>
      <button
        className="btn primary"
        onClick={() => {
          setSettings({ whatsapp: wa.trim(), announcement: ann, pickupNote: pickup, freeOver })
          setAdminPin(pin || '1234')
          setSaved(true); setTimeout(() => setSaved(false), 1800)
        }}
      >{saved ? 'انحفظ ✓' : 'احفظ'}</button>
    </section>
  )
}
