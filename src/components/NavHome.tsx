import { t, useLang } from '../lib/i18n'
import { cartCount, useStore } from '../lib/store'

// شل الرئيسية: نفس شل باقي الصفحات بدون شريط الإعلان — متل الأصل (لوجو + روابط على اليمين)
export function NavHome({ onMenu }: { onMenu: () => void }) {
  const s = useStore()
  const [lang, changeLang] = useLang()
  const n = cartCount(s)
  return (
    <header className="nav nav-home">
      <a className="logo" href="#/" aria-label="غلاف — الرئيسية">
        غلاف<span className="logo-dot">.</span>
      </a>
      <nav className="nav-links" aria-label="التنقل">
        <a href="#/patches">{t('الباتشات', lang)}</a>
        <a href="#/models">{t('الكفرات', lang)}</a>
        <button onClick={onMenu}>{t('القائمة', lang)}</button>
      </nav>
      <button className="menu-btn" onClick={onMenu} aria-label="القائمة">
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
  )
}
