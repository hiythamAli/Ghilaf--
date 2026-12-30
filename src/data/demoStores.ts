// متاجر تجريبية للعرض: ٥ متاجر و~١٠٠ ستيكر موزّعة عليها، بإعادة استخدام
// رسومات الستيكرات الموجودة. أرقام الواتساب وهمية وواضح إنها تجريبية.
import type { Patch } from './catalog'
import { stickerPatches } from './stickers'
import { extraPatches } from './extraStickers'

export type DemoMerchant = {
  id: string; owner: string; storeName: string; slug: string; whatsapp: string
  zone: string; country: string; city: string; area: string; createdAt: string; demo: true
}

export const demoMerchants: DemoMerchant[] = [
  { id: 'demo-lamar', owner: 'demo-lamar@ghilaf.demo', storeName: 'متجر لمار (تجريبي)', slug: 'lamar-demo', whatsapp: '970590000001', zone: 'gaza', country: 'فلسطين', city: 'غزة', area: 'الرمال', createdAt: '2026-12-31T00:00:00.000Z', demo: true },
  { id: 'demo-khan', owner: 'demo-khan@ghilaf.demo', storeName: 'كفرات الجنوب (تجريبي)', slug: 'south-cases-demo', whatsapp: '970590000002', zone: 'khan', country: 'فلسطين', city: 'خان يونس', area: 'البلد', createdAt: '2026-12-31T00:00:00.000Z', demo: true },
  { id: 'demo-ramallah', owner: 'demo-ramallah@ghilaf.demo', storeName: 'ستيكر هاوس (تجريبي)', slug: 'sticker-house-demo', whatsapp: '970590000003', zone: 'gaza', country: 'فلسطين', city: 'رام الله', area: 'المنارة', createdAt: '2026-12-31T00:00:00.000Z', demo: true },
  { id: 'demo-amman', owner: 'demo-amman@ghilaf.demo', storeName: 'عمّان كيسز (تجريبي)', slug: 'amman-cases-demo', whatsapp: '962790000004', zone: 'gaza', country: 'الأردن', city: 'عمّان', area: 'الجبيهة', createdAt: '2026-12-31T00:00:00.000Z', demo: true },
  { id: 'demo-riyadh', owner: 'demo-riyadh@ghilaf.demo', storeName: 'رياض ستور (تجريبي)', slug: 'riyadh-store-demo', whatsapp: '966500000005', zone: 'gaza', country: 'السعودية', city: 'الرياض', area: 'العليا', createdAt: '2026-12-31T00:00:00.000Z', demo: true },
]

const base: Patch[] = [...stickerPatches, ...extraPatches]
// كل متجر ٢٠ ستيكر: اختيار متباعد (stride) حتى تختلط التصنيفات، وأسعار متنوعة
export const demoPatches: Patch[] = demoMerchants.flatMap((m, mi) =>
  Array.from({ length: 20 }, (_, i) => {
    const src = base[(mi * 7 + i * 5) % base.length]
    return {
      ...src,
      id: `demo-${m.id.replace('demo-', '')}-${i + 1}`,
      price: [10, 12, 15, 18, 20][(mi + i) % 5],
      stock: 5 + ((mi * 3 + i * 7) % 20),
      merchantId: m.id,
    }
  }),
)
