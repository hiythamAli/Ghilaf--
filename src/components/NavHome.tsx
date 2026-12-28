import { t, useLang } from '../lib/i18n'
import { cartCount, useStore } from '../lib/store'

// شل الرئيسية: بار بسيط فوق المحتوى — لوجو + سؤال بالنص + روابط
export function NavHome({ onMenu }: { onMenu: () => void }) {
  const s = useStore()
  const [lang, changeLang] = useLang()
  const n = cartCount(s)
  return (
    <header className="navhome">
      <a className="navhome-logo" href="#/">غلاف</a>
      <p className="navhome-ask">{t('أي آيفون عندك؟', lang)}</p>
      <nav className="navhome-links" aria-label="التنقل">
        <a href="#/patches">{t('الباتشات', lang)}</a>
        <a href="#/models">{t('الكفرات', lang)}</a>
        <button onClick={onMenu}>{t('القائمة', lang)}</button>
        <a href="#/cart">{t('السلة', lang)} ({n})</a>
        <button className="navhome-lang" onClick={() => changeLang(lang === 'ar' ? 'en' : 'ar')}>
          {lang === 'ar' ? 'English' : 'العربية'}
        </button>
      </nav>
    </header>
  )
}
