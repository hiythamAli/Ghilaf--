import type { CameraLayout, CaseColor, Patch } from '../data/catalog'
import { PatchArt } from './PatchArt'

export type Placed = { id: string; patchId: string; x: number; y: number; rot: number }

const SIZE: Record<Patch['size'], number> = { s: 52, m: 70, l: 92 }

function shade(hex: string, amt: number) {
  const n = parseInt(hex.replace('#', ''), 16)
  const r = Math.max(0, Math.min(255, (n >> 16) + amt))
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt))
  const b = Math.max(0, Math.min(255, (n & 255) + amt))
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}

function Lens({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#0d0d10" />
      <circle cx={cx} cy={cy} r={r - 2.4} fill="#15161a" stroke="#3a3b40" strokeWidth={1.4} />
      <circle cx={cx} cy={cy} r={r * 0.55} fill="#08080a" />
      <circle cx={cx} cy={cy} r={r * 0.55} fill="none" stroke="#5b5f6b" strokeWidth={1} opacity={0.7} />
      <circle cx={cx - r * 0.28} cy={cy - r * 0.3} r={r * 0.16} fill="#8f96a8" opacity={0.55} />
    </g>
  )
}

function Camera({ layout, tone }: { layout: CameraLayout; tone: string }) {
  const base = shade(tone, 18)
  const edge = shade(tone, 34)
  switch (layout) {
    case 'applePro':
      return (
        <g>
          <rect x={30} y={30} width={132} height={132} rx={34} fill={base} stroke={edge} strokeWidth={1.5} />
          <Lens cx={72} cy={72} r={23} />
          <Lens cx={120} cy={72} r={23} />
          <Lens cx={72} cy={120} r={23} />
          <circle cx={120} cy={116} r={7} fill="#e9e4d6" opacity={0.85} />
          <circle cx={120} cy={134} r={4} fill="#2a2b30" />
        </g>
      )
    case 'appleDual':
      return (
        <g>
          <rect x={30} y={30} width={116} height={116} rx={32} fill={base} stroke={edge} strokeWidth={1.5} />
          <Lens cx={72} cy={68} r={21} />
          <Lens cx={72} cy={112} r={21} />
          <circle cx={112} cy={90} r={6} fill="#e9e4d6" opacity={0.8} />
        </g>
      )
    case 'vert3':
      return (
        <g>
          <rect x={38} y={28} width={72} height={158} rx={26} fill={base} stroke={edge} strokeWidth={1.5} />
          <Lens cx={74} cy={64} r={21} />
          <Lens cx={74} cy={112} r={21} />
          <Lens cx={74} cy={158} r={17} />
          <circle cx={100} cy={40} r={5} fill="#e9e4d6" opacity={0.75} />
        </g>
      )
    case 'vert2':
      return (
        <g>
          <rect x={40} y={30} width={66} height={122} rx={24} fill={base} stroke={edge} strokeWidth={1.5} />
          <Lens cx={73} cy={64} r={20} />
          <Lens cx={73} cy={112} r={20} />
          <circle cx={100} cy={44} r={5} fill="#e9e4d6" opacity={0.7} />
        </g>
      )
    case 'circle':
      return (
        <g>
          <circle cx={96} cy={96} r={62} fill={base} stroke={edge} strokeWidth={1.5} />
          <Lens cx={78} cy={76} r={22} />
          <Lens cx={78} cy={124} r={17} />
          <circle cx={122} cy={96} r={9} fill="#e9e4d6" opacity={0.8} />
          <circle cx={122} cy={96} r={4} fill="#2a2b30" />
        </g>
      )
    default:
      return (
        <g>
          <rect x={28} y={34} width={156} height={92} rx={30} fill={base} stroke={edge} strokeWidth={1.5} />
          <Lens cx={70} cy={80} r={21} />
          <Lens cx={124} cy={80} r={21} />
          <circle cx={162} cy={64} r={6} fill="#e9e4d6" opacity={0.8} />
        </g>
      )
  }
}

export function CaseArt({
  color, layout, placed, patches, showLogo = true,
}: {
  color: CaseColor
  layout: CameraLayout
  placed: Placed[]
  patches: Patch[]
  showLogo?: boolean
}) {
  const gid = `g-${color.id}`
  const tone = color.hex
  return (
    <svg viewBox="0 0 320 640" className="caseart" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={shade(tone, 26)} />
          <stop offset="45%" stopColor={tone} />
          <stop offset="100%" stopColor={shade(tone, -26)} />
        </linearGradient>
        <linearGradient id={`${gid}-rim`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="35%" stopColor="#ffffff" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
        </linearGradient>
        <radialGradient id={`${gid}-soft`} cx="30%" cy="18%" r="75%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.20" />
          <stop offset="55%" stop-color="#ffffff" stop-opacity="0.02" />
          <stop offset="100%" stop-color="#000000" stop-opacity="0.22" />
        </radialGradient>
        <clipPath id={`${gid}-clip`}>
          <rect x={12} y={12} width={296} height={616} rx={54} />
        </clipPath>
      </defs>

      <rect x={12} y={12} width={296} height={616} rx={54} fill={`url(#${gid})`} />
      <rect x={12} y={12} width={296} height={616} rx={54} fill={`url(#${gid}-rim)`} opacity={0.55} />
      <rect x={12} y={12} width={296} height={616} rx={54} fill={`url(#${gid}-soft)`} />
      <rect x={12} y={12} width={296} height={616} rx={54} filter="url(#grain)" opacity={0.6} />

      <g clipPath={`url(#${gid}-clip)`}>
        <rect x={302} y={140} width={6} height={44} rx={3} fill={shade(tone, -34)} />
        <rect x={302} y={196} width={6} height={70} rx={3} fill={shade(tone, -34)} />
        <rect x={12} y={168} width={6} height={54} rx={3} fill={shade(tone, -30)} />

        <Camera layout={layout} tone={tone} />

        {showLogo && (
          <text x={160} y={596} textAnchor="middle" fontSize={17} letterSpacing={2}
            fill="#ffffff" opacity={0.28} fontFamily="'IBM Plex Sans Arabic',sans-serif" fontWeight={600}>غلاف</text>
        )}
      </g>

      <rect x={12} y={12} width={296} height={616} rx={54} fill="none" stroke="#000" strokeOpacity={0.28} strokeWidth={2} />
      <rect x={16} y={16} width={288} height={608} rx={50} fill="none" stroke="#fff" strokeOpacity={0.12} strokeWidth={1.5} />

      {placed.map((p) => {
        const patch = patches.find((x) => x.id === p.patchId)
        if (!patch) return null
        const s = SIZE[patch.size] / 100
        return (
          <g key={p.id} transform={`translate(${p.x} ${p.y}) rotate(${p.rot}) scale(${s})`} style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.45))' }}>
            <PatchArt art={patch.art} />
          </g>
        )
      })}
    </svg>
  )
}
