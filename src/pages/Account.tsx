import { useEffect, useState } from 'react'
import { merchantLocation, merchantOf, planOf, toggleFavStore, useStore, walletBalance, walletTxnsOf } from '../lib/store'
import { money } from '../lib/format'
import { currentAccount, signIn, signInWithProvider, signOut, signUp, supabaseReady, type Account } from '../lib/supabase'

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
          <div className="oauth-row">
            <button type="button" className="oauth-btn" onClick={async () => { const r = await signInWithProvider('google'); if (r.error) setMsg(r.error) }}><b>G</b> الدخول بـ Google</button>
            <button type="button" className="oauth-btn" onClick={async () => { const r = await signInWithProvider('apple'); if (r.error) setMsg(r.error) }}><b></b> الدخول بـ Apple</button>
          </div>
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

          {(() => {
            const m = merchantOf(acc.email)
            if (!m) return null
            const bal = walletBalance(s, m.id)
            const stickers = s.patches.filter((x) => x.merchantId === m.id).length
            const cases = s.colors.filter((x) => x.merchantId === m.id).length
            const phones = s.models.filter((x) => x.merchantId === m.id).length
            const orders = s.orders.filter((x) => x.merchantId === m.id).length
            return (
              <section className="account-card seller-summary">
                <div className="seller-summary-head">
                  {m.photo ? <img className="seller-summary-photo" src={m.photo} alt="" loading="lazy" /> : <span className="seller-summary-initial" aria-hidden="true">{m.storeName.charAt(0)}</span>}
                  <div>
                    <h2>{m.storeName}</h2>
                    <p className="account-note">📍 {merchantLocation(m)} · باقة {planOf(m).name}</p>
                  </div>
                </div>
                <div className="merchant-stats seller-summary-stats">
                  <div><b>{stickers}</b><span>ستيكر</span></div>
                  <div><b>{cases}</b><span>كفر</span></div>
                  <div><b>{phones}</b><span>جوال</span></div>
                  <div><b>{orders}</b><span>طلب</span></div>
                </div>
                <p className="seller-wallet-line"><span>محفظتي</span><b>{money(bal.available)}</b><small>متاح{bal.pending ? ` · ${money(bal.pending)} معلّق` : ''}</small></p>
                <nav className="seller-nav" aria-label="روابط البائع">
                  <a href="#/merchant/products"><b>منتجاتي</b><span>عرض وتعديل</span></a>
                  <a href="#/merchant/wallet"><b>محفظتي</b><span>الرصيد والسحب</span></a>
                  <a href="#/merchant/orders"><b>طلبات متجري</b><span>{orders} طلب</span></a>
                  <a href="#/merchant"><b>بيانات المتجر</b><span>تعديل</span></a>
                </nav>
              </section>
            )
          })()}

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


          <section className="account-card">
            <h2>♥ متاجري المفضلة</h2>
            {(s.favStores || []).length === 0 ? (
              <p>ما عندك متاجر مفضلة بعد. <a href="#/stores">تصفح المتاجر</a> واضغط القلب على اللي يعجبك.</p>
            ) : (
              <ul className="account-orders fav-stores">
                {(s.favStores || []).map((key) => {
                  const m = key === 'ghilaf' ? undefined : s.merchants.find((x) => x.id === key)
                  if (key !== 'ghilaf' && !m) return null
                  const name = m ? m.storeName : 'غلاف'
                  const slug = m ? m.slug : 'ghilaf'
                  const count = s.patches.filter((p) => (m ? p.merchantId === m.id : !p.merchantId)).length
                  return (
                    <li key={key}>
                      {m?.photo ? <img className="fav-store-photo" src={m.photo} alt="" loading="lazy" /> : <span className="fav-store-initial" aria-hidden="true">{name.charAt(0)}</span>}
                      <span><a href={`#/stores/${slug}`}><b>{name}</b></a> · 📍 {merchantLocation(m)} · {count} ستيكر</span>
                      <button className="link-btn" onClick={() => toggleFavStore(key)} aria-label={`شيل ${name} من المفضلة`}>♥</button>
                    </li>
                  )
                })}
              </ul>
            )}
            <a className="btn account-submit" href="#/stores">تصفح المتاجر</a>
          </section>
          <section className="account-card">
            <h2>مدفوعاتي</h2>
            {walletTxnsOf(s, s.orders[0]?.phone || '').length === 0 && s.orders.length === 0 ? <p>ما في مدفوعات بعد — دفعاتك عند الاستلام بتظهر هون.</p> : (
              <ul className="account-orders">
                {s.walletTxns.filter((t) => t.kind === 'payment').map((t) => (
                  <li key={t.id}><span>{t.note}</span><span>{money(t.amount)}</span></li>
                ))}
              </ul>
            )}
          </section>
          {!merchantOf(acc.email) && <section className="account-card"><h2>انضم لقائمة البائعين</h2><p className="account-note">حسابك واحد للكل: اختر باقتك وسجّل بياناتك وبيانات متجرك، وبعدها من صفحة البائع بتضيف ستيكراتك وكفراتك وجوالاتك وبتشوف كل شي أضفته وطلباتك.</p><a className="btn account-submit" href="#/plans">انضم لقائمة البائعين</a></section>}
        </>
      )}
    </main>
  )
}


