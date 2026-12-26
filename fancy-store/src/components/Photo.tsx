import { useEffect, useRef, useState } from 'react'
import { LOW, stockText, totals } from '../data/products'
import type { Product } from '../data/products'
import { rupees } from '../data/store'
import { dye, dyedPicture, photo } from '../lib/photos'

/** A cut-out photo recoloured on the spot. */
export function Dyed({ name, hex, label }: { name: string; hex: string; label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let live = true
    void dye(name, hex).then((src) => {
      const c = ref.current; if (!live || !c) return
      c.width = src.width; c.height = src.height; c.getContext('2d')!.drawImage(src, 0, 0)
    }).catch(() => {})
    return () => { live = false }
  }, [name, hex])
  return <canvas ref={ref} className="dyed" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })} />
}

/** The best picture we have of one colour: its own photo, a recoloured cut-out, or the main photo. */
export function Pic({ p, i, alt }: { p: Product; i: number; alt: string }) {
  const v = p.colours[i]
  if (!v?.photo && p.dye && i > 0) return <span className="pic cut"><Dyed name={p.dye} hex={v.hex} label={alt} /></span>
  return <span className="pic"><img src={photo(v?.photo || p.photo)} alt={alt} loading="lazy" width="600" height="600" /></span>
}

export const Stock = ({ n }: { n: number }) => <em className={`stock ${n === 0 ? 'out' : n <= LOW ? 'low' : ''}`}>{stockText(n)}</em>

/** One product in a grid or row. */
export function Card({ p }: { p: Product }) {
  const n = totals(p).left
  return (
    <article className={`card ${n ? '' : 'gone'}`}><a href={`#item-${p.id}`}>
      <Pic p={p} i={0} alt={p.name} /><b>{p.design || p.name}</b><span>{p.name}</span><strong>{rupees(p.price)}</strong><Stock n={n} />
      {p.colours.length > 1 && <span className="dots" aria-label={`${p.colours.length} colours`}>{p.colours.slice(0, 6).map((v) => <i key={v.name} style={{ background: v.hex }} />)}</span>}</a></article>
  )
}

const ZOOM = 2.3
/** A photo with a jeweller's glass: it follows the mouse and goes when the mouse leaves. By touch, tap to bring it out, drag it, and tap elsewhere to put it away. */
export function Loupe({ name, tint, alt }: { name: string; tint?: string; alt: string }) {
  const box = useRef<HTMLDivElement>(null), img = useRef<HTMLImageElement>(null), [at, setAt] = useState({ x: 0.5, y: 0.5 }), [on, setOn] = useState(false), [size, setSize] = useState({ w: 0, h: 0, nw: 1, nh: 1 })
  const [made, setMade] = useState({ key: '', src: '' }), key = tint ? `${name} ${tint}` : ''
  useEffect(() => {
    if (!tint) return
    let live = true
    void dyedPicture(name, tint).then((src) => { if (live) setMade({ key: `${name} ${tint}`, src }) }).catch(() => {})
    return () => { live = false }
  }, [name, tint])
  const src = !tint ? photo(name) : made.key === key ? made.src : ''
  const read = () => { const b = box.current, i = img.current; if (b) setSize({ w: b.clientWidth, h: b.clientHeight, nw: i?.naturalWidth || 1, nh: i?.naturalHeight || 1 }) }
  useEffect(() => {
    const ro = new ResizeObserver(read); ro.observe(box.current!)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    if (!on) return
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOn(false) }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [on])
  const put = (x: number, y: number) => { setAt({ x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)) }); setOn(true) }
  const point = (e: { clientX: number; clientY: number }) => { const r = box.current!.getBoundingClientRect(); put((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height) }
  // A photo fills its box and a recoloured cut-out fits inside it, so work out where the picture sits before enlarging the same spot.
  const k = Math[tint ? 'min' : 'max'](size.w / size.nw, size.h / size.nh), iw = size.nw * k, ih = size.nh * k, ox = (iw - size.w) / 2, oy = (ih - size.h) / 2
  const px = at.x * size.w, py = at.y * size.h, d = Math.max(104, Math.min(150, size.w * 0.24))
  return (
    <div className={`loupe ${tint ? 'cut' : ''}`} ref={box} onPointerMove={(e) => e.pointerType === 'mouse' && point(e)} onPointerLeave={(e) => e.pointerType === 'mouse' && setOn(false)} onClick={point}>
      {src && <img ref={img} src={src} alt={alt} onLoad={read} />}
      <div className={`lens ${on && src ? 'on' : ''}`} role="slider" tabIndex={0} aria-label="Magnifying glass. Use the arrow keys to move it." aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(at.x * 100)} aria-valuetext={`${Math.round(at.x * 100)}% across, ${Math.round(at.y * 100)}% down`}
        style={{ width: d, height: d, transform: `translate(${px - d / 2}px,${py - d / 2}px)`, backgroundImage: src ? `url("${src}")` : undefined, backgroundSize: `${iw * ZOOM}px ${ih * ZOOM}px`, backgroundPosition: `${d / 2 - (px + ox) * ZOOM}px ${d / 2 - (py + oy) * ZOOM}px` }}
        onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setOn(true) }} onBlur={() => setOn(false)}
        onPointerDown={(e) => { if (e.pointerType !== 'mouse') e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={(e) => { if (e.pointerType !== 'mouse' && e.currentTarget.hasPointerCapture(e.pointerId)) point(e) }}
        onKeyDown={(e) => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m) { e.preventDefault(); put(at.x + m[0] * 0.05, at.y + m[1] * 0.05) } else if (e.key === 'Escape') setOn(false) }} />
    </div>
  )
}
