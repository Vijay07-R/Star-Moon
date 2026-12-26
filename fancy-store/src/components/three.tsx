import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Paint } from '../three/kit'
import { LetterView } from '../three/lettering'
import type { ModelId } from '../three/models'
import { stage } from '../three/stage'
import { ProductViewer } from '../three/viewer'

/** A heading whose letters are solid. The real text stays underneath for reading, search and wrapping. */
export function Heading3D({ as: Tag = 'h2', children, face = '#f4e648', side = '#8d0641', className = '' }: { as?: 'h1' | 'h2' | 'h3' | 'span'; children: string; face?: string; side?: string; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), text = useRef<HTMLSpanElement>(null), [on, setOn] = useState(false)
  useEffect(() => {
    if (!stage().ok) return
    let v: LetterView | null = null, dead = false
    void document.fonts.load('800 40px "Anek Tamil Variable"', children).then(() => {
      if (dead || !canvas.current || !text.current) return
      v = new LetterView(canvas.current, text.current, face, side); setOn(true)
    })
    return () => { dead = true; v?.dispose() }
  }, [children, face, side])
  return <Tag className={`h3d ${on ? 'on' : ''} ${className}`} style={{ color: face }}><span ref={text}>{children}</span><canvas ref={canvas} aria-hidden="true" /></Tag>
}

type Markers = Record<string, { x: number; y: number; front: boolean }>
interface ModelProps {
  id: ModelId; paint: Paint; label: string; apart?: number; spin?: boolean; hoverSpin?: boolean; full?: boolean; entrance?: boolean
  onTap?: (part: string | null) => void; children?: ReactNode
  markers?: { key: string; name: string }[]; chosen?: string | null; onMarker?: (key: string) => void
  handle?: (v: ProductViewer | null) => void
}
/** One product you can turn with a finger, mouse or the arrow keys. */
export function Model3D({ id, paint, label, apart = 0, spin = false, hoverSpin = true, full = false, entrance = true, onTap, markers, chosen, onMarker, handle, children }: ModelProps) {
  const canvas = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDivElement>(null), viewer = useRef<ProductViewer | null>(null), tap = useRef(onTap)
  const [failed] = useState(() => !stage().ok)
  useEffect(() => { tap.current = onTap })
  useEffect(() => {
    const c = canvas.current
    if (!c || !stage().ok) return
    // Build only when the piece is about to be seen.
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || viewer.current) return
      const v = new ProductViewer(c, id, paint, { entrance }); viewer.current = v
      v.autoSpin = spin; v.setApart(apart); v.onTap = (p) => tap.current?.(p)
      if (markers) v.onMarkers = place
      handle?.(v); io.disconnect()
    }, { rootMargin: '250px' })
    const place = (at: Markers) => box.current?.querySelectorAll<HTMLElement>('[data-part]').forEach((el) => {
      const p = at[el.dataset.part!]; if (p) { el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; el.classList.toggle('behind', !p.front) }
    })
    io.observe(c)
    // On touch screens the piece nearest the middle of the screen turns by itself.
    const mid = matchMedia('(hover: none)').matches && hoverSpin
      ? new IntersectionObserver(([e]) => { if (viewer.current) { viewer.current.autoSpin = spin || e.isIntersecting; stage().wake() } }, { rootMargin: '-38% 0px -38% 0px' }) : null
    mid?.observe(c)
    return () => { io.disconnect(); mid?.disconnect(); viewer.current?.dispose(); viewer.current = null; handle?.(null) }
    // The viewer lives as long as the product; colours and sliders update it below.
    // oxlint-disable-next-line react/exhaustive-deps
  }, [id])
  useEffect(() => viewer.current?.setPaint(paint), [paint])
  useEffect(() => viewer.current?.setApart(apart), [apart])
  const hover = (on: boolean) => { if (viewer.current && hoverSpin) { viewer.current.autoSpin = spin || on; stage().wake() } }
  return (
    <div className={`model ${full ? 'full' : ''}`} ref={box} onPointerEnter={(e) => e.pointerType === 'mouse' && hover(true)} onPointerLeave={(e) => e.pointerType === 'mouse' && hover(false)}>
      <canvas ref={canvas} tabIndex={0} role="img" aria-label={`${label}. 3D view: drag or use the arrow keys to turn it.`} />
      {failed && <p className="no3d">3D is switched off in this browser. {label}</p>}
      {markers && <div className={`markers ${apart > 0.35 ? 'show' : ''}`}>{markers.map((m) => (
        <button key={m.key} type="button" data-part={m.key} className={chosen === m.key ? 'chosen' : ''} onClick={() => onMarker?.(m.key)} tabIndex={apart > 0.35 ? 0 : -1}><i /><span>{m.name}</span></button>))}</div>}
      {children}
    </div>
  )
}
