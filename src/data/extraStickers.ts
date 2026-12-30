// باتشات إضافية مولّدة SVG (داتا-URI) — بتشتغل بالبيلدر والمتجر مثل صور الستيكرات.
// تنويع: عبارات، جيمنج، موسيقى، أكل، طبيعة، حيوانات، وزيادة للتصنيفات الرفيعة.
import type { Patch } from './catalog'

type Shape = 'circle' | 'pill' | 'star' | 'heart' | 'bolt' | 'moon' | 'diamond' | 'wave'
type Row = [string, string, number, string, string, string, Shape]
// [الاسم, التصنيف, السعر, الخلفية, اللون, النص, الشكل]
const ROWS: Row[] = [
  // عبارات
  ['على ذوقي', 'quotes', 15, '#6E2231', '#FFF3E4', 'على ذوقي', 'pill'],
  ['غزة العزة', 'quotes', 18, '#1E4634', '#F6F1E4', 'غزة', 'circle'],
  ['صبر جميل', 'quotes', 15, '#232F45', '#E8DCC2', 'صبر جميل', 'pill'],
  ['خليك أصلي', 'quotes', 12, '#E7B958', '#26241F', 'أصلي', 'star'],
  ['لا تستسلم', 'quotes', 15, '#14110F', '#F2E9D8', 'لا تستسلم', 'pill'],
  ['حلم كبير', 'quotes', 12, '#7FB2D9', '#17324A', 'حلم كبير', 'moon'],
  ['طاقة إيجابية', 'quotes', 12, '#F2A65A', '#3A2410', 'طاقة +', 'bolt'],
  ['سلام داخلي', 'quotes', 15, '#A8C3A0', '#24351F', 'سلام', 'circle'],
  ['وقتك ذهب', 'quotes', 15, '#3A2E1E', '#E7B958', 'وقتك ذهب', 'diamond'],
  ['ابتسم', 'quotes', 12, '#F6F1E4', '#C0392B', 'ابتسم', 'heart'],
  // جيمنج
  ['جيمر برو', 'gaming', 18, '#14110F', '#8BE04E', 'PRO', 'bolt'],
  ['ليفل أب', 'gaming', 15, '#2B1B4D', '#B79CFF', 'LEVEL UP', 'star'],
  ['هيدشوت', 'gaming', 15, '#3D0C11', '#FF6B6B', 'HEADSHOT', 'circle'],
  ['ريترو جيم', 'gaming', 15, '#17324A', '#7FE3D0', 'RETRO', 'pill'],
  ['كونترولر', 'gaming', 18, '#E8E4DA', '#26241F', 'PLAY', 'pill'],
  ['بوس أخير', 'gaming', 18, '#1E1E2E', '#FFD166', 'BOSS', 'diamond'],
  ['كومبو', 'gaming', 12, '#6C2BD9', '#FFFFFF', 'COMBO x9', 'bolt'],
  ['نوب', 'gaming', 12, '#F2A65A', '#26241F', 'NOOB', 'circle'],
  ['أسطورة', 'gaming', 18, '#0F2B26', '#E7B958', 'LEGEND', 'star'],
  ['جي جي', 'gaming', 12, '#232F45', '#A8D8EA', 'GG', 'pill'],
  // موسيقى
  ['عود شرقي', 'music', 18, '#4A2E1B', '#E8DCC2', 'عود', 'circle'],
  ['إيقاع', 'music', 12, '#14110F', '#F2A65A', 'إيقاع', 'wave'],
  ['فيروزيات', 'music', 18, '#7FB2D9', '#17324A', 'فيروز', 'moon'],
  ['راب عربي', 'music', 15, '#26241F', '#FF6B6B', 'RAP', 'bolt'],
  ['بيانو', 'music', 15, '#F6F1E4', '#14110F', 'بيانو', 'pill'],
  ['دي جي', 'music', 15, '#2B1B4D', '#7FE3D0', 'DJ', 'circle'],
  ['طبلة', 'music', 12, '#8A3324', '#F6E8D8', 'طبلة', 'circle'],
  ['سماعات ذهب', 'music', 15, '#3A2E1E', '#E7B958', 'صوت عالي', 'wave'],
  // أكل
  ['فلافل', 'food', 12, '#4C6B2F', '#F6F1E4', 'فلافل', 'circle'],
  ['كنافة', 'food', 15, '#E8862E', '#FFF3E4', 'كنافة', 'pill'],
  ['شاورما', 'food', 12, '#8A3324', '#F6E8D8', 'شاورما', 'pill'],
  ['حمص', 'food', 12, '#E8DCC2', '#6B4F2A', 'حمص', 'circle'],
  ['برجر', 'food', 12, '#C0392B', '#FFF3E4', 'برجر', 'circle'],
  ['سوشي', 'food', 15, '#17324A', '#F6F1E4', 'سوشي', 'wave'],
  ['تمر', 'food', 12, '#4A2E1B', '#E8DCC2', 'تمر', 'diamond'],
  ['مانجا', 'food', 12, '#F2A65A', '#7A3B0E', 'مانجا', 'heart'],
  // طبيعة
  ['بحر غزة', 'nature', 15, '#1B6B7A', '#E6F4F1', 'بحر', 'wave'],
  ['غروب', 'nature', 15, '#E86A4E', '#FFF0E0', 'غروب', 'circle'],
  ['مطر', 'nature', 12, '#5B7C99', '#F2F6F9', 'مطر', 'wave'],
  ['ثلج', 'nature', 12, '#DCEBF2', '#33566B', 'ثلج', 'diamond'],
  ['غابة', 'nature', 15, '#24351F', '#C9E4B8', 'غابة', 'circle'],
  ['صحراء', 'nature', 12, '#E3C08F', '#6B4F2A', 'صحراء', 'moon'],
  ['نار هادية', 'nature', 15, '#3D0C11', '#FF9E5E', 'نار', 'heart'],
  ['قمر بدر', 'nature', 15, '#1B2440', '#F2E9C8', 'بدر', 'moon'],
  // حيوانات (إضافة)
  ['ذئب', 'animals', 18, '#2C2A28', '#D8D3C8', 'ذئب', 'moon'],
  ['غزال', 'animals', 15, '#C6B096', '#4A3A26', 'غزال', 'circle'],
  ['نحلة ذهب', 'animals', 12, '#E7B958', '#3A2E1E', 'نحلة', 'diamond'],
  ['سلحفاة بحر', 'animals', 15, '#1B6B7A', '#E6F4F1', 'سلحفاة', 'wave'],
  // فلسطين / عربي (زيادة)
  ['مفتاح العودة', 'palestine', 18, '#1E4634', '#E7B958', 'مفتاح', 'diamond'],
  ['تطريز أحمر', 'palestine', 18, '#7A1E2B', '#F6E8D8', 'تطريز', 'diamond'],
  ['يافا', 'palestine', 15, '#1B6B7A', '#FFF3E4', 'يافا', 'wave'],
  ['القدس', 'palestine', 18, '#232F45', '#E7B958', 'القدس', 'star'],
  ['خط عربي', 'arabic', 15, '#14110F', '#F2E9D8', 'حرف', 'circle'],
  ['زخرفة', 'arabic', 15, '#4A3A6B', '#E8DCC2', 'زخرفة', 'diamond'],
  ['هلال ذهب', 'arabic', 15, '#0F2B26', '#E7B958', 'هلال', 'moon'],
  // قهوة / رياضة / جيم / سفر / سيارات (زيادة)
  ['قهوة سادة', 'coffee', 12, '#2B1B12', '#E8DCC2', 'سادة', 'circle'],
  ['إسبريسو', 'coffee', 12, '#14110F', '#F2A65A', 'إسبريسو', 'pill'],
  ['كورة قدم', 'sport', 15, '#1E6B3A', '#FFFFFF', 'كورة', 'circle'],
  ['ركض', 'sport', 12, '#E86A4E', '#FFF0E0', 'ركض', 'bolt'],
  ['حديد', 'gym', 15, '#26241F', '#E7B958', 'حديد', 'bolt'],
  ['لا أعذار', 'gym', 12, '#3D0C11', '#FFD166', 'NO EXCUSES', 'pill'],
  ['جواز سفر', 'travel', 15, '#232F45', '#E8DCC2', 'سفر', 'pill'],
  ['بوصلة', 'travel', 15, '#6B4F2A', '#F6E8D8', 'بوصلة', 'star'],
  ['درفت', 'cars', 15, '#14110F', '#FF6B6B', 'DRIFT', 'wave'],
  ['توربو', 'cars', 15, '#17324A', '#7FE3D0', 'TURBO', 'bolt'],
]

const SHAPE: Record<Shape, (fg: string) => string> = {
  circle: (fg) => `<circle cx="100" cy="88" r="46" fill="none" stroke="${fg}" stroke-width="5" stroke-dasharray="3 7" stroke-linecap="round"/>`,
  pill: (fg) => `<rect x="34" y="52" width="132" height="72" rx="36" fill="none" stroke="${fg}" stroke-width="5" stroke-dasharray="3 7" stroke-linecap="round"/>`,
  star: (fg) => `<path d="M100 30l15 34 37 4-27 25 8 36-33-19-33 19 8-36-27-25 37-4z" fill="${fg}" fill-opacity=".28"/>`,
  heart: (fg) => `<path d="M100 142C66 118 52 100 52 80a26 26 0 0 1 48-13 26 26 0 0 1 48 13c0 20-14 38-48 62z" fill="${fg}" fill-opacity=".3"/>`,
  bolt: (fg) => `<path d="M112 26L66 104h30l-12 50 52-84h-32z" fill="${fg}" fill-opacity=".35"/>`,
  moon: (fg) => `<path d="M128 34a58 58 0 1 0 34 84A66 66 0 0 1 128 34z" fill="${fg}" fill-opacity=".3"/>`,
  diamond: (fg) => `<path d="M100 26l52 62-52 62-52-62z" fill="none" stroke="${fg}" stroke-width="5" stroke-dasharray="3 7" stroke-linejoin="round"/>`,
  wave: (fg) => `<path d="M24 128q19-20 38 0t38 0 38 0 38 0" fill="none" stroke="${fg}" stroke-width="6" stroke-linecap="round" opacity=".65"/><path d="M24 148q19-20 38 0t38 0 38 0 38 0" fill="none" stroke="${fg}" stroke-width="6" stroke-linecap="round" opacity=".4"/>`,
}

function svgUri(bg: string, fg: string, word: string, shape: Shape): string {
  const size = word.length > 7 ? 30 : word.length > 4 ? 38 : 46
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">`
    + `<rect x="6" y="6" width="188" height="188" rx="34" fill="${bg}"/>`
    + `<rect x="14" y="14" width="172" height="172" rx="28" fill="none" stroke="#FFFFFF" stroke-opacity=".85" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/>`
    + SHAPE[shape](fg)
    + `<text x="100" y="94" fill="${fg}" font-size="${size}" font-weight="800" text-anchor="middle" dominant-baseline="central" font-family="sans-serif">${word}</text>`
    + `</svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

export const extraPatches: Patch[] = ROWS.map(([name, category, price, bg, fg, word, shape], i) => ({
  id: `x-${i + 1}`,
  name,
  category,
  price,
  stock: 20 + (i % 5) * 4,
  size: price >= 18 ? 'l' : price <= 12 ? 's' : 'm',
  art: { kind: 'img', src: svgUri(bg, fg, word, shape) },
  desc: `باتش مخملي بقصّة دايك-كت وحواف مخيطة — ${name}.`,
}))
