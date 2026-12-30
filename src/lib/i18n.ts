import { useEffect, useState } from 'react'
import { DICT } from './dict'

export type Lang = 'ar' | 'en'
const KEY = 'ghilaf.lang'
const subs = new Set<(l: Lang) => void>()

export function getLang(): Lang {
  try {
    const v = localStorage.getItem(KEY)
    if (v === 'en' || v === 'ar') return v
  } catch { /* ignore */ }
  return 'en'
}

export function t(ar: string, lang: Lang): string {
  if (lang === 'ar') return ar
  return DICT[ar] ?? ar
}

// أسماء منتجات مركّبة بتنبنى بالعربي وقت الإضافة («كفر زيتي — iPhone 17 Pro Max»)
// فالترجمة لازم تفكّكها، مش بحث حرفي بالقاموس
export function translateName(name: string, lang: Lang): string {
  if (!name) return name
  if (lang === 'ar') {
    const m = name.match(/^(.+?) case( — .+)?$/)
    if (m) {
      const ar = Object.keys(DICT).find((k) => DICT[k] === m[1])
      if (ar) return `كفر ${ar}${m[2] || ''}`
    }
    return name
  }
  let out = DICT[name] ?? name
  out = out.replace(/الكفر (.+?) \+ باتشات (.+)$/, (_, c, p) => `Case ${DICT[c] ?? c} + patches ${DICT[p] ?? p}`)
  out = out.replace(/^كفر (.+?)(?= —| ·| \+|$)/, (_, c) => `Case ${DICT[c] ?? c}`)
  out = out.replace(/^باتش (.+?)(?= —| ·| \+|$)/, (_, p) => `Patch ${DICT[p] ?? p}`)
  out = out.replace(/(\d+) باتش/g, '$1 patches').replace(/(\d+) كفر/g, '$1 cases')
  // أي كلمة عربية باقية معروفة بالقاموس (أسماء باتشات/ألوان)
  out = out.replace(/[\u0600-\u06FF]+/g, (w) => DICT[w] ?? w)
  return out
}

export function setLang(l: Lang) {
  try { localStorage.setItem(KEY, l) } catch { /* ignore */ }
  applyDom(l)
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

/* ---------- الترجمة على مستوى الصفحة ----------
   الموقع مكتوب بالعربي، فبنجمع كل نص/عنوان بالقاموس وبنبدّله إنجليزي افتراضياً.
   العربي محفوظ بالذاكرة فيرجّع زي ما كان لما المستخدم يضغط «العربية». */

const ATTRS = ['placeholder', 'aria-label', 'title', 'alt']
const origText = new WeakMap<Node, string>()
const lastWrite = new WeakMap<Node, string>()
const origAttr = new WeakMap<Element, Record<string, string>>()
let applying = false

const DIGITS: Record<string, string> = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' }
function latinDigits(s: string) {
  return s.replace(/[٠-٩]/g, (d) => DIGITS[d] ?? d)
}

// أنماط متغيّرة (أسماء منتجات وأرقام) ما بتنحفظ بالقاموس
const RULES: [RegExp, string][] = [
  [/^كفر (.+)$/, 'Case $1'],
  [/^الكفر (.+) \+ باتشات (.+)$/, 'Case $1 + patches $2'],
  [/^\+ (\d+) باتش$/, '+ $1 patches'],
  [/^(\d+) باتش$/, '$1 patches'],
  [/^(\d+) كفر$/, '$1 cases'],
  [/^موبايلك: (.+)$/, 'Your phone: $1'],
  [/^انضاف: (.+)$/, 'Added: $1'],
  [/^الاسم: (.+)$/, 'Name: $1'],
  [/^الموبايل: (.+)$/, 'Mobile: $1'],
  [/^العنوان: (.+)$/, 'Address: $1'],
  [/^المنطقة: (.+)$/, 'Zone: $1'],
  [/^الدفع: (.+)$/, 'Payment: $1'],
  [/^الطلب #(.+)$/, 'Order #$1'],
  [/^أكّد الطلب — (.+)$/, 'Confirm order — $1'],
  [/^أكد الطلب — (.+)$/, 'Confirm order — $1'],
  [/^السلة، (\d+) عنصر$/, 'Bag, $1 items'],
]

function rule(s: string): string | undefined {
  // قواعد الأنماط للعناوين القصيرة بس — الفقرات ما بتنلمس
  if (s.length > 42) return undefined
  // «كفر خمري» ← اسم اللون لازم يكون معروف بالقاموس
  const c = s.match(/^كفر (.+)$/)
  if (c && DICT[c[1]]) return 'Case ' + DICT[c[1]]
  for (const [re, to] of RULES) {
    if (re.test(s)) return s.replace(re, to)
  }
  return undefined
}

function translateTextNode(n: Node) {
  const cur = n.nodeValue ?? ''
  if (lastWrite.get(n) !== cur) origText.set(n, cur)
  const src = origText.get(n) ?? cur
  const trimmed = src.trim()
  if (!trimmed) return
  let out = DICT[trimmed] ?? rule(trimmed)
  if (out === undefined) {
    // أرقام عربية داخل نص مش بالقاموس
    out = latinDigits(src)
    if (out === src) return
  } else {
    out = src.replace(trimmed, out)
  }
  if (cur !== out) {
    lastWrite.set(n, out)
    n.nodeValue = out
  }
}

function restoreTextNode(n: Node) {
  const o = origText.get(n)
  if (o !== undefined && n.nodeValue !== o) {
    lastWrite.set(n, o)
    n.nodeValue = o
  }
}

function translateAttrs(el: Element, lang: Lang) {
  let store = origAttr.get(el)
  for (const a of ATTRS) {
    const v = el.getAttribute(a)
    if (v === null) continue
    if (lang === 'en') {
      const trimmed = v.trim()
      const mapped = DICT[trimmed] ?? rule(trimmed)
      const out = mapped !== undefined ? v.replace(trimmed, mapped) : latinDigits(v)
      if (out === v) continue
      if (!store) { store = {}; origAttr.set(el, store) }
      if (store[a] === undefined) store[a] = v
      if (el.getAttribute(a) !== out) el.setAttribute(a, out)
    } else if (store && store[a] !== undefined) {
      if (el.getAttribute(a) !== store[a]) el.setAttribute(a, store[a])
    }
  }
}

function walk(lang: Lang) {
  if (typeof document === 'undefined' || !document.body) return
  applying = true
  try {
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
    let n: Node | null = tw.currentNode
    while (n) {
      if (n.nodeType === 3) {
        const p = (n.parentNode as Element | null)?.nodeName
        if (p !== 'SCRIPT' && p !== 'STYLE') lang === 'en' ? translateTextNode(n) : restoreTextNode(n)
      } else if (n.nodeType === 1) {
        translateAttrs(n as Element, lang)
      }
      n = tw.nextNode()
    }
  } finally {
    applying = false
  }
}

export function applyDom(lang: Lang) {
  if (typeof document === 'undefined') return
  document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr')
  document.documentElement.setAttribute('lang', lang)
  walk(lang)
  if (lang === 'en' && document.title) {
    const d = DICT[document.title.trim()]
    if (d) document.title = d
  }
}

let observed = false
export function startLangObserver() {
  if (observed || typeof document === 'undefined') return
  observed = true
  const lang = getLang()
  applyDom(lang)
  if (lang !== 'en') return
  const mo = new MutationObserver(() => {
    if (applying || getLang() !== 'en') return
    walk('en')
  })
  mo.observe(document.body, { childList: true, subtree: true, characterData: true })
}
