// حسابات غلاف — Supabase جاهز، وبدون مفاتيح بيشتغل محليًا (localStorage)
// التفعيل: حط VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY بملف .env (شوف SUPABASE.md)
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js'

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {}
export const SUPABASE_URL = env.VITE_SUPABASE_URL || ''
export const SUPABASE_ANON_KEY = env.VITE_SUPABASE_ANON_KEY || ''
export const supabaseReady = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)

let client: SupabaseClient | null = null
export function supabase(): SupabaseClient | null {
  if (!supabaseReady) return null
  if (!client) client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  return client
}

export type Account = { id: string; email: string; name: string; mode: 'supabase' | 'local' }

// ── الوضع المحلي (بدون Supabase): حسابات على نفس الجهاز فقط ──
const ACC_KEY = 'ghilaf.accounts.v1'
const SES_KEY = 'ghilaf.session.v1'
type LocalAcc = { id: string; email: string; name: string; pass: string }
const readAccs = (): LocalAcc[] => { try { return JSON.parse(localStorage.getItem(ACC_KEY) || '[]') } catch { return [] } }
const writeAccs = (a: LocalAcc[]) => { try { localStorage.setItem(ACC_KEY, JSON.stringify(a)) } catch { /* ignore */ } }
// تجزئة بسيطة للوضع المحلي فقط — الحماية الحقيقية عند Supabase
const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return 'h' + h.toString(36) }

export async function currentAccount(): Promise<Account | null> {
  const sb = supabase()
  if (sb) {
    const { data } = await sb.auth.getUser()
    const u: User | null = data?.user || null
    if (u) return { id: u.id, email: u.email || '', name: (u.user_metadata?.name as string) || '', mode: 'supabase' }
    return null
  }
  try {
    const id = localStorage.getItem(SES_KEY)
    const acc = readAccs().find((a) => a.id === id)
    return acc ? { id: acc.id, email: acc.email, name: acc.name, mode: 'local' } : null
  } catch { return null }
}

export async function signUp(name: string, email: string, password: string): Promise<{ account?: Account; error?: string; confirm?: boolean }> {
  const sb = supabase()
  if (sb) {
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: { name } } })
    if (error) return { error: error.message }
    if (data.user && !data.session) return { confirm: true }
    return { account: data.user ? { id: data.user.id, email, name, mode: 'supabase' } : undefined }
  }
  const accs = readAccs()
  if (accs.some((a) => a.email === email.toLowerCase())) return { error: 'هذا البريد مسجّل من قبل — جرّب تسجيل الدخول' }
  const acc: LocalAcc = { id: 'local-' + Date.now().toString(36), email: email.toLowerCase(), name, pass: hash(password) }
  writeAccs([...accs, acc])
  try { localStorage.setItem(SES_KEY, acc.id) } catch { /* ignore */ }
  return { account: { id: acc.id, email: acc.email, name, mode: 'local' } }
}

export async function signIn(email: string, password: string): Promise<{ account?: Account; error?: string }> {
  const sb = supabase()
  if (sb) {
    const { data, error } = await sb.auth.signInWithPassword({ email, password })
    if (error) return { error: error.message }
    const u = data.user
    return { account: u ? { id: u.id, email: u.email || email, name: (u.user_metadata?.name as string) || '', mode: 'supabase' } : undefined }
  }
  const acc = readAccs().find((a) => a.email === email.toLowerCase() && a.pass === hash(password))
  if (!acc) return { error: 'البريد أو كلمة السر غير صحيحة' }
  try { localStorage.setItem(SES_KEY, acc.id) } catch { /* ignore */ }
  return { account: { id: acc.id, email: acc.email, name: acc.name, mode: 'local' } }
}

export async function signOut(): Promise<void> {
  const sb = supabase()
  if (sb) await sb.auth.signOut()
  try { localStorage.removeItem(SES_KEY) } catch { /* ignore */ }
}

// مزامنة اختيارية: حفظ التصميم/الطلب عند Supabase لما الحساب مفعّل (بدون كسر أي فلو)
export async function syncDesign(design: unknown): Promise<void> {
  const sb = supabase(); if (!sb) return
  const { data } = await sb.auth.getUser(); if (!data?.user) return
  await sb.from('designs').insert({ user_id: data.user.id, data: design })
}
export async function syncOrder(order: unknown): Promise<void> {
  const sb = supabase(); if (!sb) return
  const { data } = await sb.auth.getUser(); if (!data?.user) return
  await sb.from('orders').insert({ user_id: data.user.id, data: order })
}

// دخول اجتماعي: Google مفعّل من Supabase Auth > Providers، وApple placeholder لحد ما يتفعّل
export async function signInWithProvider(provider: 'google' | 'apple'): Promise<{ error?: string }> {
  const sb = supabase()
  if (!sb) return { error: 'الدخول بـ ' + (provider === 'google' ? 'Google' : 'Apple') + ' بيشتغل بعد ربط Supabase — حاليًا استخدم البريد وكلمة السر.' }
  const { error } = await sb.auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + location.pathname + '#/account' } })
  return error ? { error: error.message } : {}
}
// مزامنة التاجر ومنتجاته وطلباته (تشتغل بس لما Supabase مربوط، وإلا no-op والمحلي هو الأساس)
export async function syncMerchant(merchant: unknown): Promise<void> {
  const sb = supabase(); if (!sb) return
  const { data } = await sb.auth.getUser(); if (!data?.user) return
  await sb.from('merchants').upsert({ owner_id: data.user.id, data: merchant })
}
export async function syncMerchantItem(item: unknown): Promise<void> {
  const sb = supabase(); if (!sb) return
  const { data } = await sb.auth.getUser(); if (!data?.user) return
  await sb.from('merchant_items').insert({ owner_id: data.user.id, data: item })
}
export async function fetchMerchantOrders(): Promise<unknown[]> {
  const sb = supabase(); if (!sb) return []
  const { data } = await sb.auth.getUser(); if (!data?.user) return []
  const { data: rows } = await sb.from('orders').select('*').eq('merchant_owner_id', data.user.id)
  return rows || []
}
