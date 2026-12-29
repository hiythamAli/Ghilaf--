import { t, useLang } from '../lib/i18n'
import { cartCount, useStore } from '../lib/store'

// شل الرئيسية: شريط بسيط متل الأصل — اللوجو يسار، وعلى اليمين: القائمة / السلة / اللغة
export function NavHome({ onMenu }: { onMenu: () => void }) {
  const s = useStore()
  const [lang, changeLang] = useLang()
  const n = cartCount(s)
  return (
    <header className="nav nav-home nav-min">
      <a className="logo" href="#/" aria-label="غلاف — الرئيسية">غلاف</a>
      <div className="nav-min-right">
        <button onClick={onMenu}>{t('القائمة', lang)}</button>
        <a href="#/cart">{n > 0 ? `${t('السلة', lang)} (${n})` : t('السلة', lang)}</a>
        <button onClick={() => changeLang(lang === 'ar' ? 'en' : 'ar')}>{lang === 'ar' ? 'العربية' : 'English'}</button>
      </div>
    </header>
  )
}
