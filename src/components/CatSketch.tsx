// رسومات خطية يدوية لتصنيفات الباتشات — بنفس روح رسومات الأصل (خط رفيع وتفاصيل)
export function CatSketch({ id }: { id: string }) {
  const c = {
    fill: 'none', stroke: 'currentColor', strokeWidth: 1.25,
    strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const,
  }
  const dash = { ...c, strokeDasharray: '3 3' }
  switch (id) {
    case 'palestine':
      return (<svg viewBox="0 0 120 90" aria-hidden="true">
        <path {...c} d="M14 63c3-2 5-5 7-9 2-3 5-4 9-4 3 0 5 1 7 3 3 3 5 6 9 8 4 2 9 2 13 1 4-1 8-3 11-6 2-2 4-4 7-5 3-1 6 0 8 2 2 2 3 5 6 6" />
        <path {...c} d="M14 63c2 5 6 8 11 9 6 1 12 0 17-2 6-2 11-6 16-10" />
        <path {...dash} d="M22 70c8 4 18 5 27 2 8-3 14-9 19-16" />
        <path {...c} d="M74 30c3 0 5 2 5 5s-2 5-5 5-5-2-5-5 2-5 5-5Z" />
        <path {...c} d="M74 40v9m-4 0h8" />
        <path {...c} d="M96 22c3 4 5 8 5 12 0 4-2 6-5 6s-5-2-5-6c0-4 2-8 5-12Z" />
      </svg>)
    case 'arabic':
      return (<svg viewBox="0 0 120 90" aria-hidden="true">
        <path {...c} d="M24 58c6-2 10-7 13-14 2-5 6-8 11-8 4 0 7 2 9 6 2 4 6 6 11 6 5 0 10-2 14-6" />
        <path {...c} d="M32 66c10-3 20-3 30 0 8 2 16 2 24-1" />
        <circle {...c} cx="36" cy="30" r="2.2" />
        <circle {...c} cx="52" cy="26" r="2.2" />
        <circle {...c} cx="70" cy="30" r="2.2" />
        <path {...dash} d="M24 72h72" />
      </svg>)
    case 'coffee':
      return (<svg viewBox="0 0 120 90" aria-hidden="true">
        <path {...c} d="M44 30h26l-3 34a7 7 0 0 1-7 6H54a7 7 0 0 1-7-6Z" />
        <path {...c} d="M44 38h26" />
        <path {...c} d="M57 30c0-6 4-9 9-9 3 0 5 2 5 4s-2 3-4 3" />
        <path {...c} d="M70 34c8 2 13 8 13 16 0 6-3 10-8 12" />
        <path {...c} d="M42 40c-6 4-9 10-9 16 0 5 2 9 5 12" />
        <path {...c} d="M76 76h18c2 0 3 1 3 3H73c0-2 1-3 3-3Z" />
        <path {...c} d="M36 24c-2-4 2-6 0-10M46 22c-2-4 2-6 0-10" />
      </svg>)
    case 'sport':
      return (<svg viewBox="0 0 120 90" aria-hidden="true">
        <path {...c} d="M42 18h36v16c0 10-8 18-18 18s-18-8-18-18Z" />
        <path {...c} d="M42 24H31c-3 0-4 3-3 6 2 6 6 9 11 10" />
        <path {...c} d="M78 24h11c3 0 4 3 3 6-2 6-6 9-11 10" />
        <path {...c} d="M60 52v10" />
        <path {...c} d="M52 62h16l3 8H49Z" />
        <path {...c} d="M46 70h28" />
        <path {...c} d="M60 26l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1Z" />
      </svg>)
    case 'cars':
      return (<svg viewBox="0 0 120 90" aria-hidden="true">
        <path {...c} d="M16 58c0-4 1-7 4-8l10-4 8-9c3-3 7-5 12-5h16c5 0 9 2 12 5l7 8 12 4c3 1 5 4 5 8v5H16Z" />
        <path {...c} d="M40 44h40" />
        <path {...c} d="M44 46v-9c0-2 1-3 3-3h9v12M64 34h9c2 0 3 1 4 3l4 7" />
        <path {...c} d="M16 63h88" />
        <circle {...c} cx="38" cy="63" r="8" />
        <circle {...c} cx="82" cy="63" r="8" />
        <circle {...c} cx="38" cy="63" r="3" />
        <circle {...c} cx="82" cy="63" r="3" />
        <path {...c} d="M20 52h8M92 52h8" />
      </svg>)
    case 'gym':
      return (<svg viewBox="0 0 120 90" aria-hidden="true">
        <path {...c} d="M30 30v30M38 24v42M82 24v42M90 30v30M38 45h44" />
        <path {...c} d="M22 38v14M98 38v14" />
        <path {...c} d="M46 45h6M68 45h6" />
      </svg>)
    case 'life':
      return (<svg viewBox="0 0 120 90" aria-hidden="true">
        <path {...c} d="M60 66S30 50 30 35c0-7 6-12 13-12 6 0 11 3 17 10 6-7 11-10 17-10 7 0 13 5 13 12 0 15-30 31-30 31Z" />
        <path {...c} d="M22 45h14l5-9 6 18 6-13 4 4h19" />
      </svg>)
    case 'all':
      return (<svg viewBox="0 0 120 90" aria-hidden="true">
        <rect {...c} x="22" y="16" width="34" height="26" rx="4" />
        <rect {...dash} x="26" y="20" width="26" height="18" rx="2" />
        <rect {...c} x="64" y="16" width="34" height="26" rx="13" />
        <rect {...dash} x="68" y="20" width="26" height="18" rx="9" />
        <circle {...c} cx="39" cy="60" r="13" />
        <circle {...dash} cx="39" cy="60" r="9" />
        <rect {...c} x="64" y="48" width="34" height="26" rx="4" transform="rotate(-8 81 61)" />
      </svg>)
    default:
      return (<svg viewBox="0 0 120 90" aria-hidden="true">
        <path {...c} d="M30 40h26v26a8 8 0 0 1-8 8H38a8 8 0 0 1-8-8z" />
        <path {...c} d="M56 46h8a7 7 0 0 1 0 14h-8" />
        <path {...c} d="M36 32c0-4 4-4 4-8" />
      </svg>)
  }
}
