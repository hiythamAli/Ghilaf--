import { useEffect, useState } from 'react'
import { cartCount, useStore } from '../lib/store'
import { Sheet } from './Sheet'
import { t, useLang } from '../lib/i18n'
import { useRoute } from '../lib/router'

export const MENU_BIG: [string, string][] = [
  ['#/patches', 'الباتشات'],
  ['#/cases', 'الكفرات'],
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
  ['#/admin', 'حسابي'],
]

// هيدر متل الأصل: اللوجو يسار، ويمين: Menu / Bag (n) / العربية — نص بدون أيقونات
export function Nav() {
  const s = useStore()
  const [menu, setMenu] = useState(false)
  const [lang, changeLang] = useLang()
  const n = cartCount(s)
  const { segments } = useRoute()
  const route = segments[0] || 'home'

  useEffect(() => { document.body.dataset.route = route }, [route])

  const drawer = (
    <Sheet open={menu} onClose={() => setMenu(false)} side>
      <div className="menu-sheet" style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
        <button className="menu-x" onClick={() => setMenu(false)} aria-label="إغلاق">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" /></svg>
        </button>
        <form className="menu-search" onSubmit={(e) => { e.preventDefault(); setMenu(false); location.hash = '#/search' }}>
          <input placeholder={t('ابحث', lang)} aria-label="ابحث" />
          <button type="submit">{t('ابحث', lang)}</button>
        </form>
        <ul className="menu-big" style={{ listStyle: 'none', padding: 0, margin: 0, textAlign: lang === 'ar' ? 'right' : 'left' }}>
          {MENU_BIG.map(([href, label]) => (
            <li key={href + label}><a href={href} onClick={() => setMenu(false)}>{t(label, lang)}</a></li>
          ))}
        </ul>
        <ul className="menu-small" style={{ listStyle: 'none', padding: 0, margin: 0, textAlign: lang === 'ar' ? 'right' : 'left' }}>
          {MENU_SMALL.map(([href, label]) => (
            <li key={href + label}><a href={href} onClick={() => setMenu(false)}>{t(label, lang)}</a></li>
          ))}
        </ul>
      </div>
    </Sheet>
  )

  if (route === 'cart') {
    return (
      <>
        <header className="nav nav-icons">
          <button className="nav-ico" onClick={() => setMenu(true)} aria-label={t('القائمة', lang)}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
          <button className="nav-ico" onClick={() => (location.hash = '#/search')} aria-label={t('بحث', lang)}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="6" /><path d="M16 16l4 4" /></svg>
          </button>
          <a className="nav-logo nav-logo-mid" href="#/" aria-label="غلاف — الرئيسية">{t('غلاف', lang)}</a>
          <a className="nav-ico nav-ico-bag" href="#/cart" aria-label={t('السلة', lang)}>
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 7h16l-1.3 13H5.3z" /><path d="M8.5 7V5.4a3.5 3.5 0 0 1 7 0V7" /></svg>
            {n > 0 && <span className="nav-badge">{n}</span>}
          </a>
        </header>
        {drawer}
      </>
    )
  }

  return (
    <>
      <header className={"nav" + (route === 'models' ? ' nav-over' : '')}>
        <div className="nav-compact">
          <button className="nav-ico" onClick={() => setMenu(true)} aria-label={t('القائمة', lang)}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
          <button className="nav-ico" onClick={() => (location.hash = '#/search')} aria-label={t('بحث', lang)}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="6" /><path d="M16 16l4 4" /></svg>
          </button>
          <a className="nav-logo nav-logo-mid" href="#/" aria-label="غلاف — الرئيسية">{t('غلاف', lang)}</a>
          <a className="nav-ico nav-ico-bag" href="#/cart" aria-label={t('السلة', lang)}>
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 7h16l-1.3 13H5.3z" /><path d="M8.5 7V5.4a3.5 3.5 0 0 1 7 0V7" /></svg>
            {n > 0 && <span className="nav-badge">{n}</span>}
          </a>
        </div>
        <a className="nav-logo nav-logo-full" href="#/" aria-label="غلاف — الرئيسية">{t('غلاف', lang)}</a>
        <div className="nav-right">
          {route === 'build'
            ? <button className="nav-link" onClick={() => window.dispatchEvent(new Event('gh-which'))}>{t('كل الآيفونات', lang)}</button>
            : (
              <>
                <a className="nav-link" href="#/patches">{t('الباتشات', lang)}</a>
                <a className="nav-link" href="#/cases">{t('الكفرات', lang)}</a>
              </>
            )}
          <button className="nav-link" onClick={() => setMenu(true)}>{t('القائمة', lang)}</button>
          <a className="nav-link" href="#/cart">{t('السلة', lang)} ({n})</a>
          <button className="nav-link nav-lang" onClick={() => changeLang(lang === 'ar' ? 'en' : 'ar')}>{lang === 'ar' ? 'English' : 'العربية'}</button>
        </div>
      </header>
      {drawer}
    </>
  )
}
