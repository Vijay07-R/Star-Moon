/** Small synthesised shop sounds: no audio files to download. */
let ctx: AudioContext | null = null
let muted = false
try { muted = localStorage.getItem('minukku-muted') === '1' } catch { /* storage may be blocked */ }

export const isMuted = () => muted
export function setMuted(m: boolean) {
  muted = m
  try { localStorage.setItem('minukku-muted', m ? '1' : '0') } catch { /* fine without it */ }
}

function strike(partials: number[], base: number, decay: number, gain: number, delay = 0) {
  if (muted) return
  // Browsers only allow sound after a real press; before that, stay silent.
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    const t = ctx.currentTime + delay
    partials.forEach((ratio, i) => {
      const o = ctx!.createOscillator(), g = ctx!.createGain(), d = decay / (1 + i * 0.6)
      o.frequency.value = base * ratio
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain / (i + 1.4), t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + d)
      o.connect(g).connect(ctx!.destination); o.start(t); o.stop(t + d + 0.02)
    })
  } catch { /* no audio on this device */ }
}
const vary = (n: number) => 1 + (Math.random() - 0.5) * n
export type Sound = 'glass' | 'bell' | 'metal' | 'soft'
export function play(kind: Sound, level = 1, delay = 0) {
  if (kind === 'glass') strike([1, 1.58, 2.41, 3.2], 2500 * vary(0.3), 0.32, 0.06 * level, delay)
  else if (kind === 'bell') strike([1, 2.02, 2.76, 4.1], 3300 * vary(0.35), 0.5, 0.045 * level, delay)
  else if (kind === 'metal') strike([1, 2.32, 3.9], 1150 * vary(0.2), 0.7, 0.05 * level, delay)
  else strike([1, 1.5], 230 * vary(0.2), 0.13, 0.12 * level, delay)
}
