import { useState } from 'react'
import { navigate } from '../lib/router'
import { cartCount, useStore } from '../lib/store'
import { Sheet } from './Sheet'
import { t, useLang } from '../lib/i18n'

export function Nav() {
  const s = useStore()
  const [menu, setMenu] = useState(false)
  const [lang, changeLang] = useLang()
  const n = cartCount(s)
  return (
    <>
      <div className="announce">{s.settings.announcement}</div>
      <header className="nav">
        <a className="logo" href="#/" aria-label="غلاف — الرئيسية">
          غلاف<span className="logo-dot">.</span>
        </a>
        <nav className="nav-links" aria-label="التنقل">
          <a href="#/cases">{t('الكفرات', lang)}</a>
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

      <Sheet open={menu} onClose={() => setMenu(false)} title="القائمة" side>
        <ul className="menu-list">
          {[
            ['#/', 'الرئيسية'],
            ['#/cases', 'الكفرات'],
            ['#/patches', 'الباتشات'],
            ['#/search', 'ابحث عن موبايلك'],
            ['#/pages/about', 'من نحن'],
            ['#/pages/shipping', 'التوصيل'],
            ['#/pages/returns', 'الاستبدال والإرجاع'],
            ['#/pages/faq', 'أسئلة متكررة'],
            ['#/pages/contact', 'تواصل معنا'],
            ['#/admin', 'لوحة التاجر'],
          ].map(([href, label]) => (
            <li key={href}>
              <a href={href} onClick={() => setMenu(false)}>{label}</a>
            </li>
          ))}
        </ul>
        <div className="menu-foot">
          <p className="muted">توصيل لكل مناطق غزة · دفع عند الاستلام</p>
          <button className="btn ghost" onClick={() => { setMenu(false); navigate('/search') }}>ابحث عن موبايلك</button>
        </div>
      </Sheet>
    </>
  )
}
