import { getLang } from './i18n'
// الشيكل: بالعربي بعد الرقم، بالإنجليزي قبله متل الأصل
export const money = (n: number) => (getLang() === 'ar' ? `${n} ₪` : `₪${n}`)

export const arabicCount = (n: number) => new Intl.NumberFormat('ar-EG').format(n)

export function norm(s: string) {
  return s
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[\u064B-\u0652]/g, '')
    .replace(/[^\w\u0600-\u06FF0-9+ ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export const uid = (p = 'id') => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export function timeAr(iso: string) {
  const d = new Date(iso)
  return d.toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}
