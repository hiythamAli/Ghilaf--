// أصوات مولّدة بـ Web Audio — بدون أي ملف خارجي
let ctx: AudioContext | null = null
function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const C = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!C) return null
  if (!ctx) ctx = new C()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

// احتكاك ناعم: ضجيج مُرشَّح + هبطة خفيفة، لما ينزل الباتش على الكفر
export function frictionSound() {
  const c = ac()
  if (!c) return
  const t0 = c.currentTime
  const dur = 0.16
  const len = Math.floor(c.sampleRate * dur)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) {
    const p = i / len
    // ضجيج يتلاشى بسرعة + خشونة خفيفة تحاكي ملمس القماش
    const env = Math.pow(1 - p, 2.6)
    const grain = 0.55 + 0.45 * Math.sin(p * Math.PI * 9)
    data[i] = (Math.random() * 2 - 1) * env * grain
  }
  const src = c.createBufferSource()
  src.buffer = buf
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(1750, t0)
  bp.frequency.exponentialRampToValueAtTime(820, t0 + dur)
  bp.Q.value = 0.9
  const hp = c.createBiquadFilter()
  hp.type = 'highpass'
  hp.frequency.value = 320
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(0.32, t0 + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  src.connect(bp).connect(hp).connect(g).connect(c.destination)
  src.start(t0)
  src.stop(t0 + dur + 0.02)

  // هبطة خفيفة تعطي إحساس الالتصاق
  const osc = c.createOscillator()
  const og = c.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(180, t0)
  osc.frequency.exponentialRampToValueAtTime(92, t0 + 0.1)
  og.gain.setValueAtTime(0.0001, t0)
  og.gain.exponentialRampToValueAtTime(0.14, t0 + 0.008)
  og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13)
  osc.connect(og).connect(c.destination)
  osc.start(t0)
  osc.stop(t0 + 0.15)
}

// نقرة خفيفة للتحريك/الدوران
export function tickSound(kind = 0) {
  const c = ac()
  if (!c) return
  const t0 = c.currentTime
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'triangle'
  o.frequency.setValueAtTime(kind ? 900 : 620, t0)
  o.frequency.exponentialRampToValueAtTime(kind ? 520 : 380, t0 + 0.05)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(0.07, t0 + 0.006)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.07)
  o.connect(g).connect(c.destination)
  o.start(t0)
  o.stop(t0 + 0.08)
}

// صوت فتح/إغلاق الشيت: نبضة قصيرة ناعمة
export function popSound(open = true) {
  const c = ac(); if (!c) return
  const t0 = c.currentTime
  const o = c.createOscillator(); const g = c.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(open ? 300 : 220, t0)
  o.frequency.exponentialRampToValueAtTime(open ? 520 : 150, t0 + 0.09)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(0.09, t0 + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12)
  o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + 0.14)
}

// صوت الإضافة للسلة: طرقة منخفضة + نقرة
export function bagSound() {
  const c = ac(); if (!c) return
  const t0 = c.currentTime
  const o = c.createOscillator(); const g = c.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(150, t0)
  o.frequency.exponentialRampToValueAtTime(70, t0 + 0.12)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18)
  o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + 0.2)
  tickSound(1)
}

// صوت تمرير الكفرات: هوشة قصيرة
export function swipeSound() {
  const c = ac(); if (!c) return
  const t0 = c.currentTime, dur = 0.22
  const len = Math.floor(c.sampleRate * dur)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) { const p = i / len; d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * p) }
  const src = c.createBufferSource(); src.buffer = buf
  const f = c.createBiquadFilter(); f.type = 'lowpass'
  f.frequency.setValueAtTime(900, t0); f.frequency.linearRampToValueAtTime(2400, t0 + dur)
  const g = c.createGain(); g.gain.value = 0.1
  src.connect(f).connect(g).connect(c.destination); src.start(t0); src.stop(t0 + dur + 0.02)
}

// فتح قناة الصوت من أول لمسة (شرط المتصفحات)
export function unlockAudio() { const c = ac(); if (c && c.state === 'suspended') void c.resume() }
