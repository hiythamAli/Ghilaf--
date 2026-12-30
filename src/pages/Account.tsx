import { useEffect, useState } from 'react'
import {
  addMerchantColor, addModel, addPatchProduct, getState, merchantOf, removeColor, removeModel,
  removePatch, upsertMerchant, useStore, type Merchant,
} from '../lib/store'
import { patchCategories, zones, type CameraLayout } from '../data/catalog'
import { money } from '../lib/format'
import { currentAccount, signIn, signOut, signUp, supabaseReady, type Account } from '../lib/supabase'

// صفحة الحساب: تسجيل / دخول / خروج + تصاميمي وطلباتي (من الستور المحلي)
// لما تتفعّل مفاتيح Supabase بصير الحساب سحابي وبيتزامن بين الأجهزة.
export function AccountPage() {
  const s = useStore()
  const [acc, setAcc] = useState<Account | null>(null)
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { currentAccount().then(setAcc) }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true); setMsg('')
    const r = mode === 'up' ? await signUp(name.trim(), email.trim(), pass) : await signIn(email.trim(), pass)
    setBusy(false)
    if (r.error) { setMsg(r.error); return }
    if ('confirm' in r && r.confirm) { setMsg('تمام! شيّك بريدك واضغط رابط التأكيد، بعدين سجّل دخول.'); setMode('in'); return }
    if (r.account) setAcc(r.account)
  }

  const design = s.design
  const hasDesign = design.items.length > 0 || design.order.length > 0

  return (
    <main className="account-page">
      <h1>حسابي</h1>
      {!acc ? (
        <form className="account-card" onSubmit={submit}>
          <div className="account-tabs" role="tablist">
            <button type="button" className={mode === 'in' ? 'on' : ''} onClick={() => setMode('in')}>تسجيل الدخول</button>
            <button type="button" className={mode === 'up' ? 'on' : ''} onClick={() => setMode('up')}>حساب جديد</button>
          </div>
          {mode === 'up' && (
            <label>الاسم<input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" placeholder="اسمك" /></label>
          )}
          <label>البريد الإلكتروني<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="you@email.com" dir="ltr" /></label>
          <label>كلمة السر<input type="password" value={pass} onChange={(e) => setPass(e.target.value)} required minLength={6} autoComplete={mode === 'up' ? 'new-password' : 'current-password'} placeholder="••••••••" dir="ltr" /></label>
          {msg && <p className="account-msg" role="alert">{msg}</p>}
          <button className="btn account-submit" disabled={busy}>{busy ? 'لحظة…' : mode === 'up' ? 'إنشاء الحساب' : 'دخول'}</button>
          <p className="account-note">
            {supabaseReady
              ? 'حسابك محفوظ سحابيًا وبيتزامن تصميمك وطلباتك بين أجهزتك.'
              : 'حاليًا الحساب بينحفظ على هذا الجهاز فقط، وقريبًا بيصير سحابي وبيتزامن بين الأجهزة.'}
          </p>
        </form>
      ) : (
        <>
          <section className="account-card">
            <p className="account-hello">أهلاً{acc.name ? ` ${acc.name}` : ''} 👋</p>
            <p className="account-email" dir="ltr">{acc.email}</p>
            <p className="account-note">{acc.mode === 'supabase' ? 'حساب سحابي — بياناتك بتتزامن بين الأجهزة.' : 'حساب محلي على هذا الجهاز — التزامن السحابي قريبًا.'}</p>
            <button className="btn account-submit" onClick={async () => { await signOut(); setAcc(null) }}>تسجيل الخروج</button>
          </section>

          <section className="account-card">
            <h2>تصميمي</h2>
            {hasDesign ? (
              <>
                <p>{design.caseList.length || 1} كفر · {design.items.length} باتش ملزوق · {design.order.length} باتش مختار</p>
                <a className="btn account-submit" href="#/build">كمّل تصميمك</a>
              </>
            ) : (
              <>
                <p>لسا ما صمّمت كفرك.</p>
                <a className="btn account-submit" href="#/build">ابدأ التصميم</a>
              </>
            )}
          </section>

          <section className="account-card">
            <h2>طلباتي</h2>
            {s.orders.length === 0 ? <p>ما في طلبات بعد.</p> : (
              <ul className="account-orders">
                {s.orders.map((o) => (
                  <li key={o.id}>
                    <span><b>{o.id}</b> · {new Date(o.at).toLocaleDateString('ar')}</span>
                    <span>{o.items.reduce((n, i) => n + i.qty, 0)} قطعة · {money(o.total)}</span>
                    <span className="account-status">{o.status === 'done' ? 'تم' : o.status === 'confirmed' ? 'مؤكد' : 'جديد'}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <MerchantPanel owner={acc.email} />
        </>
      )}
    </main>
  )
}


// ── التاجر هو العميل نفسه: حساب واحد بصلاحيات كاملة ──
// بيضيف ستيكراته (PNG) وكفراته وجوالاته، وبيشارك رابط واجهته، وطلبات زباينه بتوصله واتساب.
function MerchantPanel({ owner }: { owner: string }) {
  const s = useStore()
  const raw = getState()
  const merchant: Merchant | undefined = merchantOf(owner)
  const [storeName, setStoreName] = useState(merchant?.storeName || '')
  const [slug, setSlug] = useState(merchant?.slug || '')
  const [whatsapp, setWhatsapp] = useState(merchant?.whatsapp || '')
  const [zone, setZone] = useState(merchant?.zone || 'gaza')
  const [country, setCountry] = useState(merchant?.country || 'فلسطين')
  const [city, setCity] = useState(merchant?.city || 'غزة')
  const [area, setArea] = useState(merchant?.area || '')
  const [msg, setMsg] = useState('')
  const [copied, setCopied] = useState(false)
  // ستيكر جديد
  const [stName, setStName] = useState(''); const [stPrice, setStPrice] = useState('15')
  const [stCat, setStCat] = useState(patchCategories[0].id); const [stSrc, setStSrc] = useState('')
  // كفر جديد
  const [cName, setCName] = useState(''); const [cHex, setCHex] = useState('#6E2231'); const [cPrice, setCPrice] = useState('45')
  // جوال جديد
  const [mBrand, setMBrand] = useState(''); const [mName, setMName] = useState('')
  const [mLayout, setMLayout] = useState<CameraLayout>('circle')

  const saveStore = (e: React.FormEvent) => {
    e.preventDefault()
    if (storeName.trim().length < 2) { setMsg('اكتب اسم المتجر.'); return }
    if (whatsapp.replace(/\D/g, '').length < 9) { setMsg('رقم واتساب المتجر مش مظبوط — مع رمز الدولة، مثال 97059xxxxxxx.'); return }
    if (!country.trim() || !city.trim()) { setMsg('اكتب الدولة والمدينة — الزبون لازم يعرف موقع متجرك قبل ما يشتري.'); return }
    const m = upsertMerchant(owner, { storeName: storeName.trim(), slug: slug.trim() || undefined, whatsapp: whatsapp.trim(), zone, country: country.trim(), city: city.trim(), area: area.trim() })
    setSlug(m.slug); setMsg('تمام، متجرك جاهز ✓ شارك الرابط مع زباينك.')
  }

  const pickPng = (file: File | undefined) => {
    if (!file) return
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, 512 / Math.max(img.width, img.height))
      const cv = document.createElement('canvas')
      cv.width = Math.round(img.width * scale); cv.height = Math.round(img.height * scale)
      cv.getContext('2d')?.drawImage(img, 0, 0, cv.width, cv.height)
      // WebP أخف بكثير من PNG وبيحافظ على الشفافية؛ لو المتصفح ما دعمه بنرجع PNG
      const webp = cv.toDataURL('image/webp', 0.85)
      setStSrc(webp.startsWith('data:image/webp') ? webp : cv.toDataURL('image/png'))
      URL.revokeObjectURL(img.src)
    }
    img.src = URL.createObjectURL(file)
  }

  const link = merchant ? `${location.origin}${location.pathname}#/s/${merchant.slug}` : ''
  const myPatches = merchant ? raw.patches.filter((p) => p.merchantId === merchant.id) : []
  const myColors = merchant ? raw.colors.filter((c) => c.merchantId === merchant.id) : []
  const myModels = merchant ? raw.models.filter((m) => m.merchantId === merchant.id) : []
  const myOrders = merchant ? raw.orders.filter((o) => o.merchantId === merchant.id) : []
  void s

  return (
    <>
      <section className="account-card">
        <h2>{merchant ? 'متجري' : 'افتح متجرك على غلاف'}</h2>
        <p className="account-note">نفس حسابك، بصلاحيات كاملة: ضيف ستيكراتك وكفراتك وجوالاتك، وشارك رابط متجرك — طلبات زباينك بتوصلك على واتسابك.</p>
        <form className="merchant-form" onSubmit={saveStore}>
          <label>اسم المتجر<input value={storeName} onChange={(e) => setStoreName(e.target.value)} required placeholder="مثال: متجر النور للكفرات" /></label>
          <label>رابط المتجر (إنجليزي)<input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="alnoor" dir="ltr" disabled={!!merchant} /></label>
          <label>واتساب المتجر<input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} required placeholder="97059xxxxxxx" inputMode="tel" dir="ltr" /></label>
          <label>الدولة<input value={country} onChange={(e) => setCountry(e.target.value)} required placeholder="مثال: فلسطين" /></label>
          <label>المدينة<input value={city} onChange={(e) => setCity(e.target.value)} required placeholder="مثال: غزة" /></label>
          <label>المنطقة / الحي<input value={area} onChange={(e) => setArea(e.target.value)} placeholder="مثال: الرمال، شارع عمر المختار" /></label>
          <label>منطقة التوصيل
            <select value={zone} onChange={(e) => setZone(e.target.value)}>
              {zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
            </select>
          </label>
          {msg && <p className="account-msg" role="alert">{msg}</p>}
          <button className="btn account-submit">{merchant ? 'حفظ بيانات المتجر' : 'إنشاء المتجر'}</button>
        </form>
        {merchant && (
          <div className="merchant-link">
            <span dir="ltr">{link}</span>
            <button className="btn ghost" onClick={async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* ignore */ } }}>
              {copied ? 'انتسخ ✓' : 'انسخ الرابط'}
            </button>
            <a className="btn ghost" href={`#/s/${merchant.slug}`}>معاينة واجهتي</a>
          </div>
        )}
      </section>

      {merchant && (
        <>
          <section className="account-card">
            <h2>ستيكراتي ({myPatches.length})</h2>
            <div className="merchant-form">
              <label>صورة الستيكر PNG<input type="file" accept="image/png,image/webp,image/jpeg" onChange={(e) => pickPng(e.target.files?.[0])} /></label>
              {stSrc && <img className="merchant-preview" src={stSrc} alt="معاينة الستيكر" decoding="async" />}
              <label>الاسم<input value={stName} onChange={(e) => setStName(e.target.value)} placeholder="اسم الستيكر" /></label>
              <label>السعر ₪<input value={stPrice} onChange={(e) => setStPrice(e.target.value)} inputMode="numeric" /></label>
              <label>التصنيف
                <select value={stCat} onChange={(e) => setStCat(e.target.value)}>
                  {patchCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
              <button className="btn account-submit" disabled={!stSrc || !stName.trim()} onClick={() => {
                addPatchProduct({ name: stName.trim(), category: stCat, price: Number(stPrice) || 15, stock: 99, size: 'm', art: { kind: 'img', src: stSrc }, merchantId: merchant.id })
                setStName(''); setStSrc('')
              }}>ضيف الستيكر للوحة</button>
            </div>
            <ul className="merchant-items">
              {myPatches.map((p) => (
                <li key={p.id}>
                  {p.art.kind === 'img' && <img src={p.art.src} alt="" loading="lazy" decoding="async" />}
                  <span>{p.name} · {money(p.price)}</span>
                  <button className="link-btn" onClick={() => removePatch(p.id)}>حذف</button>
                </li>
              ))}
            </ul>
          </section>

          <section className="account-card">
            <h2>كفراتي ({myColors.length})</h2>
            <div className="merchant-form">
              <label>اسم اللون<input value={cName} onChange={(e) => setCName(e.target.value)} placeholder="مثال: أخضر فسفوري" /></label>
              <label>اللون<input type="color" value={cHex} onChange={(e) => setCHex(e.target.value)} /></label>
              <label>السعر ₪<input value={cPrice} onChange={(e) => setCPrice(e.target.value)} inputMode="numeric" /></label>
              <button className="btn account-submit" disabled={!cName.trim()} onClick={() => {
                addMerchantColor({ name: cName.trim(), latin: cName.trim(), hex: cHex, panel: '#F1ECE2', panelHi: '#E4DCCB', on: '#14110F', letter: 'M', price: Number(cPrice) || 45, stock: 99, merchantId: merchant.id })
                setCName('')
              }}>ضيف الكفر</button>
            </div>
            <ul className="merchant-items">
              {myColors.map((c) => (
                <li key={c.id}>
                  <span className="merchant-swatch" style={{ background: c.hex }} />
                  <span>{c.name} · {money(c.price)}</span>
                  <button className="link-btn" onClick={() => removeColor(c.id)}>حذف</button>
                </li>
              ))}
            </ul>
          </section>

          <section className="account-card">
            <h2>جوالاتي ({myModels.length})</h2>
            <div className="merchant-form">
              <label>الشركة<input value={mBrand} onChange={(e) => setMBrand(e.target.value)} placeholder="مثال: Samsung" dir="ltr" /></label>
              <label>الموديل<input value={mName} onChange={(e) => setMName(e.target.value)} placeholder="مثال: Galaxy A55" dir="ltr" /></label>
              <label>شكل الكاميرا
                <select value={mLayout} onChange={(e) => setMLayout(e.target.value as CameraLayout)}>
                  <option value="applePro">آيفون برو</option><option value="appleDual">آيفون عادي</option>
                  <option value="vert3">ثلاث عدسات عمودي</option><option value="vert2">عدستين عمودي</option>
                  <option value="circle">دائرة</option><option value="wide">شريط عريض</option>
                </select>
              </label>
              <button className="btn account-submit" disabled={!mBrand.trim() || !mName.trim()} onClick={() => {
                if (addModel({ brand: mBrand.trim().toLowerCase(), name: mName.trim(), layout: mLayout, merchantId: merchant.id })) { setMBrand(''); setMName('') }
              }}>ضيف الجوال</button>
            </div>
            <ul className="merchant-items">
              {myModels.map((m) => (
                <li key={m.id}><span dir="ltr">{m.brand} {m.name}</span>
                  <button className="link-btn" onClick={() => removeModel(m.id)}>حذف</button></li>
              ))}
            </ul>
          </section>

          <section className="account-card">
            <h2>طلبات متجري ({myOrders.length})</h2>
            {myOrders.length === 0 ? <p>لسا ما وصلك طلبات من رابطك.</p> : (
              <ul className="account-orders">
                {myOrders.map((o) => (
                  <li key={o.id}><span><b>{o.id}</b> · {o.name} · {o.phone}</span><span>{money(o.total)}</span></li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  )
}
