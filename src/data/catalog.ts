// ── غلاف — بيانات المتجر الأساسية ────────────────────────────────────────────
// كل شي بالمتجر بيقرأ من هون: الألوان، الموبايلات، الباتشات، مناطق التوصيل.

export type CameraLayout = 'applePro' | 'appleDual' | 'vert3' | 'vert2' | 'circle' | 'wide'

export type CaseColor = {
  id: string
  name: string
  latin: string
  hex: string
  panel: string
  panelHi: string
  on: string
  letter: string
  price: number
  stock: number
}

export type PatchCategory = { id: string; name: string }

export type IconName =
  | 'olive' | 'watermelon' | 'keffiyeh' | 'tatreez' | 'gaza' | 'coffee' | 'karak'
  | 'football' | 'car' | 'dumbbell' | 'heart' | 'star' | 'sun' | 'cat' | 'dome'

export type PatchArt =
  | { kind: 'text'; text: string; sub?: string; bg: string; fg: string; font?: 'heavy' | 'serif'; shape?: 'rect' | 'pill' | 'circle' }
  | { kind: 'icon'; icon: IconName; bg: string; fg: string }

export type Patch = {
  id: string
  name: string
  category: string
  price: number
  stock: number
  size: 's' | 'm' | 'l'
  art: PatchArt
  desc?: string
}

export type PhoneModel = { id: string; brand: string; name: string; layout: CameraLayout; aka?: string[] }
export type Brand = { id: string; name: string; nameAr: string; aka: string[] }

export const store = {
  name: 'غلاف',
  latin: 'ghilaf',
  tagline: 'كفرك، على ذوقك',
  whatsapp: '',
  instagram: 'https://instagram.com',
  email: '',
  currency: '₪',
  city: 'غزة',
  freeOver: 150,
  notice: 'توصيل لكل مناطق غزة · دفع عند الاستلام',
}

export const caseColors: CaseColor[] = [
  { id: 'burgundy', name: 'خمري',  latin: 'burgundy', hex: '#6E2231', panel: '#EBCFD2', panelHi: '#E0BDC1', on: '#4A111C', letter: 'A', price: 45, stock: 24 },
  { id: 'charcoal', name: 'فحمي',  latin: 'charcoal', hex: '#2C2A28', panel: '#DEDCD8', panelHi: '#CBC8C2', on: '#26241F', letter: 'B', price: 45, stock: 31 },
  { id: 'sand',     name: 'رملي',  latin: 'sand',     hex: '#C6B096', panel: '#F1E7D4', panelHi: '#E4D6BE', on: '#4A3A26', letter: 'C', price: 45, stock: 18 },
  { id: 'olive',    name: 'زيتي',  latin: 'olive',    hex: '#4C5341', panel: '#E2E5DA', panelHi: '#CFD4C4', on: '#2C3324', letter: 'D', price: 45, stock: 12 },
  { id: 'navy',     name: 'كحلي',  latin: 'navy',     hex: '#232F45', panel: '#DDE2EC', panelHi: '#C9D1E0', on: '#1B2438', letter: 'E', price: 45, stock: 9 },
  { id: 'cream',    name: 'حليبي', latin: 'cream',    hex: '#E7DCC8', panel: '#FFF0D6', panelHi: '#F0DFC2', on: '#4A3A26', letter: 'F', price: 45, stock: 15 },
]

export const patchCategories: PatchCategory[] = [
  { id: 'palestine', name: 'فلسطين' },
  { id: 'arabic', name: 'عربي' },
  { id: 'coffee', name: 'قهوة' },
  { id: 'sport', name: 'رياضة' },
  { id: 'cars', name: 'سيارات' },
  { id: 'gym', name: 'جيم' },
  { id: 'life', name: 'حياة' },
]

export const brands: Brand[] = [
  { id: 'apple', name: 'Apple', nameAr: 'آيفون', aka: ['ايفون', 'iphone', 'ابل', 'apple'] },
  { id: 'samsung', name: 'Samsung', nameAr: 'سامسونج', aka: ['سامسونغ', 'galaxy', 'جالكسي'] },
  { id: 'xiaomi', name: 'Xiaomi', nameAr: 'شاومي', aka: ['شياومي', 'redmi', 'ريدمي', 'poco', 'بوكو'] },
  { id: 'huawei', name: 'Huawei', nameAr: 'هواوي', aka: ['هواوى', 'huawei'] },
  { id: 'oppo', name: 'Oppo', nameAr: 'أوبو', aka: ['اوبو', 'oppo'] },
  { id: 'realme', name: 'Realme', nameAr: 'ريلمي', aka: ['ريلمى', 'realme'] },
  { id: 'infinix', name: 'Infinix', nameAr: 'إنفينكس', aka: ['انفينكس', 'infinix'] },
  { id: 'tecno', name: 'Tecno', nameAr: 'تكنو', aka: ['tecno'] },
  { id: 'honor', name: 'Honor', nameAr: 'هونر', aka: ['honor'] },
  { id: 'vivo', name: 'Vivo', nameAr: 'فيفو', aka: ['vivo'] },
  { id: 'oneplus', name: 'OnePlus', nameAr: 'ون بلس', aka: ['one plus', 'oneplus'] },
  { id: 'google', name: 'Google', nameAr: 'جوجل بيكسل', aka: ['pixel', 'بيكسل'] },
  { id: 'nokia', name: 'Nokia', nameAr: 'نوكيا', aka: ['nokia'] },
  { id: 'itel', name: 'Itel', nameAr: 'ايتل', aka: ['itel'] },
  { id: 'motorola', name: 'Motorola', nameAr: 'موتورولا', aka: ['moto', 'موتو'] },
]

const M = (brand: string, name: string, layout: CameraLayout, aka?: string[]): PhoneModel =>
  ({ id: `${brand}-${name}`.toLowerCase().replace(/\s+/g, '-'), brand, name, layout, aka })

export const phoneModels: PhoneModel[] = [
  M('apple', 'iPhone 17 Pro Max', 'applePro', ['17 برو ماكس']),
  M('apple', 'iPhone 17 Pro', 'applePro', ['17 برو']),
  M('apple', 'iPhone 17', 'appleDual'),
  M('apple', 'iPhone Air', 'appleDual'),
  M('apple', 'iPhone 16 Pro Max', 'applePro', ['16 برو ماكس']),
  M('apple', 'iPhone 16 Pro', 'applePro', ['16 برو']),
  M('apple', 'iPhone 16 Plus', 'appleDual'),
  M('apple', 'iPhone 16e', 'appleDual'),
  M('apple', 'iPhone 16', 'appleDual'),
  M('apple', 'iPhone 15 Pro Max', 'applePro', ['15 برو ماكس']),
  M('apple', 'iPhone 15 Pro', 'applePro', ['15 برو']),
  M('apple', 'iPhone 15 Plus', 'appleDual'),
  M('apple', 'iPhone 15', 'appleDual'),
  M('apple', 'iPhone 14 Pro Max', 'applePro', ['14 برو ماكس']),
  M('apple', 'iPhone 14 Pro', 'applePro', ['14 برو']),
  M('apple', 'iPhone 14 Plus', 'appleDual'),
  M('apple', 'iPhone 14', 'appleDual'),
  M('apple', 'iPhone 13 Pro Max', 'applePro', ['13 برو ماكس']),
  M('apple', 'iPhone 13 Pro', 'applePro', ['13 برو']),
  M('apple', 'iPhone 13', 'appleDual'),
  M('apple', 'iPhone 13 mini', 'appleDual'),
  M('apple', 'iPhone 12 Pro Max', 'applePro', ['12 برو ماكس']),
  M('apple', 'iPhone 12 Pro', 'applePro', ['12 برو']),
  M('apple', 'iPhone 12', 'appleDual'),
  M('apple', 'iPhone 12 mini', 'appleDual'),
  M('apple', 'iPhone 11 Pro Max', 'applePro', ['11 برو ماكس']),
  M('apple', 'iPhone 11 Pro', 'applePro', ['11 برو']),
  M('apple', 'iPhone 11', 'appleDual'),
  M('apple', 'iPhone XR', 'appleDual'),
  M('apple', 'iPhone XS Max', 'appleDual'),
  M('apple', 'iPhone X / XS', 'appleDual'),
  M('apple', 'iPhone SE (2022)', 'wide', ['اس اي']),
  M('samsung', 'Galaxy S25 Ultra', 'vert3'),
  M('samsung', 'Galaxy S25+', 'vert3'),
  M('samsung', 'Galaxy S25', 'vert3'),
  M('samsung', 'Galaxy S24 Ultra', 'vert3'),
  M('samsung', 'Galaxy S24+', 'vert3'),
  M('samsung', 'Galaxy S24', 'vert3'),
  M('samsung', 'Galaxy S23 Ultra', 'vert3'),
  M('samsung', 'Galaxy S23', 'vert3'),
  M('samsung', 'Galaxy S22 Ultra', 'vert3'),
  M('samsung', 'Galaxy S21', 'vert3'),
  M('samsung', 'Galaxy S20 FE', 'vert3'),
  M('samsung', 'Galaxy A56', 'vert3'),
  M('samsung', 'Galaxy A55', 'vert3'),
  M('samsung', 'Galaxy A54', 'vert3'),
  M('samsung', 'Galaxy A53', 'vert3'),
  M('samsung', 'Galaxy A36', 'vert3'),
  M('samsung', 'Galaxy A35', 'vert3'),
  M('samsung', 'Galaxy A34', 'vert3'),
  M('samsung', 'Galaxy A26', 'vert3'),
  M('samsung', 'Galaxy A25', 'vert3'),
  M('samsung', 'Galaxy A24', 'vert3'),
  M('samsung', 'Galaxy A16', 'vert3'),
  M('samsung', 'Galaxy A15', 'vert3'),
  M('samsung', 'Galaxy A14', 'vert3'),
  M('samsung', 'Galaxy A13', 'vert3'),
  M('samsung', 'Galaxy A12', 'vert3'),
  M('samsung', 'Galaxy A05s', 'vert3'),
  M('samsung', 'Galaxy A05', 'vert2'),
  M('samsung', 'Galaxy A04', 'vert2'),
  M('samsung', 'Galaxy A03', 'vert2'),
  M('samsung', 'Galaxy Note 20 Ultra', 'wide'),
  M('samsung', 'Galaxy Z Flip 6', 'vert2'),
  M('samsung', 'Galaxy Z Flip 5', 'vert2'),
  M('xiaomi', 'Xiaomi 15 Ultra', 'circle'),
  M('xiaomi', 'Xiaomi 15', 'circle'),
  M('xiaomi', 'Xiaomi 14', 'circle'),
  M('xiaomi', 'Xiaomi 13T', 'circle'),
  M('xiaomi', 'Redmi Note 14 Pro', 'circle'),
  M('xiaomi', 'Redmi Note 14', 'circle'),
  M('xiaomi', 'Redmi Note 13 Pro', 'circle'),
  M('xiaomi', 'Redmi Note 13', 'circle'),
  M('xiaomi', 'Redmi Note 12', 'circle'),
  M('xiaomi', 'Redmi Note 11', 'circle'),
  M('xiaomi', 'Redmi Note 10', 'circle'),
  M('xiaomi', 'Redmi 14C', 'circle'),
  M('xiaomi', 'Redmi 13C', 'circle'),
  M('xiaomi', 'Redmi 12', 'circle'),
  M('xiaomi', 'Redmi 10', 'circle'),
  M('xiaomi', 'Redmi A3', 'circle'),
  M('xiaomi', 'Redmi A2', 'circle'),
  M('xiaomi', 'Poco X6 Pro', 'circle'),
  M('xiaomi', 'Poco X5', 'circle'),
  M('xiaomi', 'Poco M6', 'circle'),
  M('huawei', 'Pura 70', 'circle'),
  M('huawei', 'P60 Pro', 'circle'),
  M('huawei', 'Mate 60 Pro', 'circle'),
  M('huawei', 'Nova 13', 'circle'),
  M('huawei', 'Nova 12', 'circle'),
  M('huawei', 'Nova 11', 'circle'),
  M('huawei', 'Nova 9', 'circle'),
  M('huawei', 'Y9a', 'circle'),
  M('huawei', 'Y7a', 'circle'),
  M('oppo', 'Reno 13', 'circle'),
  M('oppo', 'Reno 12', 'circle'),
  M('oppo', 'Reno 11', 'circle'),
  M('oppo', 'Reno 8', 'circle'),
  M('oppo', 'A79', 'circle'),
  M('oppo', 'A78', 'circle'),
  M('oppo', 'A58', 'circle'),
  M('oppo', 'A38', 'circle'),
  M('oppo', 'A17', 'circle'),
  M('realme', 'Realme 14 Pro', 'circle'),
  M('realme', 'Realme 13', 'circle'),
  M('realme', 'Realme 12', 'circle'),
  M('realme', 'Realme 11', 'circle'),
  M('realme', 'Realme C75', 'circle'),
  M('realme', 'Realme C67', 'circle'),
  M('realme', 'Realme C55', 'circle'),
  M('realme', 'Realme C35', 'circle'),
  M('realme', 'Realme Note 60', 'circle'),
  M('infinix', 'Note 50', 'circle'),
  M('infinix', 'Note 40', 'circle'),
  M('infinix', 'Note 30', 'circle'),
  M('infinix', 'Hot 50', 'circle'),
  M('infinix', 'Hot 40', 'circle'),
  M('infinix', 'Hot 30', 'circle'),
  M('infinix', 'Smart 9', 'circle'),
  M('infinix', 'Smart 8', 'circle'),
  M('tecno', 'Camon 30', 'circle'),
  M('tecno', 'Camon 20', 'circle'),
  M('tecno', 'Spark 30', 'circle'),
  M('tecno', 'Spark 20', 'circle'),
  M('tecno', 'Spark 10', 'circle'),
  M('tecno', 'Pop 9', 'circle'),
  M('tecno', 'Pop 8', 'circle'),
  M('honor', 'Magic 7 Pro', 'circle'),
  M('honor', 'Magic 6', 'circle'),
  M('honor', 'X9c', 'circle'),
  M('honor', 'X8b', 'circle'),
  M('honor', 'X7b', 'circle'),
  M('honor', '90', 'circle'),
  M('honor', '70', 'circle'),
  M('vivo', 'V40', 'circle'),
  M('vivo', 'V30', 'circle'),
  M('vivo', 'Y38', 'circle'),
  M('vivo', 'Y28', 'circle'),
  M('vivo', 'Y17s', 'circle'),
  M('oneplus', '13', 'circle'),
  M('oneplus', '12', 'circle'),
  M('oneplus', 'Nord 4', 'circle'),
  M('oneplus', 'Nord CE 4', 'circle'),
  M('google', 'Pixel 9 Pro', 'wide'),
  M('google', 'Pixel 9', 'wide'),
  M('google', 'Pixel 8', 'wide'),
  M('google', 'Pixel 7a', 'wide'),
  M('nokia', 'G42', 'vert2'),
  M('nokia', 'C32', 'vert2'),
  M('nokia', 'C22', 'vert2'),
  M('itel', 'A70', 'circle'),
  M('itel', 'A60', 'circle'),
  M('itel', 'P55', 'circle'),
  M('motorola', 'Edge 50', 'circle'),
  M('motorola', 'G85', 'circle'),
  M('motorola', 'G54', 'circle'),
  M('motorola', 'E14', 'circle'),
]

const T = (text: string, bg: string, fg: string, extra: Partial<Extract<PatchArt, { kind: 'text' }>> = {}): PatchArt =>
  ({ kind: 'text', text, bg, fg, ...extra })
const I = (icon: IconName, bg: string, fg: string): PatchArt => ({ kind: 'icon', icon, bg, fg })

export const patches: Patch[] = [
  { id: 'p-olive', name: 'غصن زيتون', category: 'palestine', price: 15, stock: 40, size: 'm', art: I('olive', '#F3EEE1', '#3F5335'), desc: 'باتش مخملي بغصن زيتون وحدّ أخضر.' },
  { id: 'p-watermelon', name: 'بطيخ', category: 'palestine', price: 15, stock: 36, size: 'm', art: I('watermelon', '#F6F1E4', '#B23A48') },
  { id: 'p-keffiyeh', name: 'كوفية', category: 'palestine', price: 18, stock: 22, size: 'l', art: I('keffiyeh', '#F3EEE1', '#1F1B18') },
  { id: 'p-tatreez', name: 'تطريز', category: 'palestine', price: 18, stock: 18, size: 'l', art: I('tatreez', '#6E2231', '#FFF0D6') },
  { id: 'p-gaza', name: 'غزة', category: 'palestine', price: 15, stock: 30, size: 'm', art: T('غزة', '#1F1B18', '#FFF0D6', { font: 'heavy' }) },
  { id: 'p-dome', name: 'قبة الصخرة', category: 'palestine', price: 18, stock: 14, size: 'm', art: I('dome', '#F3EEE1', '#8A6A2F') },
  { id: 'p-zalame', name: 'يا زلمة', category: 'arabic', price: 15, stock: 44, size: 'm', art: T('يا زلمة', '#FFF0D6', '#4A111C', { font: 'heavy' }) },
  { id: 'p-bukra', name: 'بكرا أحلى', category: 'arabic', price: 15, stock: 33, size: 'm', art: T('بكرا أحلى', '#DDE2EC', '#1B2438', { font: 'heavy' }) },
  { id: 'p-haki', name: 'ما بحب الحكي', category: 'arabic', price: 15, stock: 20, size: 'l', art: T('ما بحب الحكي', '#1F1B18', '#F3EEE1') },
  { id: 'p-mazaj', name: 'مزاج', category: 'arabic', price: 12, stock: 50, size: 's', art: T('مزاج', '#6E2231', '#FFF0D6', { shape: 'pill' }) },
  { id: 'p-yalla', name: 'يلا بينا', category: 'arabic', price: 12, stock: 41, size: 's', art: T('يلا بينا', '#E2E5DA', '#2C3324', { shape: 'pill' }) },
  { id: 'p-coffee', name: 'قهوة أول', category: 'coffee', price: 15, stock: 38, size: 'm', art: I('coffee', '#F3EEE1', '#4A2C1A') },
  { id: 'p-karak', name: 'كرك', category: 'coffee', price: 15, stock: 27, size: 'm', art: I('karak', '#EBCFD2', '#4A111C') },
  { id: 'p-qahwa', name: 'قهوة سادة', category: 'coffee', price: 12, stock: 35, size: 's', art: T('قهوة سادة', '#F6F1E4', '#4A2C1A') },
  { id: 'p-ball', name: 'كرة قدم', category: 'sport', price: 15, stock: 29, size: 'm', art: I('football', '#F3EEE1', '#1F1B18') },
  { id: 'p-goal', name: 'GOAL', category: 'sport', price: 12, stock: 31, size: 's', art: T('GOAL', '#1F1B18', '#FFF0D6', { shape: 'pill' }) },
  { id: 'p-car', name: 'جيب', category: 'cars', price: 15, stock: 25, size: 'm', art: I('car', '#DDE2EC', '#1B2438') },
  { id: 'p-4x4', name: '4×4', category: 'cars', price: 12, stock: 22, size: 's', art: T('4×4', '#2C2A28', '#EBCFD2', { shape: 'pill' }) },
  { id: 'p-drift', name: 'دريفت', category: 'cars', price: 12, stock: 19, size: 's', art: T('دريفت', '#6E2231', '#FFF0D6', { shape: 'pill' }) },
  { id: 'p-rep', name: 'كمان جولة', category: 'gym', price: 15, stock: 24, size: 'm', art: T('كمان جولة', '#1F1B18', '#EBCFD2') },
  { id: 'p-iron', name: 'حديد', category: 'gym', price: 15, stock: 21, size: 'm', art: I('dumbbell', '#E2E5DA', '#2C3324') },
  { id: 'p-heart', name: 'قلب', category: 'life', price: 12, stock: 40, size: 's', art: I('heart', '#F6F1E4', '#B23A48') },
  { id: 'p-star', name: 'نجمة', category: 'life', price: 10, stock: 45, size: 's', art: I('star', '#FFF0D6', '#8A6A2F') },
  { id: 'p-sun', name: 'شمس', category: 'life', price: 12, stock: 26, size: 's', art: I('sun', '#EBCFD2', '#8A4A22') },
  { id: 'p-cat', name: 'بسة', category: 'life', price: 15, stock: 17, size: 'm', art: I('cat', '#F3EEE1', '#4A3A26') },
  { id: 'p-sabr', name: 'صبر', category: 'life', price: 12, stock: 30, size: 's', art: T('صبر', '#4C5341', '#FFF0D6', { shape: 'pill' }) },
]

export type Zone = { id: string; name: string; fee: number; days: string }
export const zones: Zone[] = [
  { id: 'north', name: 'شمال غزة (جباليا، بيت لاهيا)', fee: 15, days: '١–٢ يوم' },
  { id: 'gaza', name: 'مدينة غزة', fee: 10, days: 'نفس اليوم' },
  { id: 'middle', name: 'الوسط (دير البلح، النصيرات)', fee: 12, days: '١ يوم' },
  { id: 'khan', name: 'خان يونس', fee: 15, days: '١–٢ يوم' },
  { id: 'rafah', name: 'رفح', fee: 20, days: '٢ يوم' },
]
export const pickupPoint = { name: 'استلام من نقطة — شارع عمر المختار، غزة', fee: 0 }
