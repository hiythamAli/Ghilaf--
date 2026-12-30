import { useState } from 'react'
import { t, useLang } from '../lib/i18n'
import { cartCount, useStore } from '../lib/store'
import { Sheet } from './Sheet'
import { MENU_BIG, MENU_SMALL, BagDrawer, AddedToast } from './Nav'

// شل الرئيسية: شريط بسيط متل الأصل — اللوجو يسار، وعلى اليمين: القائمة / السلة / اللغة
export function NavHome(_props: { onMenu?: () => void }) {
  const s = useStore()
  const [lang, changeLang] = useLang()
  const [menu, setMenu] = useState(false)
  const [bagOpen, setBagOpen] = useState(false)
  const n = cartCount(s)
  return (
    <>
      <header className="nav nav-home nav-min">
        <a className="logo" href="#/" aria-label="غلاف — الرئيسية">غلاف</a>
        <div className="nav-min-right">
          <a className="nav-hide-s" href="#/collections/shop-patches">{t('الباتشات', lang)}</a>
          <a className="nav-hide-s" href="#/collections/f">{t('الكفرات', lang)}</a>
          <button onClick={() => setMenu(true)}>{t('القائمة', lang)}</button>
          <button onClick={() => setBagOpen(true)}>{`${t('السلة', lang)} (${n})`}</button>
          <button onClick={() => changeLang(lang === 'ar' ? 'en' : 'ar')}>{lang === 'ar' ? 'English' : 'العربية'}</button>
        </div>
      </header>
      <BagDrawer open={bagOpen} onClose={() => setBagOpen(false)} />
      <AddedToast onViewBag={() => setBagOpen(true)} />
      <Sheet open={menu} onClose={() => setMenu(false)} side>
        <div className="menu-sheet" style={{ direction: 'rtl' }}>
          <button className="menu-x" onClick={() => setMenu(false)} aria-label="إغلاق">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" /></svg>
          </button>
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
    </>
  )
}
