import { useEffect, useMemo, useRef, useState } from 'react'
import { cartCount, cartTotal, setQty, useStore } from '../lib/store'
import { Sheet } from './Sheet'
import { t, translateName, useLang } from '../lib/i18n'
import { useRoute } from '../lib/router'
import { money } from '../lib/format'
import { PatchSVG } from './PatchArt'

export const MENU_BIG: [string, string][] = [
  ['#/patches', 'الباتشات'],
  ['#/cases', 'الكفرات'],
  ['#/stores', 'المتاجر'],
  ['#/pages/contact-us', 'تواصل معنا'],
  ['#/pages/about-us-1', 'من نحن'],
]
export const MENU_SMALL: [string, string][] = [
  ['#/models', 'شو موبايلك؟'],
  ['#/pages/shipping-delivery', 'التوصيل'],
  ['#/pages/returns-refunds', 'الاستبدال والإرجاع'],
  ['#/pages/faqs', 'أسئلة متكررة'],
  ['#/pages/contact-us', 'تواصل معنا'],
  ['#/policies/privacy-policy', 'سياسة الخصوصية'],
  ['#/policies/refund-policy', 'سياسة الاسترجاع'],
  ['#/policies/shipping-policy', 'سياسة التوصيل'],
  ['#/policies/terms-of-service', 'شروط الخدمة'],
  ['#/account', 'حسابي'],
]

const NAV_ROW: [string, string, string][] = [
  ['#/', 'الرئيسية', 'home'],
  ['#/collections/shop-patches', 'الباتشات', 'collections'],
  ['#/cases', 'الكفرات', 'cases'],
  ['#/stores', 'المتاجر', 'stores'],
  ['#/pages/contact-us', 'تواصل معنا', 'contact'],
  ['#/pages/about-us-1', 'من نحن', 'about'],
]

const Ico = {
  menu: <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 7h16M4 12h16M4 17h16" /></svg>,
  search: <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="6" /><path d="M16 16l4 4" /></svg>,
  account: <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="3.6" /><path d="M5 20c1.4-3.2 4-4.6 7-4.6s5.6 1.4 7 4.6" /></svg>,
  bag: <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 7h16l-1.3 13H5.3z" /><path d="M8.5 7V5.4a3.5 3.5 0 0 1 7 0V7" /></svg>,
  x: <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" /></svg>,
}

// درج السلة الجانبي — يفتح من زر السلة بالرئيسية والصفحات الداخلية،
// وحالة الفراغ جوّا الدرج نفسه مثل الأصل (ما يروح لصفحة السلة)
export function BagDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useStore()
  const [lang] = useLang()
  const n = cartCount(s)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="bag-overlay" role="dialog" aria-label={t('سلة التسوق', lang)}>
      <button className="search-scrim" aria-label="إغلاق" onClick={onClose} />
      <aside className="bag-drawer">
        <div className="bag-head">
          <h2>{t('سلة التسوق', lang)} ({n})</h2>
          <button className="search-x" onClick={onClose} aria-label="إغلاق">{Ico.x}</button>
        </div>
        {s.cart.length === 0 ? (
          <div className="bag-empty">
            <p>{t('سلتك فاضية.', lang)}</p>
            <a className="btn" href="#/cases" onClick={onClose}>{t('رجوع للتسوق', lang)}</a>
          </div>
        ) : (
          <>
            <ul className="bag-lines">
              {s.cart.map((l) => (
                <li key={l.id}>
                  <div>
                    <strong>{translateName(l.name, lang)}</strong>
                    <span>{money(l.price)}</span>
                  </div>
                  <div className="bag-qty">
                    <button onClick={() => setQty(l.id, l.qty - 1)} aria-label="-">−</button>
                    <span>{l.qty}</span>
                    <button onClick={() => setQty(l.id, l.qty + 1)} aria-label="+">+</button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="bag-foot">
              <div className="bag-total"><span>{t('المجموع', lang)}</span><strong>{money(cartTotal(s))}</strong></div>
              <a className="btn bag-checkout" href="#/checkout" onClick={onClose}>{t('إتمام الشراء', lang)}</a>
              <a className="bag-view" href="#/cart" onClick={onClose}>{t('عرض السلة', lang)}</a>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}

// تنبيه «انضاف للسلة» مع زر عرض السلة يفتح الدرج
export function AddedToast({ onViewBag }: { onViewBag: () => void }) {
  const [toast, setToast] = useState('')
  const [lang] = useLang()
  useEffect(() => {
    let id: ReturnType<typeof setTimeout>
    const onAdded = (e: Event) => {
      setToast((e as CustomEvent).detail as string)
      clearTimeout(id)
      id = setTimeout(() => setToast(''), 3200)
    }
    window.addEventListener('gh-added', onAdded)
    return () => { window.removeEventListener('gh-added', onAdded); clearTimeout(id) }
  }, [])
  if (!toast) return null
  return (
    <div className="toast" role="status">
      <span className="toast-msg">✓ {t('انضاف للسلة', lang)}{toast ? ` — ${translateName(toast, lang)}` : ''}</span>
      <button onClick={() => { setToast(''); onViewBag() }}>{t('عرض السلة', lang)}</button>
    </div>
  )
}

// هيدر الصفحات الداخلية مثل الأصل: همبرغر يسار، لوجو بالنص، بحث/حساب/سلة يمين،
// وتحته صف تنقّل بخط مموج تحت النشط. بحث فوري وسلة جانبية وتنبيه إضافة.
export function Nav() {
  const s = useStore()
  const [menu, setMenu] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [bagOpen, setBagOpen] = useState(false)
  const [q, setQ] = useState('')
  const [lang, changeLang] = useLang()
  const n = cartCount(s)
  const { segments } = useRoute()
  const route = segments[0] || 'home'
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { document.body.dataset.route = route }, [route])
  useEffect(() => { if (searchOpen) setTimeout(() => inputRef.current?.focus(), 60) }, [searchOpen])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setSearchOpen(false); setBagOpen(false); setMenu(false) } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const results = useMemo(() => {
    const nq = q.trim().toLowerCase()
    if (!nq) return []
    const patches = s.patches.filter((p) => 'patch'.includes(nq) || 'باتش'.includes(nq) || p.name.toLowerCase().includes(nq) || t(p.name, 'en').toLowerCase().includes(nq))
      .slice(0, 6).map((p) => ({ id: p.id, name: p.name, price: p.price, art: p.art }))
    const cases = s.colors.filter((c) => c.name.toLowerCase().includes(nq) || 'case'.includes(nq))
      .slice(0, 3).map((c) => ({ id: c.id, name: `كفر ${c.name}`, price: c.price, art: null }))
    return [...cases, ...patches].slice(0, 8)
  }, [q, s.patches, s.colors])

  const activeKey = route === 'cases' || route === 'p' ? 'cases'
    : route === 'collections' || route === 'patches' ? 'collections'
    : segments[1] === 'contact-us' ? 'contact'
    : segments[1] === 'about-us-1' ? 'about' : ''

  const drawer = (
    <Sheet open={menu} onClose={() => setMenu(false)} side>
      <div className="menu-sheet" style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
        <button className="menu-x" onClick={() => setMenu(false)} aria-label="إغلاق">{Ico.x}</button>
        <form className="menu-search" onSubmit={(e) => { e.preventDefault(); setMenu(false); setSearchOpen(true) }}>
          <input placeholder={t('ابحث', lang)} aria-label="ابحث" readOnly onFocus={() => { setMenu(false); setSearchOpen(true) }} />
          <button type="submit">{t('ابحث', lang)}</button>
        </form>
        <ul className="menu-big" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {MENU_BIG.map(([href, label]) => (
            <li key={href + label}><a href={href} onClick={() => setMenu(false)}>{t(label, lang)}</a></li>
          ))}
        </ul>
        <ul className="menu-small" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {MENU_SMALL.map(([href, label]) => (
            <li key={href + label}><a href={href} onClick={() => setMenu(false)}>{t(label, lang)}</a></li>
          ))}
        </ul>
      </div>
    </Sheet>
  )

  return (
    <>
      <header className="nav nav-theme">
        <div className="nav-theme-bar">
          <div className="nav-theme-side">
            <button className="nav-ico" onClick={() => setMenu(true)} aria-label={t('القائمة', lang)}>{Ico.menu}</button>
            <button className="nav-lang nav-lang-side" onClick={() => changeLang(lang === 'ar' ? 'en' : 'ar')}>{lang === 'ar' ? 'English' : 'العربية'}</button>
          </div>
          <a className="nav-logo" href="#/" aria-label="غلاف — الرئيسية">{t('غلاف', lang)}</a>
          <div className="nav-theme-side nav-theme-end">
            <button className="nav-ico" onClick={() => setSearchOpen(true)} aria-label={t('بحث', lang)}>{Ico.search}</button>
            <a className="nav-ico" href="#/account" aria-label={t('حسابي', lang)}>{Ico.account}</a>
            <button className="nav-ico nav-ico-bag" onClick={() => setBagOpen(true)} aria-label={t('السلة', lang)}>
              {Ico.bag}
              {n > 0 && <span className="nav-badge">{n}</span>}
            </button>
          </div>
        </div>
        <nav className="nav-row" aria-label="التنقل">
          {NAV_ROW.map(([href, label, key]) => (
            <a key={key} href={href} className={activeKey === key ? 'on' : ''}>{t(label, lang)}</a>
          ))}
        </nav>
      </header>
      {drawer}

      {searchOpen && (
        <div className="search-overlay" role="dialog" aria-label={t('ابحث في المتجر', lang)}>
          <button className="search-scrim" aria-label="إغلاق" onClick={() => setSearchOpen(false)} />
          <div className="search-panel">
            <form className="search-form" onSubmit={(e) => { e.preventDefault(); setSearchOpen(false); location.hash = `#/search?q=${encodeURIComponent(q)}` }}>
              <span className="search-ico">{Ico.search}</span>
              <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('ابحث في المتجر', lang)} aria-label={t('ابحث في المتجر', lang)} />
              <button type="button" className="search-x" onClick={() => setSearchOpen(false)} aria-label="إغلاق">{Ico.x}</button>
            </form>
            {!q && (
              <div className="search-popular">
                <p>{t('شائع الآن', lang)}</p>
                <div>
                  {['كفر', 'صقر', 'قهوة', 'فلسطين', 'باتش'].map((w) => (
                    <button key={w} onClick={() => setQ(w)}>{t(w, lang)}</button>
                  ))}
                </div>
              </div>
            )}
            {q && (
              <div className="search-results">
                <p>{t('نتائج سريعة', lang)}</p>
                {results.length === 0 && <p className="search-none">{t('ما لقينا شي بهالاسم.', lang)}</p>}
                {results.map((r) => (
                  <a key={r.id} href={`#/p/${r.id}`} onClick={() => setSearchOpen(false)}>
                    <span className="search-thumb">{r.art ? <PatchSVG art={r.art} /> : <span className="search-case" />}</span>
                    <span className="search-name">{t(r.name, lang)}</span>
                    <span className="search-price">{money(r.price)}</span>
                  </a>
                ))}
                <button className="search-all" onClick={() => { setSearchOpen(false); location.hash = `#/search?q=${encodeURIComponent(q)}` }}>
                  {t('عرض كل النتائج', lang)}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <BagDrawer open={bagOpen} onClose={() => setBagOpen(false)} />
      <AddedToast onViewBag={() => setBagOpen(true)} />
    </>
  )
}
