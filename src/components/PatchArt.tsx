import type { PatchArt as Art, IconName } from '../data/catalog'

// كل باتش مرسوم بـ SVG داخل مربّع 100×100، فبيكبر ويصغر بدون ما يخرب.
// الحدود مخيطة (dasharray) وفيه نويز خفيف يعطي إحساس القماش.

const ICONS: Record<IconName, (fg: string) => JSX.Element> = {
  olive: (fg) => (
    <g stroke={fg} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 78c14-6 24-18 30-34" />
      <path d="M30 66c-8-2-12-8-11-16 8 0 13 4 15 10" fill={fg} fillOpacity=".14" />
      <path d="M40 52c-2-9 1-15 9-19 3 8 1 14-5 18" fill={fg} fillOpacity=".14" />
      <path d="M50 40c6-4 13-3 17 3-5 5-12 5-16 1" fill={fg} fillOpacity=".14" />
      <circle cx="52" cy="62" r="5" fill={fg} stroke="none" />
      <circle cx="64" cy="50" r="4.4" fill={fg} stroke="none" />
      <circle cx="70" cy="66" r="4" fill={fg} stroke="none" />
    </g>
  ),
  watermelon: (fg) => (
    <g>
      <path d="M16 62a34 34 0 0 1 68 0z" fill={fg} fillOpacity=".92" />
      <path d="M22 62a28 28 0 0 1 56 0z" fill="#F6F1E4" />
      <path d="M28 62a22 22 0 0 1 44 0z" fill={fg} fillOpacity=".55" />
      <g fill="#1F1B18">
        <ellipse cx="42" cy="52" rx="2.2" ry="3.4" />
        <ellipse cx="58" cy="52" rx="2.2" ry="3.4" />
        <ellipse cx="50" cy="60" rx="2.2" ry="3.4" />
      </g>
    </g>
  ),
  keffiyeh: (fg) => (
    <g stroke={fg} strokeWidth={3.4} fill="none" strokeLinecap="round">
      <path d="M18 22h64M18 78h64" strokeWidth={6} />
      <path d="M26 30l10 10-10 10 10 10-10 10M46 30l10 10-10 10 10 10-10 10M66 30l10 10-10 10 10 10-10 10" opacity=".8" />
      <path d="M18 34h64M18 66h64" opacity=".45" />
    </g>
  ),
  tatreez: (fg) => (
    <g stroke={fg} strokeWidth={3.6} fill="none" strokeLinejoin="round">
      <path d="M50 16l14 14-14 14-14-14z" />
      <path d="M50 40l18 18-18 18-18-18z" />
      <path d="M50 62l10 10-10 10-10-10z" />
      <path d="M22 46l8 8-8 8-8-8zM78 46l8 8-8 8-8-8z" opacity=".7" />
    </g>
  ),
  gaza: (fg) => (
    <text x="50" y="50" fill={fg} fontSize="34" fontWeight="700" textAnchor="middle" dominantBaseline="central" fontFamily="'IBM Plex Sans Arabic',sans-serif">غزة</text>
  ),
  coffee: (fg) => (
    <g stroke={fg} strokeWidth={4} fill="none" strokeLinecap="round">
      <path d="M28 44h34v18a14 14 0 0 1-14 14H42a14 14 0 0 1-14-14z" fill={fg} fillOpacity=".12" />
      <path d="M62 48h7a8 8 0 0 1 0 16h-7" />
      <path d="M22 80h50" />
      <path d="M38 34c0-6 6-6 6-12M50 34c0-6 6-6 6-12" opacity=".6" />
    </g>
  ),
  karak: (fg) => (
    <g stroke={fg} strokeWidth={4} fill="none" strokeLinecap="round">
      <path d="M30 42h36l-4 30a12 12 0 0 1-12 11h-4a12 12 0 0 1-12-11z" fill={fg} fillOpacity=".12" />
      <path d="M66 50h6a7 7 0 0 1 0 14h-4" />
      <path d="M42 32c0-6 5-6 5-11M56 32c0-6 5-6 5-11" opacity=".55" />
    </g>
  ),
  football: (fg) => (
    <g stroke={fg} strokeWidth={4} fill="none">
      <circle cx="50" cy="50" r="30" fill={fg} fillOpacity=".1" />
      <path d="M50 34l13 9-5 15H42l-5-15z" fill={fg} fillOpacity=".35" />
      <path d="M50 20v14M24 40l13 3M76 40l-13 3M33 74l9-16M67 74l-9-16" />
    </g>
  ),
  car: (fg) => (
    <g stroke={fg} strokeWidth={4} fill="none" strokeLinejoin="round">
      <path d="M18 62l6-14c2-5 6-8 12-8h28c6 0 10 3 12 8l6 14v12H18z" fill={fg} fillOpacity=".12" />
      <path d="M32 40l6-10h24l6 10" />
      <circle cx="34" cy="74" r="7" fill={fg} fillOpacity=".25" />
      <circle cx="66" cy="74" r="7" fill={fg} fillOpacity=".25" />
    </g>
  ),
  dumbbell: (fg) => (
    <g stroke={fg} strokeWidth={5} strokeLinecap="round">
      <path d="M28 50h44" />
      <path d="M26 36v28M34 40v20M74 36v28M66 40v20" />
    </g>
  ),
  heart: (fg) => (
    <path d="M50 78C30 64 20 54 20 42a16 16 0 0 1 30-8 16 16 0 0 1 30 8c0 12-10 22-30 36z" fill={fg} fillOpacity=".9" />
  ),
  star: (fg) => (
    <path d="M50 16l10 22 24 3-18 17 5 24-21-12-21 12 5-24-18-17 24-3z" fill={fg} fillOpacity=".9" />
  ),
  sun: (fg) => (
    <g stroke={fg} strokeWidth={4} strokeLinecap="round">
      <circle cx="50" cy="50" r="16" fill={fg} fillOpacity=".25" />
      <path d="M50 18v10M50 72v10M18 50h10M72 50h10M27 27l7 7M66 66l7 7M73 27l-7 7M34 66l-7 7" />
    </g>
  ),
  cat: (fg) => (
    <g stroke={fg} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M30 44l-2-18 16 10M70 44l2-18-16 10" fill={fg} fillOpacity=".12" />
      <path d="M28 52a22 22 0 0 1 44 0v6a20 20 0 0 1-44 0z" fill={fg} fillOpacity=".12" />
      <circle cx="42" cy="52" r="2.6" fill={fg} stroke="none" />
      <circle cx="58" cy="52" r="2.6" fill={fg} stroke="none" />
      <path d="M46 62h8M50 60v4M36 62l-8-3M64 62l8-3" />
    </g>
  ),
  dome: (fg) => (
    <g stroke={fg} strokeWidth={3.6} fill="none" strokeLinejoin="round">
      <path d="M50 18c9 6 14 14 14 22H36c0-8 5-16 14-22z" fill={fg} fillOpacity=".2" />
      <path d="M32 40h36v26H32zM26 66h48v12H26z" />
      <path d="M44 52h12v14H44z" />
    </g>
  ),
}

export function PatchArt({ art }: { art: Art }) {
  if (art.kind === 'icon') {
    return (
      <g>
        <rect x={-50} y={-50} width={100} height={100} rx={12} fill={art.bg} />
        <rect x={-50} y={-50} width={100} height={100} rx={12} fill="url(#patchBevel)" />
        <rect x={-50} y={-50} width={100} height={100} rx={12} fill="url(#weave)" opacity={0.55} />
        <rect x={-50} y={-50} width={100} height={100} rx={12} fill="none" stroke="#000" strokeOpacity={0.22} strokeWidth={1} />
        <rect x={-45} y={-45} width={90} height={90} rx={9} fill="none" stroke={art.fg} strokeOpacity={0.32} strokeWidth={1.6} strokeDasharray="4 3" />
        <g transform="translate(-50 -50) scale(.9)">{ICONS[art.icon](art.fg)}</g>
      </g>
    )
  }

  if (art.kind !== 'text') return null
  const len = art.text.length
  const fs = len <= 3 ? 40 : len <= 6 ? 30 : len <= 10 ? 23 : 18
  const shape = art.shape || 'rect'
  const w = shape === 'circle' ? 100 : 100
  const h = shape === 'circle' ? 100 : shape === 'pill' ? 46 : 64
  return (
    <g>
      {shape === 'circle'
        ? <circle r={48} fill={art.bg} />
        : <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={shape === 'pill' ? h / 2 : 8} fill={art.bg} />}
      {shape === 'circle'
        ? <circle r={48} fill="url(#patchBevel)" />
        : <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={shape === 'pill' ? h / 2 : 8} fill="url(#patchBevel)" />}
      {shape === 'circle'
        ? <circle r={43} fill="none" stroke={art.fg} strokeOpacity={0.3} strokeWidth={1.6} strokeDasharray="4 3" />
        : <rect x={-w / 2 + 5} y={-h / 2 + 5} width={w - 10} height={h - 10} rx={shape === 'pill' ? (h - 10) / 2 : 5} fill="none" stroke={art.fg} strokeOpacity={0.3} strokeWidth={1.6} strokeDasharray="4 3" />}
      {shape === 'circle'
        ? <circle r={48} fill="url(#weave)" opacity={0.55} />
        : <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={shape === 'pill' ? h / 2 : 8} fill="url(#weave)" opacity={0.55} />}
      <text
        x={0} y={0}
        fill={art.fg}
        fontSize={fs}
        fontWeight={art.font === 'serif' ? 500 : 700}
        fontFamily={art.font === 'serif' ? "'Newsreader',serif" : "'IBM Plex Sans Arabic','Inter Tight',sans-serif"}
        fontStyle={art.font === 'serif' ? 'italic' : 'normal'}
        textAnchor="middle"
        dominantBaseline="central"
        letterSpacing={-0.5}
      >{art.text}</text>
    </g>
  )
}

export function PatchSVG({ art, className }: { art: Art; className?: string }) {
  if (art.kind === 'img') return <img src={art.src} alt="" loading="lazy" decoding="async" className={className} style={{ display: 'block', width: '100%', height: 'auto' }} />
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden="true">
      <PatchArt art={art} />
    </svg>
  )
}

// تعريفات مشتركة (قماش + ظل) — بتنحط مرة وحدة بالتطبيق
export function ArtDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <pattern id="weave" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="3" height="3" fill="none" />
          <path d="M0 0v3" stroke="#000" strokeOpacity="0.14" strokeWidth="1" />
          <path d="M0 0h3" stroke="#fff" strokeOpacity="0.10" strokeWidth="1" />
        </pattern>
        <linearGradient id="patchBevel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.42" />
          <stop offset="42%" stop-color="#ffffff" stop-opacity="0" />
          <stop offset="100%" stop-color="#000000" stop-opacity="0.30" />
        </linearGradient>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" stitchTiles="stitch" result="n" />
          <feColorMatrix in="n" type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.16" />
          </feComponentTransfer>
        </filter>
      </defs>
    </svg>
  )
}
