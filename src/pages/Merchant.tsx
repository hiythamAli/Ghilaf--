import { useEffect, useState } from 'react'
import {
  addMerchantColor, addModel, addPatchProduct, getState, merchantOf, pendingPlan, planById, planOf,
  removeColor, removeModel, removePatch, setPendingPlan, upsertMerchant, useStore, type Merchant,
} from '../lib/store'
import { patchCategories, zones, type CameraLayout } from '../data/catalog'
import { money } from '../lib/format'
import { currentAccount, type Account } from '../lib/supabase'
import { WalletSection } from './Wallet'

export type MerchantSection = 'overview' | 'products' | 'wallet' | 'orders'

// صفحة البائع — كل قسم بصفحة مستقلة عشان ما تختلط الأمور:
// #/merchant نظرة عامة + بيانات المتجر · #/merchant/products منتجاتي
// #/merchant/wallet محفظتي · #/merchant/orders طلبات متجري
export function MerchantPage({ section = 'overview' }: { section?: MerchantSection }) {
  const s = useStore()
  const [acc, setAcc] = useState<Account | null>(null)
  useEffect(() => { currentAccount().then(setAcc) }, [])
  if (!acc) return <main className="account-page"><h1>انضم لقائمة البائعين</h1><section className="account-card"><p>سجّل دخولك أولًا بحسابك نفسه عشان تنضم لقائمة البائعين.</p><a className="btn account-submit" href="#/account">تسجيل الدخول</a></section></main>
  const merchant = merchantOf(acc.email)
  void s
  const title = section === 'products' ? 'منتجاتي' : section === 'wallet' ? 'محفظتي' : section === 'orders' ? 'طلبات متجري' : 'صفحة البائع'
  return (
    <main className="merchant-page">
      <header className="merchant-head"><div><h1>{title}</h1><p>{merchant ? `${merchant.storeName} · ` : ''}{acc.email}</p></div><a className="btn ghost" href="#/account">حسابي</a></header>
      <nav className="merchant-tabs" aria-label="أقسام البائع">
        {([['overview', 'نظرة عامة', '#/merchant'], ['products', 'منتجاتي', '#/merchant/products'], ['wallet', 'محفظتي', '#/merchant/wallet'], ['orders', 'طلباتي', '#/merchant/orders']] as [MerchantSection, string, string][]).map(([id, label, href]) =>
          <a key={id} className={section === id ? 'on' : ''} href={href} aria-current={section === id ? 'page' : undefined}>{label}</a>)}
      </nav>
      <MerchantPanel owner={acc.email} section={section} />
    </main>
  )
}

// ── التاجر هو العميل نفسه: حساب واحد بصلاحيات كاملة ──
// بيضيف ستيكراته (PNG) وكفراته وجوالاته، وبيشارك رابط واجهته، وطلبات زباينه بتوصله واتساب.
function MerchantPanel({ owner, section }: { owner: string; section: MerchantSection }) {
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
  const [photo, setPhoto] = useState(merchant?.photo || '')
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
    const chosen = pendingPlan() || undefined
    const m = upsertMerchant(owner, { storeName: storeName.trim(), slug: slug.trim() || undefined, whatsapp: whatsapp.trim(), zone, country: country.trim(), city: city.trim(), area: area.trim(), plan: chosen, photo: photo || undefined })
    if (chosen) setPendingPlan(null)
    setSlug(m.slug); setMsg(`تمام، متجرك جاهز بباقة ${planOf(m).name} ✓ شارك الرابط مع زباينك.`)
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

  const pickPhoto = (file: File | undefined) => {
    if (!file) return
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, 800 / Math.max(img.width, img.height))
      const cv = document.createElement('canvas')
      cv.width = Math.round(img.width * scale); cv.height = Math.round(img.height * scale)
      cv.getContext('2d')?.drawImage(img, 0, 0, cv.width, cv.height)
      const webp = cv.toDataURL('image/webp', 0.85)
      setPhoto(webp.startsWith('data:image/webp') ? webp : cv.toDataURL('image/jpeg', 0.85))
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
      {section === 'overview' && (<>
      <section className="merchant-stats" id="m-overview">
        <div><b>{myPatches.length}</b><span>ستيكر</span></div>
        <div><b>{myColors.length}</b><span>كفر</span></div>
        <div><b>{myModels.length}</b><span>جوال</span></div>
        <div><b>{myOrders.length}</b><span>طلب</span></div>
      </section>
      {merchant && (
        <nav className="seller-nav" aria-label="روابط البائع">
          <a href="#/merchant/products"><b>منتجاتي</b><span>{myPatches.length} ستيكر · {myColors.length} كفر</span></a>
          <a href="#/merchant/wallet"><b>محفظتي</b><span>الرصيد والسحب</span></a>
          <a href="#/merchant/orders"><b>طلبات متجري</b><span>{myOrders.length} طلب</span></a>
        </nav>
      )}
      {!merchant && !pendingPlan() ? (
        <section className="account-card" id="m-profile">
          <h2>أهلًا فيك بقائمة البائعين 👋</h2>
          <p className="account-note">قبل ما تسجّل متجرك، اختر الباقة المناسبة إلك — في باقة مجانية للبداية، وأول شهر برو مجانًا.</p>
          <a className="btn account-submit" href="#/plans">شوف الباقات واختر</a>
        </section>
      ) : (
      <section className="account-card" id="m-profile">
        <h2>{merchant ? 'بيانات متجري' : 'انضم لقائمة البائعين'}</h2>
        {merchant
          ? <p><span className="plan-chip">باقتك: <b>{planOf(merchant).name}</b> · عمولة {Math.round(planOf(merchant).commission * 100)}٪{planOf(merchant).stickerLimit ? ` · حتى ${planOf(merchant).stickerLimit} ستيكر` : ' · ستيكرات غير محدودة'}</span>{' '}<a className="link-btn" href="#/plans">بدّل باقتك</a></p>
          : <p><span className="plan-chip">الباقة المختارة: <b>{planById(pendingPlan()).name}</b>{planById(pendingPlan()).price ? ` · ₪${planById(pendingPlan()).price}/شهر` : ' · مجانًا'} · عمولة {Math.round(planById(pendingPlan()).commission * 100)}٪</span>{' '}<a className="link-btn" href="#/plans">غيّر الباقة</a></p>}
        <p className="account-note">نفس حسابك، بصلاحيات كاملة: ضيف ستيكراتك وكفراتك وجوالاتك، وشارك رابط متجرك — طلبات زباينك بتوصلك على واتسابك.</p>
        <form className="merchant-form" onSubmit={saveStore}>
          <label>اسم المتجر<input value={storeName} onChange={(e) => setStoreName(e.target.value)} required placeholder="مثال: متجر النور للكفرات" /></label>
          <label>رابط المتجر (إنجليزي)<input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="alnoor" dir="ltr" disabled={!!merchant} /></label>
          <label>واتساب المتجر<input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} required placeholder="97059xxxxxxx" inputMode="tel" dir="ltr" /></label>
          <label>الدولة<input value={country} onChange={(e) => setCountry(e.target.value)} required placeholder="مثال: فلسطين" /></label>
          <label>المدينة<input value={city} onChange={(e) => setCity(e.target.value)} required placeholder="مثال: غزة" /></label>
          <label>المنطقة / الحي<input value={area} onChange={(e) => setArea(e.target.value)} placeholder="مثال: الرمال، شارع عمر المختار" /></label>
          <label>صورة / شعار المتجر
            <input type="file" accept="image/png,image/webp,image/jpeg" onChange={(e) => pickPhoto(e.target.files?.[0])} />
          </label>
          {photo && (
            <div className="store-photo-preview">
              <img src={photo} alt="صورة المتجر" />
              <button type="button" className="link-btn" onClick={() => setPhoto('')}>شيل الصورة</button>
            </div>
          )}
          <label>منطقة التوصيل
            <select value={zone} onChange={(e) => setZone(e.target.value)}>
              {zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
            </select>
          </label>
          {msg && <p className="account-msg" role="alert">{msg}</p>}
          <button className="btn account-submit">{merchant ? 'حفظ بيانات المتجر' : 'انضم كبائع'}</button>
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
      )}
      </>)}

      {!merchant && section !== 'overview' && (
        <section className="account-card">
          <h2>لسا ما انضميت لقائمة البائعين</h2>
          <p className="account-note">سجّل متجرك أولًا، وبعدها بتظهر هون منتجاتك ومحفظتك وطلباتك.</p>
          <a className="btn account-submit" href="#/plans">انضم لقائمة البائعين</a>
        </section>
      )}

      {merchant && section === 'products' && (
        <>
          <section className="account-card" id="m-products">
            <h2>ستيكراتي ({myPatches.length}{planOf(merchant).stickerLimit ? `/${planOf(merchant).stickerLimit}` : ''})</h2>
            {planOf(merchant).stickerLimit != null && myPatches.length >= (planOf(merchant).stickerLimit as number) && (
              <p className="account-msg">وصلت حد باقة {planOf(merchant).name} ({planOf(merchant).stickerLimit} ستيكر). <a className="link-btn" href="#/plans">رقّي باقتك</a> عشان تضيف أكثر.</p>
            )}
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
              <button className="btn account-submit" disabled={!stSrc || !stName.trim() || (planOf(merchant).stickerLimit != null && myPatches.length >= (planOf(merchant).stickerLimit as number))} onClick={() => {
                const id = addPatchProduct({ name: stName.trim(), category: stCat, price: Number(stPrice) || 15, stock: 99, size: 'm', art: { kind: 'img', src: stSrc }, merchantId: merchant.id })
                if (!id) { setMsg('وصلت حد ستيكرات باقتك — رقّيها من صفحة الباقات.'); return }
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

        </>
      )}

      {merchant && section === 'wallet' && (
        <WalletSection wallet={merchant.id} merchantId={merchant.id} title="محفظة متجري" />
      )}

      {merchant && section === 'orders' && (
          <section className="account-card" id="m-orders">
            <h2>طلبات متجري ({myOrders.length})</h2>
            {myOrders.length === 0 ? <p>لسا ما وصلك طلبات من رابطك.</p> : (
              <ul className="account-orders">
                {myOrders.map((o) => (
                  <li key={o.id}><span><b>{o.id}</b> · {o.name} · {o.phone}</span><span>{money(o.total)}</span></li>
                ))}
              </ul>
            )}
          </section>
      )}
    </>
  )
}
