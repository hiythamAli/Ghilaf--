import { useState } from 'react'
import { cartCount, useStore } from '../lib/store'
import { Sheet } from './Sheet'
import { t, useLang } from '../lib/i18n'
import { useRoute } from '../lib/router'
import { NavHome } from './NavHome'

const MENU_BIG: [string, string][] = [
  ['#/patches', 'الباتشات'],
  ['#/models', 'الكفرات'],
  ['#/pages/contact-us', 'تواصل معنا'],
  ['#/pages/about-us-1', 'من نحن'],
]
const MENU_SMALL: [string, string][] = [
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

export function Nav() {
  const s = useStore()
  const [menu, setMenu] = useState(false)
  const [lang, changeLang] = useLang()
  const n = cartCount(s)
  const { segments } = useRoute()
  const isHome = segments.length === 0 || segments[0] === 'models' || segments[0] === 'stage'

  const drawer = (
    <Sheet open={menu} onClose={() => setMenu(false)} side>
      <div className="menu-sheet" style={{ direction: 'rtl' }}>
        <form className="menu-search" onSubmit={(e) => { e.preventDefault(); setMenu(false); location.hash = '#/search' }}>
          <input placeholder={t('ابحث', lang)} aria-label="ابحث" />
          <button type="submit">{t('ابحث', lang)}</button>
        </form>
        <ul className="menu-big" style={{ listStyle: 'none', padding: 0, margin: 0, textAlign: 'right' }}>
          {MENU_BIG.map(([href, label]) => (
            <li key={href + label}><a href={href} onClick={() => setMenu(false)}>{label}</a></li>
          ))}
        </ul>
        <ul className="menu-small" style={{ listStyle: 'none', padding: 0, margin: 0, textAlign: 'right' }}>
          {MENU_SMALL.map(([href, label]) => (
            <li key={href + label}><a href={href} onClick={() => setMenu(false)}>{label}</a></li>
          ))}
        </ul>
      </div>
    </Sheet>
  )

  if (isHome) return (<><NavHome onMenu={() => setMenu(true)} />{drawer}</>)

  return (
    <>
      <div className="announce">{s.settings.announcement}</div>
      <header className="nav">
        <a className="logo" href="#/" aria-label="غلاف — الرئيسية">
          غلاف<span className="logo-dot">.</span>
        </a>
        <nav className="nav-links" aria-label="التنقل">
          <a href="#/models">{t('الكفرات', lang)}</a>
          <a href="#/patches">{t('الباتشات', lang)}</a>
          <a href="#/search">{t('شو موبايلك؟', lang)}</a>
          <button onClick={() => setMenu(true)}>{t('القائمة', lang)}</button>
        </nav>
        <button className="menu-btn" onClick={() => setMenu(true)} aria-label="القائمة">
          <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d="M2 5h14M2 9h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" /></svg>
        </button>
        <button className="lang-toggle" onClick={() => changeLang(lang === 'ar' ? 'en' : 'ar')} aria-label="تغيير اللغة">
          {lang === 'ar' ? 'English' : 'العربية'}
        </button>
        <a className="bag" href="#/cart" aria-label={`السلة، ${n} عنصر`}>
          <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
            <path d="M2.6 5.8h12.8l-.9 10.7h-11zM6 5.8V4.6a3 3 0 0 1 6 0v1.2" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
          <span>{n > 0 ? `${t('السلة', lang)} (${n})` : t('السلة', lang)}</span>
        </a>
      </header>
      {drawer}
    </>
  )
}
