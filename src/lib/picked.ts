// الباتشات المختارة على الكفر — مشتركة بين المسرح والبورد
const KEY = 'ghilaf.picked'

export function getPicked(): string[] {
  try {
    const raw = sessionStorage.getItem(KEY)
    const v = raw ? JSON.parse(raw) : []
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function setPicked(ids: string[]) {
  try { sessionStorage.setItem(KEY, JSON.stringify(ids)) } catch { /* ignore */ }
}
