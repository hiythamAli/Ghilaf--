import { useEffect, useState } from 'react'
import {
  caseColors as seedColors, patches as seedPatches, phoneModels as seedModels,
  store as seedStore, type CaseColor, type Patch, type PhoneModel,
} from '../data/catalog'
import { uid } from './format'
import { demoMerchants, demoPatches } from '../data/demoStores'

export type CartLine = {
  id: string
  kind: 'case' | 'patch'
  refId: string
  name: string
  price: number
  qty: number
  modelId?: string
  modelName?: string
  colorHex?: string
  patchIds?: string[]
  patchNames?: string[]
  patchSrcs?: string[]
  patchPlace?: { src: string; x: number; y: number; w: number; r: number }[]
  merchantId?: string
  merchantSlug?: string
  merchantName?: string
  merchantWhatsapp?: string
}

export type OrderItem = { name: string; price: number; qty: number }

export type Order = {
  id: string
  at: string
  name: string
  phone: string
  zone: string
  zoneName: string
  address: string
  notes: string
  items: OrderItem[]
  subtotal: number
  delivery: number
  total: number
  status: 'new' | 'confirmed' | 'done'
  unsent?: boolean
  merchantId?: string
  merchantSlug?: string
  merchantName?: string
  merchantWhatsapp?: string
  groupId?: string
  plan?: PlanId // باقة البائع وقت الطلب
  commissionRate?: number // نسبة عمولة غلاف (0.08 = ٨٪)
  commission?: number // مبلغ العمولة المخصوم من محفظة البائع
}

// ── باقات البائعين ──
export type PlanId = 'free' | 'pro' | 'business'
export type Plan = { id: PlanId; name: string; latin: string; price: number; commission: number; stickerLimit: number | null; tagline: string; features: string[] }
export const PLANS: Plan[] = [
  { id: 'free', name: 'المجانية', latin: 'Free', price: 0, commission: 0.08, stickerLimit: 15,
    tagline: 'ابدأ بيعك اليوم، بدون ما تدفع شي.',
    features: ['حتى ١٥ ستيكر بمتجرك', 'كفرات وجوالات بلا حد', 'عمولة ٨٪ على المبيعات بس', 'محفظة وطلبات واتساب', 'رابط متجر خاص فيك'] },
  { id: 'pro', name: 'برو', latin: 'Pro', price: 15, commission: 0.04, stickerLimit: null,
    tagline: 'للبائع اللي بدّه يكبر بسرعة.',
    features: ['ستيكرات غير محدودة', 'عمولة ٤٪ بس — النص', 'أول شهر مجانًا', 'ظهور أول بقسم المتاجر', 'كل مزايا المجانية'] },
  { id: 'business', name: 'بزنس', latin: 'Business', price: 39, commission: 0, stickerLimit: null,
    tagline: 'كل ربحك إلك، بدون عمولة نهائيًا.',
    features: ['بدون عمولة — ٠٪', 'ستيكرات غير محدودة', 'صفحة متجر مميزة بشارة ذهبية', 'تقارير مبيعات ومحفظة', 'أولوية بالظهور والدعم'] },
]
export const planById = (id?: PlanId | null): Plan => PLANS.find((x) => x.id === id) || PLANS[0]

export type Merchant = {
  id: string
  owner: string // بريد الحساب — التاجر هو العميل نفسه، نوع حساب واحد بصلاحيات كاملة
  storeName: string
  slug: string
  whatsapp: string
  zone: string
  country?: string // الدولة — الزبون لازم يعرف موقع التاجر قبل ما يشتري
  city?: string // المدينة
  area?: string // المنطقة/الحي
  createdAt: string
  demo?: boolean
  plan?: PlanId // باقة الاشتراك — الافتراضي مجانية
  planSince?: string
  photo?: string // صورة/شعار المتجر (data URL مصغّرة) — بتظهر ببطاقة المتجر
}
export const planOf = (m?: Merchant): Plan => planById(m?.plan)

export type WalletTxn = {
  id: string; at: string
  wallet: string // merchantId أو 'ghilaf' أو بريد/هاتف المشتري
  merchantId?: string; orderId?: string
  kind: 'sale' | 'payment' | 'withdraw_request' | 'commission'
  amount: number // موجب = إضافة للمحفظة، سالب = خصم/دفع/سحب
  status: 'pending' | 'confirmed' | 'requested'
  note: string
}
export type Settings = { whatsapp: string; pickupNote: string; announcement: string; freeOver: number }

export type DesignItem = { id: string; src: string; x: number; y: number; r: number; sc?: number; ci: number }
export type Design = { caseList: string[]; active: number; items: DesignItem[]; order: string[] }

type Persisted = {
  design: Design
  cart: CartLine[]
  orders: Order[]
  models: PhoneModel[]
  patches: Patch[]
  colors: CaseColor[]
  settings: Settings
  modelId: string | null
  adminPin: string
  merchants: Merchant[]
  activeStoreSlug: string | null
  walletTxns: WalletTxn[]
  favStores: string[] // مفاتيح المتاجر المفضلة: 'ghilaf' أو merchantId
}

const KEY = 'ghilaf.v1'

// في بيئات معزولة (iframe) الوصول لـ localStorage بيرمي خطأ — فمنلفّ عليه
function LS(): Storage | null {
  try { return window.localStorage } catch { return null }
}

const initial: Persisted = {
  design: { caseList: [], active: 0, items: [], order: [] },
  cart: [],
  orders: [],
  models: seedModels,
  patches: [...seedPatches, ...demoPatches],
  colors: seedColors,
  settings: {
    whatsapp: seedStore.whatsapp,
    pickupNote: 'استلام من نقطة — شارع عمر المختار، غزة',
    announcement: seedStore.notice,
    freeOver: seedStore.freeOver,
  },
  modelId: null,
  adminPin: '1234',
  merchants: demoMerchants,
  activeStoreSlug: null,
  walletTxns: [],
  favStores: [],
}

function load(): Persisted {
  try {
    const raw = LS()?.getItem(KEY)
    if (!raw) return { ...initial }
    const parsed = JSON.parse(raw)
    return {
      ...initial,
      ...parsed,
      models: parsed.models?.length ? parsed.models : initial.models,
      // دمج: الباتشات الجديدة من الكتالوج بتظهر حتى عند الزبون القديم، وتعديلات التاجر بتضل
      patches: parsed.patches?.length
        ? [...parsed.patches, ...initial.patches.filter((sp) => !parsed.patches.some((pp: Patch) => pp.id === sp.id))]
        : initial.patches,
      colors: parsed.colors?.length ? parsed.colors : initial.colors,
      settings: { ...initial.settings, ...(parsed.settings || {}) },
      // دمج: المتاجر التجريبية بتظهر عند الزبون القديم بدون ما تمس تجاره
      merchants: [...(parsed.merchants || []), ...demoMerchants.filter((d) => !(parsed.merchants || []).some((m: Merchant) => m.id === d.id))],
      favStores: Array.isArray(parsed.favStores) ? parsed.favStores : [],
    }
  } catch {
    return { ...initial }
  }
}

let state: Persisted = load()
const listeners = new Set<() => void>()
function emit() { listeners.forEach((l) => l()) }

function commit(next: Persisted) {
  state = next
  try { LS()?.setItem(KEY, JSON.stringify(state)) } catch { /* الوضع الخاص أو الذاكرة ممتلئة */ }
  emit()
}

export function getState() { return state }
export function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => { listeners.delete(fn) }
}
// وضع واجهة التاجر: الكتالوج الظاهر = الافتراضي + منتجات هالتاجر بس
export function activeMerchant(s: Persisted = state): Merchant | undefined {
  return s.activeStoreSlug ? s.merchants.find((m) => m.slug === s.activeStoreSlug) : undefined
}
let viewCache: { src: Persisted; view: Persisted } | null = null
function scopedView(): Persisted {
  if (viewCache?.src === state) return viewCache.view
  const m = activeMerchant()
  // السوق الرئيسي: كل التجار مع بعض. رابط الواجهة الاختياري بس بيخصّص
  const keep = (mid?: string) => (m ? !mid || mid === m.id : true)
  const view: Persisted = {
    ...state,
    patches: state.patches.filter((p) => keep(p.merchantId)),
    colors: state.colors.filter((c) => keep(c.merchantId)),
    models: state.models.filter((x) => keep(x.merchantId)),
  }
  viewCache = { src: state, view }
  return view
}
export function useStore(): Persisted {
  const [, force] = useState(0)
  useEffect(() => subscribe(() => force((n) => n + 1)), [])
  return scopedView()
}

export const findColor = (s: Persisted, id: string) => s.colors.find((c) => c.id === id)
export const findPatch = (s: Persisted, id: string) => s.patches.find((p) => p.id === id)
export const findModel = (s: Persisted, id: string | null | undefined) => (id ? s.models.find((m) => m.id === id) : undefined)
export const cartCount = (s: Persisted) => s.cart.reduce((n, l) => n + l.qty, 0)
export const cartTotal = (s: Persisted) => s.cart.reduce((n, l) => n + l.price * l.qty, 0)
export const storeNameOf = (s: Persisted, merchantId?: string) =>
  merchantId ? (s.merchants.find((m) => m.id === merchantId)?.storeName || 'متجر') : 'غلاف'
export type CartGroup = { key: string; merchantId?: string; merchantName: string; merchantWhatsapp?: string; lines: CartLine[]; subtotal: number }
export function groupCart(s: Persisted): CartGroup[] {
  const map = new Map<string, CartGroup>()
  for (const l of s.cart) {
    const key = l.merchantId || 'ghilaf'
    if (!map.has(key)) map.set(key, { key, merchantId: l.merchantId, merchantName: l.merchantName || storeNameOf(s, l.merchantId), merchantWhatsapp: l.merchantWhatsapp, lines: [], subtotal: 0 })
    const g = map.get(key)!; g.lines.push(l); g.subtotal += l.price * l.qty
  }
  return [...map.values()]
}

export function addLine(input: Omit<CartLine, 'id'>) {
  // صاحب المنتج بينعرف تلقائيًا: كفر/باتش من تاجر = سطره بيروح لطلب هالتاجر
  const ref = input.refId.split('#')[0]
  const ownerId = input.merchantId
    || state.colors.find((c) => c.id === ref)?.merchantId
    || state.patches.find((p) => p.id === ref)?.merchantId
    || state.patches.find((p) => p.art.kind === 'img' && p.art.src === input.refId)?.merchantId
    || (input.patchIds || []).map((id) => state.patches.find((p) => p.id === id)?.merchantId).find(Boolean)
  const mer = ownerId ? state.merchants.find((m) => m.id === ownerId) : undefined
  const line: Omit<CartLine, 'id'> = mer
    ? { ...input, merchantId: mer.id, merchantSlug: mer.slug, merchantName: mer.storeName, merchantWhatsapp: mer.whatsapp }
    : input
  const same = state.cart.find(
    (l) => l.kind === line.kind && l.refId === line.refId && l.name === line.name && (l.merchantId || '') === (line.merchantId || '') &&
      (l.modelId || '') === (line.modelId || '') &&
      JSON.stringify(l.patchIds || []) === JSON.stringify(line.patchIds || []) &&
      JSON.stringify(l.patchSrcs || []) === JSON.stringify(line.patchSrcs || []),
  )
  if (same) commit({ ...state, cart: state.cart.map((l) => (l.id === same.id ? { ...l, qty: l.qty + line.qty } : l)) })
  else commit({ ...state, cart: [...state.cart, { ...line, id: uid('line') }] })
  try { window.dispatchEvent(new CustomEvent('gh-added', { detail: line.name })) } catch { /* ignore */ }
}

export function setQty(id: string, qty: number) {
  commit({
    ...state,
    cart: qty <= 0 ? state.cart.filter((l) => l.id !== id) : state.cart.map((l) => (l.id === id ? { ...l, qty } : l)),
  })
}

export function removeLine(id: string) { commit({ ...state, cart: state.cart.filter((l) => l.id !== id) }) }
export function clearCart() { commit({ ...state, cart: [] }) }
export function saveDesign(d: Design) { commit({ ...state, design: d }) }
export function selectModel(id: string | null) { commit({ ...state, modelId: id }) }

function stampCommission<T extends Omit<Order, 'id' | 'at' | 'status' | 'unsent'>>(input: T): T {
  const m = input.merchantId ? state.merchants.find((x) => x.id === input.merchantId) : undefined
  if (!m) return input
  const plan = planOf(m)
  return { ...input, plan: plan.id, commissionRate: plan.commission, commission: Math.round(input.subtotal * plan.commission * 100) / 100 }
}
export async function placeOrder(raw: Omit<Order, 'id' | 'at' | 'status' | 'unsent'>): Promise<Order> {
  const input = stampCommission(raw)
  const order: Order = { ...input, id: 'G-' + Date.now().toString(36).toUpperCase().slice(-6), at: new Date().toISOString(), status: 'new' }
  let unsent = false
  try {
    const r = await fetch('api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    })
    if (!r.ok) unsent = true
  } catch {
    unsent = true // النت قطع — الطلب بينحفظ عند الزبون وبينبعت لما يرجع
  }
  const saved: Order = { ...order, unsent }
  commit({ ...state, orders: [saved, ...state.orders], cart: [], walletTxns: [...orderTxns(saved), ...state.walletTxns] })
  return saved
}

export async function placeOrders(inputs: Omit<Order, 'id' | 'at' | 'status' | 'unsent'>[]): Promise<Order[]> {
  const groupId = 'grp-' + Date.now().toString(36)
  const saved: Order[] = []
  for (const raw of inputs) {
    const input = stampCommission(raw)
    const order: Order = { ...input, groupId, id: 'G-' + Date.now().toString(36).toUpperCase().slice(-6) + saved.length, at: new Date().toISOString(), status: 'new' }
    let unsent = false
    try {
      const r = await fetch('api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order) })
      if (!r.ok) unsent = true
    } catch { unsent = true }
    saved.push({ ...order, unsent })
  }
  commit({ ...state, orders: [...saved, ...state.orders], cart: [], walletTxns: [...saved.flatMap(orderTxns), ...state.walletTxns] })
  return saved
}

export function setOrderStatus(id: string, status: Order['status']) {
  // تأكيد الطلب/التسليم = الدفع عند الاستلام تأكد، فبينضاف المبلغ لمحفظة البائع
  commit({
    ...state,
    orders: state.orders.map((o) => (o.id === id ? { ...o, status } : o)),
    walletTxns: state.walletTxns.map((t) => t.orderId === id && (t.kind === 'sale' || t.kind === 'commission')
      ? { ...t, status: status === 'new' ? 'pending' as const : 'confirmed' as const } : t),
  })
}

// ── المحفظة: لكل حساب/بائع رصيد وسجل معاملات ──
function orderTxns(o: Order): WalletTxn[] {
  const at = o.at
  const commission = o.commission ?? 0
  return [
    { id: uid('tx'), at, wallet: o.merchantId || 'ghilaf', merchantId: o.merchantId, orderId: o.id,
      kind: 'sale', amount: o.total, status: 'pending', note: `مبيعات طلب ${o.id} — بانتظار تأكيد الدفع عند الاستلام` },
    ...(commission > 0 ? [{ id: uid('tx'), at, wallet: o.merchantId || 'ghilaf', merchantId: o.merchantId, orderId: o.id,
      kind: 'commission' as const, amount: -commission, status: 'pending' as const,
      note: `عمولة غلاف ${Math.round((o.commissionRate ?? 0) * 100)}٪ (باقة ${planById(o.plan).name}) — طلب ${o.id}` }] : []),
    { id: uid('tx'), at, wallet: o.phone || o.name, merchantId: o.merchantId, orderId: o.id,
      kind: 'payment', amount: -o.total, status: 'pending', note: `دفع عند الاستلام لطلب ${o.id} (${o.merchantName || 'غلاف'})` },
  ]
}
export const walletTxnsOf = (s: Persisted, wallet: string) => s.walletTxns.filter((t) => t.wallet === wallet)
export function walletBalance(s: Persisted, wallet: string) {
  const tx = walletTxnsOf(s, wallet)
  const confirmed = tx.filter((t) => t.status === 'confirmed').reduce((n, t) => n + t.amount, 0)
  const held = tx.filter((t) => t.kind === 'withdraw_request' && t.status === 'requested').reduce((n, t) => n - t.amount, 0)
  const pending = tx.filter((t) => (t.kind === 'sale' || t.kind === 'commission') && t.status === 'pending').reduce((n, t) => n + t.amount, 0)
  return { available: confirmed - held, pending, held }
}
export function requestWithdraw(wallet: string, amount: number, merchantId?: string) {
  if (!(amount > 0) || amount > walletBalance(state, wallet).available) return false
  commit({ ...state, walletTxns: [{ id: uid('tx'), at: new Date().toISOString(), wallet, merchantId,
    kind: 'withdraw_request', amount: -amount, status: 'requested', note: 'طلب سحب — بانتظار التحويل' }, ...state.walletTxns] })
  return true
}

export function addModel(m: Omit<PhoneModel, 'id'>) {
  let id = `${m.brand}-${m.name}`.toLowerCase().replace(/\s+/g, '-')
  if (m.merchantId) id = `${id}-${m.merchantId}`
  if (state.models.some((x) => x.id === id)) return false
  commit({ ...state, models: [...state.models, { ...m, id }] })
  return true
}

export function addPatchProduct(p: Omit<Patch, 'id'>): string | null {
  if (p.merchantId) {
    const m = state.merchants.find((x) => x.id === p.merchantId)
    const limit = planOf(m).stickerLimit
    if (limit != null && state.patches.filter((x) => x.merchantId === p.merchantId).length >= limit) return null
  }
  const id = uid('p')
  commit({ ...state, patches: [{ ...p, id }, ...state.patches] })
  return id
}

export function updatePatch(id: string, patch: Partial<Patch>) {
  commit({ ...state, patches: state.patches.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
}

export function updateColor(id: string, patch: Partial<CaseColor>) {
  commit({ ...state, colors: state.colors.map((c) => (c.id === id ? { ...c, ...patch } : c)) })
}

export function setSettings(patch: Partial<Settings>) {
  commit({ ...state, settings: { ...state.settings, ...patch } })
}

export function setAdminPin(pin: string) { commit({ ...state, adminPin: pin }) }

export function importOrders(orders: Order[]) {
  const known = new Set(state.orders.map((o) => o.id))
  const fresh = orders.filter((o) => !known.has(o.id))
  if (fresh.length) commit({ ...state, orders: [...fresh, ...state.orders] })
}

// ── التاجر: حساب واحد، منتجاته الخاصة، رابط واجهته ──
// موقع التاجر المعروض للزبون: دولة · مدينة · منطقة (افتراضي فلسطين/غزة للتجار القدام)
export const merchantCountry = (m?: Merchant) => m?.country?.trim() || 'فلسطين'
export const merchantCity = (m?: Merchant) => m?.city?.trim() || 'غزة'
export const merchantLocation = (m?: Merchant) =>
  [merchantCountry(m), merchantCity(m), m?.area?.trim()].filter(Boolean).join(' · ')
export const merchantBySlug = (slug: string) => state.merchants.find((m) => m.slug === slug)
export const merchantOf = (owner: string) => state.merchants.find((m) => m.owner === owner.toLowerCase())

export function slugify(name: string): string {
  const base = name.toLowerCase().trim().replace(/[^a-z0-9\u0600-\u06FF]+/g, '-').replace(/^-+|-+$/g, '') || 'store'
  let slug = base; let n = 2
  while (state.merchants.some((m) => m.slug === slug)) slug = `${base}-${n++}`
  return slug
}

export function upsertMerchant(owner: string, input: { storeName: string; slug?: string; whatsapp: string; zone: string; country?: string; city?: string; area?: string; plan?: PlanId; photo?: string }): Merchant {
  const key = owner.toLowerCase()
  const existing = merchantOf(key)
  if (existing) {
    const next = { ...existing, storeName: input.storeName, whatsapp: input.whatsapp, zone: input.zone, country: input.country, city: input.city, area: input.area, photo: input.photo ?? existing.photo, ...(input.plan ? { plan: input.plan, planSince: new Date().toISOString() } : {}) }
    commit({ ...state, merchants: state.merchants.map((m) => (m.id === existing.id ? next : m)) })
    return next
  }
  const merchant: Merchant = {
    id: uid('mer'), owner: key, storeName: input.storeName,
    slug: input.slug ? slugify(input.slug) : slugify(input.storeName),
    whatsapp: input.whatsapp, zone: input.zone, country: input.country, city: input.city, area: input.area, photo: input.photo, createdAt: new Date().toISOString(), plan: input.plan || 'free', planSince: new Date().toISOString(),
  }
  commit({ ...state, merchants: [...state.merchants, merchant] })
  return merchant
}

export function setActiveStore(slug: string | null) {
  const next = slug && merchantBySlug(slug) ? slug : null
  if (state.activeStoreSlug !== next) commit({ ...state, activeStoreSlug: next })
}

export function addMerchantColor(c: Omit<CaseColor, 'id'>) {
  const id = uid('color')
  commit({ ...state, colors: [...state.colors, { ...c, id }] })
  return id
}
export function removePatch(id: string) { commit({ ...state, patches: state.patches.filter((p) => p.id !== id) }) }
export function removeColor(id: string) { commit({ ...state, colors: state.colors.filter((c) => c.id !== id) }) }
export function removeModel(id: string) { commit({ ...state, models: state.models.filter((m) => m.id !== id) }) }

export function setMerchantPlan(owner: string, plan: PlanId): Merchant | undefined {
  const m = merchantOf(owner)
  if (!m) return undefined
  const next = { ...m, plan, planSince: new Date().toISOString() }
  commit({ ...state, merchants: state.merchants.map((x) => (x.id === m.id ? next : x)) })
  return next
}
export const PENDING_PLAN_KEY = 'gh.pendingPlan'
export function pendingPlan(): PlanId | null {
  try { const v = LS()?.getItem(PENDING_PLAN_KEY); return v === 'free' || v === 'pro' || v === 'business' ? v : null } catch { return null }
}
export function setPendingPlan(plan: PlanId | null) {
  try { if (plan) LS()?.setItem(PENDING_PLAN_KEY, plan); else LS()?.removeItem(PENDING_PLAN_KEY) } catch { /* ignore */ }
}

// ── المتاجر المفضلة (قلب) — محفوظة محليًا مع الحساب على الجهاز ──
export const isFavStore = (key: string, s: Persisted = state) => (s.favStores || []).includes(key)
export function toggleFavStore(key: string) {
  const cur = state.favStores || []
  commit({ ...state, favStores: cur.includes(key) ? cur.filter((x) => x !== key) : [...cur, key] })
}
