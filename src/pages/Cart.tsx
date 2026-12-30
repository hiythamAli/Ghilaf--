import { useMemo, useState } from 'react'
import { zones, pickupPoint, type CaseColor as CaseColorType } from '../data/catalog'
import { casePhotos } from '../data/photos'
import { money, timeAr } from '../lib/format'
import { cartTotal, findColor, groupCart, placeOrders, removeLine, saveDesign, setQty, storeNameOf, useStore, type Order } from '../lib/store'
import { setPicked } from '../lib/picked'
import { CasePhoto } from '../components/CasePhoto'
import { PatchSVG } from '../components/PatchArt'
import { navigate } from '../lib/router'
import { t, translateName, useLang, type Lang } from '../lib/i18n'


// اسم السطر بينبنى بالعربي وقت الإضافة — ترجم أسماء الألوان عند العرض
export function lineName(name: string, lang: Lang, _colors?: { name: string }[]) {
  return translateName(name, lang)
}

const aspectCache = new Map<string, number>()

function CaseThumb({ color, pins }: { color: CaseColorType; pins?: { src: string; x: number; y: number; w: number; r: number }[] }) {
  const s = useStore()
  const src = casePhotos[color.id] || ''
  const [a, setA] = useState(aspectCache.get(src) || 0.56)
  return (
    <div className="cart-thumb" style={{ aspectRatio: String(a) }}>
      <CasePhoto color={color} patches={s.patches} showLogo={false} />
      <img
        className="cart-thumb-probe"
        src={src}
        alt=""
        aria-hidden
        onLoad={(e) => {
          const im = e.currentTarget
          const v = im.naturalWidth / im.naturalHeight
          if (v && Math.abs(v - a) > 0.005) { aspectCache.set(src, v); setA(v) }
        }}
      />
      {!!pins?.length && (
        <span className="cart-thumb-pins" aria-hidden>
          {pins.map((p, i) => (
            <img key={i} src={p.src} alt="" style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.w}%`, transform: `translate(-50%, -50%) rotate(${p.r}deg)` }} />
          ))}
        </span>
      )}
    </div>
  )
}

function LineArt({ kind, refId }: { kind: 'case' | 'patch'; refId: string }) {
  const s = useStore()
  if (kind === 'case') {
    const c = findColor(s, refId.split('#')[0])
    if (!c) return null
    return <CasePhoto color={c} patches={s.patches} showLogo={false} />
  }
  const p = s.patches.find((x) => x.id === refId)
  if (p) return <PatchSVG art={p.art} />
  // سطر باتش من المتجر: الـrefId هو رابط الصورة
  if (/^(https?:|\/|data:)/.test(refId)) return <img className="cart-line-patchimg" src={refId} alt="" />
  return null
}

function countAr(n: number) {
  if (n === 1) return 'منتج واحد بالسلة'
  if (n === 2) return 'منتجان بالسلة'
  if (n >= 3 && n <= 10) return `${n} منتجات بالسلة`
  return `${n} منتج بالسلة`
}

const zoneFee = (id: string) => zones.find((z) => z.id === id)?.fee ?? 0

export function CartPage() {
  const [lang] = useLang()
  const [est, setEst] = useState('gaza')
  const s = useStore()
  const total = cartTotal(s)
  const free = s.settings.freeOver > 0 && total >= s.settings.freeOver

  if (!s.cart.length) {
    return (
      <main className="cart-page">
        <div className="cart-empty">
          <h1>السلة فاضية</h1>
          <a className="cart-empty-btn" href="#/collections/f">ارجع للسوق</a>
        </div>
      </main>
    )
  }

  return (
    <main className="cart-page">
      <div className="cart-head">
        <h1>السلة</h1>
        <a className="cart-back" href="#/">رجوع للمتجر</a>
      </div>
      <div className="cart-cols"><span>المنتج</span><span>الإجمالي</span></div>

      {groupCart(s).map((g) => (
      <section key={g.key} aria-label={`متجر ${g.merchantName}`}>
        <div className="cart-group-head"><h2>{g.merchantName}</h2><span className="price">{money(g.subtotal)}</span></div>
      <div className="cart-lines">
        {g.lines.map((l) => (
          <article key={l.id} className="cart-line">
            <div className="cart-line-art">
              {(() => {
                const c = l.kind === 'case' ? findColor(s, l.refId.split('#')[0]) : undefined
                return c ? <CaseThumb color={c} pins={l.patchPlace} /> : <LineArt kind={l.kind} refId={l.refId} />
              })()}
            </div>
            <div className="cart-line-body">
              <span className="cart-brand">{l.merchantName || storeNameOf(s, l.merchantId)}</span>
              <h3>{lineName(l.name, lang, s.colors)}</h3>
              {l.kind === 'case' && l.refId !== 'patches' && (() => {
                const c = findColor(s, l.refId.split('#')[0])
                const meta = [l.modelName, c && !l.name.includes(c.name) ? t(c.name, lang) : ''].filter(Boolean).join(' · ')
                return meta ? <p className="cart-meta">{meta}</p> : null
              })()}
              {!!l.patchNames?.length && <p className="muted small">{t('باتشات', lang)}: {l.patchNames.join(' · ')}</p>}
              {l.kind === 'case' && !l.modelName && <p className="warn small">ما اخترت الموبايل — بنتصل نتأكد.</p>}
              <div className="qty">
                <button onClick={() => setQty(l.id, l.qty - 1)} aria-label="قلّل">−</button>
                <span>{l.qty}</span>
                <button onClick={() => setQty(l.id, l.qty + 1)} aria-label="زيد">+</button>
              </div>
            </div>
            <div className="cart-line-side">
              <span className="price">{money(l.price * l.qty)}</span>
              <button className="cart-trash" onClick={() => removeLine(l.id)} aria-label={t('شيل', lang)}>
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 7h16M9.5 7V5h5v2M6.5 7l1 13h9l1-13M10 11v6M14 11v6" /></svg>
              </button>
            </div>
          </article>
        ))}
      </div>
      </section>
      ))}

      <div className="cart-summary">
        <div className="sum-row"><span>المجموع</span><span>{money(total)}</span></div>
        <div className="sum-row muted"><span>التوصيل</span><span>بيتأكد على واتساب</span></div>
        <div className="sum-row total"><span>{free ? 'الإجمالي' : 'الإجمالي قبل التوصيل'}</span><span>{money(total)}</span></div>
        <p className="sum-note">شامل الضريبة.</p>
        <button className="cart-cta" onClick={() => navigate('/checkout')}>إتمام الطلب</button>
        <p className="cart-note">بنتفق على الدفع والتوصيل معك على واتساب.</p>
      </div>

      <section className="cart-est">
        <h2>تقدير الشحن</h2>
        <select value={est} onChange={(e) => setEst(e.target.value)} aria-label="المنطقة">
          {zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
        </select>
        <p className="muted small">{t('بنأكد موعد التوصيل ورسومه معك على واتساب قبل ما نرسل الطلب.', lang)}</p>
      </section>

      <section className="cart-also">
        <h2>قد يعجبك أيضاً</h2>
        <div className="cart-also-row">
          {s.patches.slice(0, 6).map((p) => (
            <a className="cart-also-card" href="#/patches" key={p.id}>
              <span className="cart-also-img"><PatchSVG art={p.art} /></span>
              <span className="cart-also-v">غلاف</span>
              <span className="cart-also-n">{p.name}</span>
              <span className="cart-also-p">{money(p.price)}</span>
            </a>
          ))}
          {s.colors.slice(0, 3).map((c) => (
            <a className="cart-also-card" href="#/build" key={c.id}>
              <span className="cart-also-img"><CasePhoto color={c} patches={s.patches} showLogo={false} /></span>
              <span className="cart-also-v">غلاف</span>
              <span className="cart-also-n">{lang === 'ar' ? `كفر ${c.name}` : `${t(c.name, lang)} case`}</span>
              <span className="cart-also-p">{money(c.price)}</span>
            </a>
          ))}
        </div>
      </section>
    </main>
  )
}

export function CheckoutPage() {
  const s = useStore()
  const [lang] = useLang()
  const subtotal = cartTotal(s)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [zoneId, setZoneId] = useState('gaza')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [pickup, setPickup] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const groups = groupCart(s)
  const zone = zones.find((z) => z.id === zoneId) || zones[0]
  const deliveryOf = (sub: number) => pickup ? pickupPoint.fee : sub >= s.settings.freeOver ? 0 : zone.fee
  const delivery = groups.reduce((n, g) => n + deliveryOf(g.subtotal), 0)
  const total = subtotal + delivery

  const submit = async () => {
    if (!s.cart.length) { setErr('السلة فاضية.'); return }
    if (name.trim().length < 3) { setErr('اكتب اسمك كامل.'); return }
    if (!/^0?5\d{8}$/.test(phone.replace(/\s/g, ''))) { setErr('رقم الموبايل مش مظبوط — ١٠ أرقام تبدأ بـ ٠٥.'); return }
    if (!pickup && address.trim().length < 6) { setErr('اكتب عنوانك أو أقرب علامة مميزة.'); return }
    setErr(''); setBusy(true)
    // طلب منفصل لكل متجر — كل تاجر بيوصله طلبه وواتسابه لحاله
    const orders = await placeOrders(groups.map((g) => {
      const d = deliveryOf(g.subtotal)
      const mer = g.merchantId ? s.merchants.find((m) => m.id === g.merchantId) : undefined
      return {
        name: name.trim(),
        phone: phone.trim(),
        zone: pickup ? 'pickup' : zone.id,
        zoneName: pickup ? s.settings.pickupNote : zone.name,
        address: pickup ? s.settings.pickupNote : address.trim(),
        notes: notes.trim(),
        items: g.lines.map((l) => ({ name: l.name, price: l.price, qty: l.qty })),
        subtotal: g.subtotal, delivery: d, total: g.subtotal + d,
        ...(mer ? { merchantId: mer.id, merchantSlug: mer.slug, merchantName: mer.storeName, merchantWhatsapp: mer.whatsapp } : {}),
      }
    }))
    const order = orders[0]
    setBusy(false)
    // الطلب خلص: نفضّي التصميم كمان مش بس السلة
    saveDesign({ caseList: [], active: 0, items: [], order: [] })
    setPicked([])
    navigate(`/order/${order.id}`)
  }

  if (!s.cart.length) {
    return <main className="page"><div className="empty"><p>السلة فاضية.</p><a className="btn" href="#/">صمّم كفرك</a></div></main>
  }

  return (
    <main className="page">
      <header className="page-head">
        <p className="eyebrow">الطلب</p>
        <h1>وين بنوصّل؟</h1>
        <p className="lede">طلبك بينحفظ عندك حتى لو النت قطع، وبينبعت أول ما يرجع. وبنأكد الدفع والتوصيل على واتساب.</p>
      </header>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={(e) => { e.preventDefault(); submit() }}>
          <label className="label">الاسم الكامل
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: هيثم البنا" autoComplete="name" />
          </label>
          <label className="label">رقم الواتساب
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="05xxxxxxxx" inputMode="tel" autoComplete="tel" dir="ltr" />
          </label>

          <div className="switch-row">
            <button type="button" className={`seg ${!pickup ? 'on' : ''}`} onClick={() => setPickup(false)}>توصيل لعندي</button>
            <button type="button" className={`seg ${pickup ? 'on' : ''}`} onClick={() => setPickup(true)}>استلام من نقطة</button>
          </div>

          {!pickup ? (
            <>
              <label className="label">المنطقة
                <select value={zoneId} onChange={(e) => setZoneId(e.target.value)}>
                  {zones.map((z) => <option key={z.id} value={z.id}>{z.name}{z.days ? ` — ${z.days}` : ''}{z.fee ? ` — ${money(z.fee)}` : ''}</option>)}
                </select>
              </label>
              <label className="label">العنوان / أقرب علامة
                <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={2} placeholder="الحي، الشارع، وأقرب علامة مميزة" />
              </label>
            </>
          ) : (
            <p className="note-box">{s.settings.pickupNote}<br /><span className="muted small">بنتواصل معك لتحديد وقت الاستلام.</span></p>
          )}

          <label className="label">ملاحظات (اختياري)
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="مثلاً: بعد العصر، أو غلاف هدية" />
          </label>

          {err && <p className="err">{err}</p>}
          <button className="btn primary wide" disabled={busy}>{busy ? 'عمّال...' : `أكّد الطلب — ${money(total)}`}</button>
          <p className="muted small center">بالضغط على «أكّد الطلب» بنسجّل طلبك وبنرسله للتاجر على الواتساب.</p>
        </form>

        <aside className="cart-summary">
          {groups.map((g) => (
            <div key={g.key}>
              <div className="sum-row"><strong>{g.merchantName}</strong><span>{money(g.subtotal)}</span></div>
              {g.lines.map((l) => (
                <div key={l.id} className="sum-item">
                  <span>{lineName(l.name, lang, s.colors)} × {l.qty}</span>
                  <span>{money(l.price * l.qty)}</span>
                </div>
              ))}
            </div>
          ))}
          <div className="sum-row"><span>المجموع</span><span>{money(subtotal)}</span></div>
          <div className="sum-row"><span>التوصيل</span><span>{t('بيتأكد على واتساب', lang)}</span></div>
          <div className="sum-row total"><span>الإجمالي</span><span>{money(total)}</span></div>
          <p className="sum-note">شامل الضريبة.</p>
        </aside>
      </div>
    </main>
  )
}

export function OrderPage({ id }: { id: string }) {
  const s = useStore()
  const [lang] = useLang()
  const order: Order | undefined = s.orders.find((o) => o.id === id)
  const siblings = order?.groupId ? s.orders.filter((o) => o.groupId === order.groupId) : order ? [order] : []
  const [copied, setCopied] = useState(false)

  const text = useMemo(() => {
    if (!order) return ''
    const lines = order.items.map((i) => `• ${i.name} × ${i.qty} = ${money(i.price * i.qty)}`)
    return [
      `طلب جديد من غلاف${order.merchantName ? ` — متجر ${order.merchantName}` : ''} — ${order.id}`,
      `الاسم: ${order.name}`,
      `الموبايل: ${order.phone}`,
      `المنطقة: ${order.zoneName}`,
      `العنوان: ${order.address}`,
      order.notes ? `ملاحظات: ${order.notes}` : '',
      '',
      ...lines,
      '',
      `التوصيل: بيتأكد على واتساب`,
      `الإجمالي: ${money(order.total)}`,
    ].filter(Boolean).join('\n')
  }, [order])

  if (!order) return <main className="page"><div className="empty"><p>ما لقينا هالطلب.</p><a className="btn" href="#/">الرئيسية</a></div></main>

  const waNumber = order.merchantWhatsapp || s.settings.whatsapp
  const wa = waNumber
    ? `https://wa.me/${waNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(text)}`
    : ''

  return (
    <main className="page narrow">
      <div className="ok-badge">✓</div>
      <h1 className="center">وصلنا طلبك</h1>
      <p className="lede center">
        رقم الطلب <strong>{order.id}</strong> — {timeAr(order.at)}.
        بنتصل عليك على {order.phone} نتأكد من العنوان قبل التوصيل.
      </p>

      {order.unsent && (
        <p className="note-box warn">
          النت كان قاطع وقت الطلب، فحفظناه عندك. ابعتلنا نفس الطلب على الواتساب من الزر تحت وبكون وصل.
        </p>
      )}

      <div className="order-card">
        <div className="sum-row"><span>الاسم</span><span>{order.name}</span></div>
        <div className="sum-row"><span>المنطقة</span><span>{order.zoneName}</span></div>
        <div className="sum-row"><span>العنوان</span><span>{order.address}</span></div>
        {order.items.map((i, n) => (
          <div key={n} className="sum-row"><span>{i.name} × {i.qty}</span><span>{money(i.price * i.qty)}</span></div>
        ))}
        <div className="sum-row"><span>التوصيل</span><span>{t('بيتأكد على واتساب', lang)}</span></div>
        <div className="sum-row total"><span>الإجمالي</span><span>{money(order.total)}</span></div>
      </div>

      {siblings.length > 1 && (
        <div className="order-card">
          <p className="muted small">طلبك اتقسم على {siblings.length} متاجر — ابعت كل طلب لمتجره:</p>
          {siblings.map((o) => {
            const num = o.merchantWhatsapp || s.settings.whatsapp
            const txt = [`طلب جديد من غلاف${o.merchantName ? ` — متجر ${o.merchantName}` : ''} — ${o.id}`, `الاسم: ${o.name}`, `الموبايل: ${o.phone}`, `المنطقة: ${o.zoneName}`, `العنوان: ${o.address}`, '', ...o.items.map((i) => `• ${i.name} × ${i.qty} = ${money(i.price * i.qty)}`), '', `الإجمالي: ${money(o.total)}`].join('\n')
            return (
              <div key={o.id} className="sum-row">
                <span>{o.merchantName || 'غلاف'} · {o.id}</span>
                {num
                  ? <a className="btn tiny primary" href={`https://wa.me/${num.replace(/[^\d]/g, '')}?text=${encodeURIComponent(txt)}`} target="_blank" rel="noreferrer">واتساب {o.merchantName || 'غلاف'} — {money(o.total)}</a>
                  : <span>{money(o.total)}</span>}
              </div>
            )
          })}
        </div>
      )}
      <div className="hero-actions center">
        {wa && siblings.length <= 1 && <a className="btn primary" href={wa} target="_blank" rel="noreferrer">ابعت الطلب على الواتساب</a>}
        <button
          className="btn ghost"
          onClick={async () => {
            try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { setCopied(false) }
          }}
        >{copied ? 'انتسخ ✓' : 'انسخ نص الطلب'}</button>
      </div>
      <pre className="order-text">{text}</pre>
      <p className="center"><a className="link-btn" href="#/">رجوع للمتجر</a></p>
    </main>
  )
}
