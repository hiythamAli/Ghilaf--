// الباتشات: ٣٠ ستيكر دايك-كت حقيقية، لكل واحد اسمه وتصنيفه وسعره.
import type { Patch } from './catalog'

const FILES = import.meta.glob('../assets/stickers/*.webp', { eager: true, import: 'default' }) as Record<string, string>
const num = (p: string) => Number(p.match(/st(\d+)[-._]/)?.[1] || 0)

export const STICKERS: string[] = Object.keys(FILES)
  .sort((a, b) => num(a) - num(b))
  .map((k) => FILES[k])

export const NAMES = ['صقر', 'زيتون', 'بطيخ', 'فنجان قهوة', 'كاسيت', 'برق', 'عقرب', 'رمّان', 'صبار', 'حمامة', 'قط', 'هيدفون', 'كرة أمريكية', 'قفاز ملاكمة', 'وردة', 'حية', 'هلال ونجمة', 'أسطوانة', 'كاميرا', 'زهر', 'لهب', 'تاج', 'ألماسة', 'فراشة', 'نظارة', 'سلسلة', 'صدفة', 'برتقالة', 'خميسة', 'سكات', 'نمر', 'أسد', 'فيل', 'زرافة', 'أرنب', 'ثعلب', 'دب', 'باندا', 'بومة', 'ببغاء', 'دلفين', 'سمكة', 'سمكة استوائية', 'أخطبوط', 'سلحفاة', 'ضفدع', 'نحلة', 'عنكبوت', 'ديناصور', 'وحيد القرن', 'جمل', 'حصان', 'خروف', 'دجاجة', 'بطة', 'نسناس', 'كنغر', 'قرش', 'حوت', 'قمر ونجوم', 'شمس', 'قوس قزح', 'بركان', 'جبل', 'نخلة', 'تينة', 'عنب', 'ليمون', 'فلفل حار', 'ذرة', 'بيتزا', 'دونات', 'آيس كريم', 'كيكة', 'دلة قهوة', 'كرة سلة', 'حصان شطرنج', 'جيتار', 'قلم', 'حقيبة']

export const CATS = [
  { id: 'palestine', name: 'فلسطين' },
  { id: 'arabic', name: 'عربي' },
  { id: 'coffee', name: 'قهوة' },
  { id: 'sport', name: 'رياضة' },
  { id: 'gym', name: 'جيم' },
  { id: 'life', name: 'حياة' },
  { id: 'travel', name: 'سفر' },
  { id: 'cars', name: 'سيارات' },
  { id: 'animals', name: 'حيوانات' },
  { id: 'food', name: 'أكل' },
  { id: 'nature', name: 'طبيعة' },
  { id: 'music', name: 'موسيقى' },
  { id: 'gaming', name: 'جيمنج' },
  { id: 'quotes', name: 'عبارات' },
]

const CAT_OF = ['palestine', 'palestine', 'palestine', 'coffee', 'music', 'life', 'life', 'palestine', 'palestine', 'palestine', 'animals', 'music', 'sport', 'gym', 'life', 'life', 'arabic', 'music', 'travel', 'life', 'life', 'cars', 'life', 'life', 'travel', 'life', 'life', 'life', 'arabic', 'cars', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'animals', 'nature', 'nature', 'nature', 'nature', 'nature', 'nature', 'food', 'food', 'food', 'food', 'food', 'food', 'food', 'food', 'food', 'coffee', 'sport', 'gaming', 'music', 'travel']
const PRICE_OF = [18, 15, 15, 15, 12, 12, 15, 18, 15, 18, 15, 15, 15, 15, 18, 15, 15, 12, 15, 12, 12, 18, 15, 18, 12, 18, 12, 12, 18, 15, 18, 18, 18, 18, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 12, 12, 18, 18, 15, 15, 15, 15, 15, 15, 15, 18, 18, 15, 15, 15, 18, 18, 15, 15, 15, 12, 12, 15, 15, 12, 15, 15, 15, 15, 15, 15, 15, 15, 18]
const SIZE_OF: ('s' | 'm' | 'l')[] = PRICE_OF.map((p) => (p >= 18 ? 'l' : p <= 12 ? 's' : 'm'))

export const catOf = (i: number) => CAT_OF[i % CAT_OF.length]
export const catName = (i: number) => CATS.find((c) => c.id === catOf(i))?.name || CATS[0].name
export const coverOf = (cat: string) => STICKERS[Math.max(0, CAT_OF.indexOf(cat))]
export const priceOf = (i: number) => PRICE_OF[i % PRICE_OF.length]

export const stickerPatches: Patch[] = STICKERS.map((src, i) => ({
  id: `p-${i + 1}`,
  name: NAMES[i],
  category: catOf(i),
  price: priceOf(i),
  stock: 18 + (i % 6) * 4,
  size: SIZE_OF[i],
  art: { kind: 'img', src },
  desc: `باتش مخملي بقصّة دايك-كت وحواف بيضاء — ${NAMES[i]}.`,
}))
