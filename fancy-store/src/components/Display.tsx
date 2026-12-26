import { useEffect, useRef } from 'react'
import { photo } from '../lib/photos'
import { play } from '../lib/sound'
import { reducedMotion } from '../three/stage'

/** Cut-out photos on threads, like the front of a fancy store. `hold` is where the thread meets the piece. */
const PIECES = [
  { id: 'kada', cut: 'temple-pair', x: 13, drop: 24, w: 1.25, hold: 0.62, name: 'Filigree bangle pair' }, { id: 'claw', cut: 'claw', x: 31, drop: 9, w: 0.9, hold: 0.48, name: 'Claw clip' },
  { id: 'chandbali', cut: 'chandbali', x: 47, drop: 22, w: 0.82, hold: 0.47, name: 'Chandbali earring' }, { id: 'chandbali', cut: 'chandbali', x: 59, drop: 13, w: 0.82, hold: 0.47, name: 'Chandbali earring' },
  { id: 'scrunchie', cut: 'scrunchie', x: 75, drop: 27, w: 0.98, hold: 0.62, name: 'Satin scrunchie' }, { id: 'flower', cut: 'flower-clip', x: 90, drop: 10, w: 0.82, hold: 0.49, name: 'Flower claw clip' },
]
export function HangingDisplay() {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = box.current!, still = reducedMotion()
    const els = [...root.querySelectorAll<HTMLElement>('.hang')], s = els.map((el, i) => ({ el, a: still ? 0 : -0.3 - i * 0.012, v: 0, held: false, moved: 0, rung: 0 }))
    let raf = 0, last = 0
    const frame = (t: number) => {
      const dt = Math.min(0.04, (t - (last || t)) / 1000); last = t
      s.forEach((p, i) => {
        if (!p.held) { const wind = still ? 0 : Math.sin(t / 1300 + i * 1.7) * 0.16; p.v += (-Math.sin(p.a) * 15 + wind) * dt; p.v *= Math.exp(-dt * 0.75); p.a += p.v * dt }
        p.el.style.transform = `rotate(${p.a.toFixed(4)}rad)`
      })
      if (scrollY < innerHeight) raf = requestAnimationFrame(frame); else raf = 0
    }
    const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame) } }
    wake(); addEventListener('scroll', wake, { passive: true })
    const brush = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      s.forEach((p) => {
        if (p.held) return
        const r = p.el.querySelector('img')!.getBoundingClientRect()
        if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) { p.v = Math.max(-3, Math.min(3, p.v - e.movementX * 0.012)); if (Math.abs(e.movementX) > 5 && performance.now() - p.rung > 500) { p.rung = performance.now(); play('bell', 0.5) } }
      })
    }
    root.addEventListener('pointermove', brush)
    const off = s.map((p) => {
      const a = p.el.querySelector('a')!; let x0 = 0
      const down = (e: PointerEvent) => { p.held = true; p.moved = 0; x0 = e.clientX; a.setPointerCapture(e.pointerId) }
      const move = (e: PointerEvent) => { if (!p.held) return; p.moved = Math.max(p.moved, Math.abs(e.clientX - x0)); if (p.moved < 5) return; const r = root.getBoundingClientRect(), to = -Math.atan2(e.clientX - r.left - p.el.offsetLeft, Math.max(60, e.clientY - r.top)); p.v = Math.max(-6, Math.min(6, (to - p.a) * 14)); p.a = to }
      const up = () => { if (p.held && p.moved > 5) play('bell'); p.held = false }
      const click = (e: MouseEvent) => { if (p.moved > 5) e.preventDefault() }
      a.addEventListener('pointerdown', down); a.addEventListener('pointermove', move); a.addEventListener('pointerup', up); a.addEventListener('pointercancel', up); a.addEventListener('click', click)
      return () => { a.removeEventListener('pointerdown', down); a.removeEventListener('pointermove', move); a.removeEventListener('pointerup', up); a.removeEventListener('pointercancel', up); a.removeEventListener('click', click) }
    })
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', wake); root.removeEventListener('pointermove', brush); off.forEach((f) => f()) }
  }, [])
  return (
    <div className="display" ref={box}>{PIECES.map((p, i) => (
      <div key={i} className="hang" style={{ left: `${p.x}%`, '--drop': p.drop, '--w': p.w, '--hold': p.hold, '--i': i } as React.CSSProperties}>
        <div className="in"><i /><a href={`#item-${p.id}`} draggable={false} aria-label={p.name}><img src={photo(`cut/${p.cut}`)} alt="" draggable={false} /></a></div></div>))}</div>
  )
}
