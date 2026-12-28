// رسومات خطية بسيطة لتصنيفات الباتشات — بنفس روح رسومات الأصل
export function CatSketch({ id }: { id: string }) {
  const c = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (id) {
    case 'palestine':
      return (<svg viewBox="0 0 120 90" aria-hidden="true">
        <path {...c} d="M18 60c6-6 10-14 14-22 3-6 8-9 15-9 9 0 14 4 20 10 5 5 12 7 20 8 6 1 11 3 15 7" />
        <path {...c} d="M18 60c4 6 10 10 18 12 10 2 20 0 28-4 9-4 16-10 22-17" />
      </svg>)
    case 'arabic':
      return (<svg viewBox="0 0 120 90" aria-hidden="true">
        <path {...c} d="M30 55c8-16 18-24 30-24s20 8 24 18" />
        <path {...c} d="M40 62c10-6 22-8 34-6" />
        <circle {...c} cx="78" cy="34" r="3" />
      </svg>)
    case 'coffee':
      return (<svg viewBox="0 0 120 90" aria-hidden="true">
        <path {...c} d="M32 34h44v18a14 14 0 0 1-14 14H46a14 14 0 0 1-14-14z" />
        <path {...c} d="M76 40h8a8 8 0 0 1 0 16h-8" />
        <path {...c} d="M40 26c0-4 4-4 4-8M54 26c0-4 4-4 4-8" />
      </svg>)
    case 'sport':
      return (<svg viewBox="0 0 120 90" aria-hidden="true">
        <path {...c} d="M42 24h36v10a18 18 0 0 1-36 0z" />
        <path {...c} d="M42 30H30a8 8 0 0 0 12 12M78 30h12a8 8 0 0 1-12 12" />
        <path {...c} d="M60 52v12M48 66h24" />
      </svg>)
    case 'cars':
      return (<svg viewBox="0 0 120 90" aria-hidden="true">
        <path {...c} d="M22 58c2-10 6-14 14-16l10-6c6-3 14-3 20 0l10 6c8 2 12 6 14 16" />
        <path {...c} d="M22 58h68" />
        <circle {...c} cx="40" cy="60" r="6" />
        <circle {...c} cx="74" cy="60" r="6" />
      </svg>)
    case 'gym':
      return (<svg viewBox="0 0 120 90" aria-hidden="true">
        <path {...c} d="M38 34v22M46 30v30M74 30v30M82 34v22M46 45h28" />
      </svg>)
    case 'all':
      return (<svg viewBox="0 0 120 90" aria-hidden="true">
        <rect {...c} x="24" y="18" width="30" height="24" rx="3" />
        <rect {...c} x="66" y="18" width="30" height="24" rx="3" />
        <rect {...c} x="24" y="50" width="30" height="24" rx="3" />
        <rect {...c} x="66" y="50" width="30" height="24" rx="3" />
      </svg>)
    default:
      return (<svg viewBox="0 0 120 90" aria-hidden="true">
        <path {...c} d="M30 40h26v26a8 8 0 0 1-8 8H38a8 8 0 0 1-8-8z" />
        <path {...c} d="M56 46h8a7 7 0 0 1 0 14h-8" />
        <path {...c} d="M36 32c0-4 4-4 4-8" />
        <path {...c} d="M70 30l6 6M76 30l-6 6" />
      </svg>)
  }
}
