import { useEffect, useState } from 'react'
import { cartCount, useStore } from '../lib/store'
import { Sheet } from './Sheet'
import { t, useLang } from '../lib/i18n'
import { useRoute } from '../lib/router'

export const MENU_BIG: [string, string][] = [
  ['#/patches', 'الباتشات'],
  ['#/models', 'الكفرات'],
  ['#/pages/contact-us', 'تواصل معنا'],
  ['#/pages/about-us-1', 'من نحن'],
]
export const MENU_SMALL: [string, string][] = [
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

function Icon({ name }: { name: 'menu' | 'search' | 'bag' | 'user' | 'home' | 'grid' }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  if (name === 'home') return <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V20H4z" {...common} /></svg>
  if (name === 'grid') return <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.2" {...common} /><rect x="13.5" y="3.5" width="7" height="7" rx="1.2" {...common} /><rect x="3.5" y="13.5" width="7" height="7" rx="1.2" {...common} /><rect x="13.5" y="13.5" width="7" height="7" rx="1.2" {...common} /></svg>
  if (name === 'menu') return <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" {...common} /></svg>
  if (name === 'search') return <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" {...common} /><path d="m15.5 15.5 4.5 4.5" {...common} /></svg>
  if (name === 'user') return <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6" {...common} /><path d="M5 20c1.6-3.6 4-5.4 7-5.4s5.4 1.8 7 5.4" {...common} /></svg>
  return <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path d="M4 7h16l-1.3 13H5.3z" {...common} /><path d="M9 7V5.4a3 3 0 0 1 6 0V7" {...common} /></svg>
}

export function Nav() {
  const [hash, setHash] = useState(() => (typeof location !== 'undefined' ? location.hash : ''))
  useEffect(() => { const on = () => setHash(location.hash); addEventListener('hashchange', on); return () => removeEventListener('hashchange', on) }, [])
  const hideAnnounce = /^#\/(build|cart)/.test(hash)
  const s = useStore()
  const [menu, setMenu] = useState(false)
  const [lang, changeLang] = useLang()
  const n = cartCount(s)
  const { segments } = useRoute()
  const [msg, setMsg] = useState(0)
  const lines = (s.settings.announcement || '').split('·').map((x) => x.trim()).filter(Boolean)
  useEffect(() => {
    if (lines.length < 2) return
    const id = setInterval(() => setMsg((m) => (m + 1) % lines.length), 4200)
    return () => clearInterval(id)
  }, [lines.length])

  const active = segments[0] === 'cases' || segments[0] === 'p' ? 'cases' : segments[0] === 'patches' ? 'patches' : ''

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

  return (
    <>
      {lines.length > 0 && !hideAnnounce && (
        <div className="announce">
          <button className="announce-arrow" onClick={() => setMsg((m) => (m - 1 + lines.length) % lines.length)} aria-label="السابق">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
          <p key={msg} className="announce-line">{lines[msg]}</p>
          <button className="announce-arrow" onClick={() => setMsg((m) => (m + 1) % lines.length)} aria-label="التالي">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
        </div>
      )}

      <header className="nav">
        <div className="nav-left">
          <button className="nav-icon" onClick={() => setMenu(true)} aria-label="القائمة"><Icon name="menu" /></button>
          <button className="nav-icon nav-icon-search" onClick={() => { location.hash = '#/search' }} aria-label="ابحث"><Icon name="search" /></button>
          <button className="nav-lang" onClick={() => changeLang(lang === 'ar' ? 'en' : 'ar')}>{lang === 'ar' ? 'العربية' : 'English'}</button>
        </div>
        <a className="nav-logo" href="#/" aria-label="غلاف — الرئيسية">غلاف<span className="logo-dot">.</span></a>
        <div className="nav-right">
          <form className="nav-search" onSubmit={(e) => { e.preventDefault(); const v = (new FormData(e.currentTarget).get('q') || '').toString().trim(); location.hash = v ? `#/search?q=${encodeURIComponent(v)}` : '#/search' }}>
            <input name="q" placeholder={t('ابحث', lang)} aria-label="ابحث" />
          </form>
          <button className="nav-icon nav-icon-user" onClick={() => { location.hash = '#/admin' }} aria-label="حسابي"><Icon name="user" /></button>
          <a className="nav-icon nav-bag" href="#/cart" aria-label={`السلة، ${n} عنصر`}>
            <Icon name="bag" />
            {n > 0 && <span className="nav-bag-n">{n}</span>}
          </a>
        </div>
      </header>

      <nav className="nav-row" aria-label="التنقل">
        <a href="#/" className={active === '' ? 'on' : ''}>{t('الرئيسية', lang)}</a>
        <a href="#/patches" className={active === 'patches' ? 'on' : ''}>{t('الباتشات', lang)}</a>
        <a href="#/cases" className={active === 'cases' ? 'on' : ''}>{t('الكفرات', lang)}</a>
        <a href="#/pages/contact-us">{t('تواصل معنا', lang)}</a>
        <a href="#/pages/about-us-1">{t('من نحن', lang)}</a>
      </nav>
      <nav className="tabbar" aria-label="التنقل السريع">
        <a href="#/"><Icon name="home" /><span>{t('الرئيسية', lang)}</span></a>
        <button type="button" onClick={() => setMenu(true)}><Icon name="menu" /><span>{t('القائمة', lang)}</span></button>
        <a href="#/search"><Icon name="search" /><span>{t('ابحث', lang)}</span></a>
        <a href="#/cases"><Icon name="grid" /><span>{t('تسوّق', lang)}</span></a>
        <a href="#/cart"><Icon name="bag" /><span>{t('السلة', lang)}</span></a>
        <a href="#/admin"><Icon name="user" /><span>{t('حسابي', lang)}</span></a>
      </nav>
      {drawer}
    </>
  )
}
