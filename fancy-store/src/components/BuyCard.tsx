import { useEffect, useRef, useState } from 'react'
import { left } from '../data/products'
import type { Product } from '../data/products'
import { rupees } from '../data/store'
import { useBag } from '../lib/bag'
import { firstIn, lineOf } from '../lib/line'
import { useShop } from '../lib/shop'
import { Pic, Stock } from './Photo'

/** A product that can be bought from the list: pick a colour, add it, carry on shopping. */
export function BuyCard({ p }: { p: Product }) {
  const [at, setAt] = useState(() => firstIn(p)), [done, setDone] = useState(false), timer = useRef(0), bag = useBag(), { leftOf } = useShop()
  useEffect(() => () => clearTimeout(timer.current), [])
  const i = Math.min(at, p.colours.length - 1), v = p.colours[i], n = left(v)
  const full = bag.lines.filter((l) => l.id === p.id && l.colour === v.name).reduce((t, l) => t + l.qty, 0) >= leftOf(p.id, v.name)
  const add = () => { bag.add(lineOf(p, i), false); setDone(true); clearTimeout(timer.current); timer.current = window.setTimeout(() => setDone(false), 1400) }
  return (
    <article className={`card buy ${n ? '' : 'gone'}`}>
      <a href={`#item-${p.id}`}><Pic p={p} i={i} alt={`${p.name}, ${v.name}`} /><b>{p.design || p.name}</b><span>{p.name}{p.colours.length > 1 && `, ${v.name}`}</span><strong>{rupees(p.price)}</strong><Stock n={n} /></a>
      {p.colours.length > 1 && <div className="hues" role="group" aria-label={`Colour of ${p.name}`}>{p.colours.map((c, k) => <button key={c.name} type="button" aria-label={`${c.name}${left(c) ? '' : ', sold out'}`} title={c.name} aria-pressed={k === i} onClick={() => setAt(k)}><i style={{ background: c.hex }} /></button>)}</div>}
      <button type="button" className="chip solid" disabled={!n || full} onClick={add} aria-label={`Add ${p.design || p.name} to cart`}>{!n ? 'Sold out' : done ? 'Added' : full ? 'All in your cart' : 'Add to cart'}</button>
    </article>
  )
}
