import { useEffect, useState } from 'react'

export type Lang = 'ar' | 'en'
const KEY = 'ghilaf.lang'
const subs = new Set<(l: Lang) => void>()

export function getLang(): Lang {
  try {
    const v = localStorage.getItem(KEY)
    if (v === 'en' || v === 'ar') return v
  } catch { /* ignore */ }
  return 'ar'
}

export function setLang(l: Lang) {
  try { localStorage.setItem(KEY, l) } catch { /* ignore */ }
  document.documentElement.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr')
  document.documentElement.setAttribute('lang', l)
  subs.forEach((f) => f(l))
}

export function useLang(): [Lang, (l: Lang) => void] {
  const [l, setL] = useState<Lang>(getLang)
  useEffect(() => {
    const f = (v: Lang) => setL(v)
    subs.add(f)
    return () => { subs.delete(f) }
  }, [])
  return [l, setLang]
}

const DICT: Record<string, [string, string]> = {
  'كفرات موبايل': ['كفرات موبايل', 'Phone Cases'],
  'تميّز أكثر': ['تميّز أكثر', 'Stand Out More'],
  'تسوّق الكفرات': ['تسوّق الكفرات', 'Shop Cases'],
  'باتشات غلاف': ['باتشات غلاف', 'Ghilaf Patches'],
  'احكِ قصتك': ['احكِ قصتك', 'Stick your Story'],
  'تسوّق الباتشات': ['تسوّق الباتشات', 'Shop Patches'],
  'الكفرات': ['الكفرات', 'Cases'],
  'الباتشات': ['الباتشات', 'Patches'],
  'شو موبايلك؟': ['شو موبايلك؟', 'Find your phone'],
  'القائمة': ['القائمة', 'Menu'],
  'السلة': ['السلة', 'Bag'],
}

export function t(ar: string, lang: Lang): string {
  const e = DICT[ar]
  return e ? e[lang === 'ar' ? 0 : 1] : ar
}
