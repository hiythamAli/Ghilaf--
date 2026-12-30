import type { CaseColor, Patch } from '../data/catalog'
import { casePhotos } from '../data/photos'
import { PatchSVG } from './PatchArt'
import { CaseArt, type Placed } from './CaseArt'

const SIZE: Record<Patch['size'], number> = { s: 52, m: 70, l: 92 }
// موقع جسم الكفر داخل الصورة (نسب) — منه تُحسب إحداثيات الباتشات
export const BODY = { x: 0.05, y: 0.27, w: 0.9, h: 0.7 }

export function CasePhoto({
  color, placed = [], patches, layout = 'applePro', showLogo = true,
}: {
  color: CaseColor
  placed?: Placed[]
  patches: Patch[]
  layout?: string
  showLogo?: boolean
}) {
  const src = casePhotos[color.id]
  if (!src) return <CaseArt color={color} layout={layout as never} placed={placed} patches={patches} showLogo={showLogo} />
  return (
    <div className="casephoto">
      <img src={src} alt={`كفر ${color.name}`} loading="lazy" decoding="async" draggable={false} />
      {placed.map((p) => {
        const patch = patches.find((x) => x.id === p.patchId)
        if (!patch) return null
        return (
          <span
            key={p.id}
            className="casephoto-patch"
            style={{
              left: `${(BODY.x + (p.x / 320) * BODY.w) * 100}%`,
              top: `${(BODY.y + (p.y / 640) * BODY.h) * 100}%`,
              width: `${(SIZE[patch.size] / 320) * BODY.w * 100}%`,
              transform: `translate(-50%, -50%) rotate(${p.rot}deg)`,
            }}
          >
            <PatchSVG art={patch.art} />
          </span>
        )
      })}
    </div>
  )
}
