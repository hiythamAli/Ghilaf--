// اشتقاق ألوان المسرح من لون الكفر (تفتيح للخلفية، تغميق للنص)
export function hexToHsl(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16) / 255
  const g = parseInt(h.slice(2, 4), 16) / 255
  const b = parseInt(h.slice(4, 6), 16) / 255
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b)
  const l = (mx + mn) / 2
  let s = 0, hue = 0
  if (mx !== mn) {
    const d = mx - mn
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn)
    if (mx === r) hue = ((g - b) / d + (g < b ? 6 : 0))
    else if (mx === g) hue = (b - r) / d + 2
    else hue = (r - g) / d + 4
    hue *= 60
  }
  return [Math.round(hue), Math.round(s * 100), Math.round(l * 100)]
}

export function tintOf(hex: string): string {
  const [h, s] = hexToHsl(hex)
  const sat = Math.min(s, 42)
  return `hsl(${h} ${sat}% 89%)`
}

export function accentOf(hex: string): string {
  const [h, s, l] = hexToHsl(hex)
  const sat = Math.min(Math.max(s, 6), 48)
  const light = l > 66 ? 42 : Math.min(l, 34)
  return `hsl(${h} ${sat}% ${light}%)`
}
