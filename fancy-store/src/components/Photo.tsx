import { useEffect, useRef, useState } from 'react'
import { LOW, stockText, totals } from '../data/products'
import type { Product } from '../data/products'
import { rupees } from '../data/store'
import { dye, photo } from '../lib/photos'
import type { Finish } from '../lib/photos'

/** A cut-out photo recoloured on the spot. */
export function Dyed({ name, hex, finish = 'plain', label }: { name: string; hex: string; finish?: Finish; label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let live = true
    void dye(name, hex, finish).then((src) => {
      const c = ref.current; if (!live || !c) return
      c.width = src.width; c.height = src.height; c.getContext('2d')!.drawImage(src, 0, 0)
    }).catch(() => {})
    return () => { live = false }
  }, [name, hex, finish])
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
/** A photo with a jeweller's glass over it: follow with the mouse, drag by touch, or use the arrow keys. */
export function Loupe({ name, alt }: { name: string; alt: string }) {
  const box = useRef<HTMLDivElement>(null), img = useRef<HTMLImageElement>(null), [at, setAt] = useState({ x: 0.78, y: 0.78 }), [size, setSize] = useState({ w: 0, h: 0, nw: 1, nh: 1 })
  useEffect(() => {
    const b = box.current!, i = img.current!
    const read = () => setSize({ w: b.clientWidth, h: b.clientHeight, nw: i.naturalWidth || 1, nh: i.naturalHeight || 1 })
    const ro = new ResizeObserver(read); ro.observe(b); i.addEventListener('load', read)
    return () => { ro.disconnect(); i.removeEventListener('load', read) }
  }, [])
  const put = (x: number, y: number) => setAt({ x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)) })
  const point = (e: React.PointerEvent) => { const r = box.current!.getBoundingClientRect(); put((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height) }
  // The photo fills its box, so find how much of it is cropped before enlarging the same spot.
  const k = Math.max(size.w / size.nw, size.h / size.nh), iw = size.nw * k, ih = size.nh * k, ox = (iw - size.w) / 2, oy = (ih - size.h) / 2
  const px = at.x * size.w, py = at.y * size.h, d = Math.min(230, size.w * 0.42)
  return (
    <div className="loupe" ref={box} onPointerMove={(e) => e.pointerType === 'mouse' && point(e)} onClick={(e) => point(e as unknown as React.PointerEvent)}>
      <img ref={img} src={photo(name)} alt={alt} />
      <div className="lens" role="slider" tabIndex={0} aria-label="Magnifying glass. Use the arrow keys to move it." aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(at.x * 100)} aria-valuetext={`${Math.round(at.x * 100)}% across, ${Math.round(at.y * 100)}% down`}
        style={{ width: d, height: d, transform: `translate(${px - d / 2}px,${py - d / 2}px)`, backgroundImage: `url("${photo(name)}")`, backgroundSize: `${iw * ZOOM}px ${ih * ZOOM}px`, backgroundPosition: `${d / 2 - (px + ox) * ZOOM}px ${d / 2 - (py + oy) * ZOOM}px` }}
        onPointerDown={(e) => { if (e.pointerType !== 'mouse') e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={(e) => { if (e.pointerType !== 'mouse' && e.currentTarget.hasPointerCapture(e.pointerId)) point(e) }}
        onKeyDown={(e) => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m) { e.preventDefault(); put(at.x + m[0] * 0.05, at.y + m[1] * 0.05) } }} />
    </div>
  )
}
