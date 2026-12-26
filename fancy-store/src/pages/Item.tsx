import { useRef, useState } from 'react'
import { BangleButton } from '../components/BangleButton'
import { Heading3D, Model3D } from '../components/three'
import { PRODUCTS } from '../data/products'
import type { Product } from '../data/products'
import { rupees } from '../data/store'
import { useBag } from '../lib/bag'
import { play } from '../lib/sound'
import type { ProductViewer } from '../three/viewer'

const TONE: Record<Product['kind'], [string, string, string]> = { Bangles: ['rani', '#f4e648', '#8d0641'], Jewellery: ['peacock', '#f4e648', '#c4105e'], Hair: ['lemon', '#c4105e', '#04383d'], Beauty: ['jasmine', '#c4105e', '#04383d'], Bags: ['peacock', '#f4e648', '#c4105e'] }
export function Item({ item }: { item: Product }) {
  const [colour, setColour] = useState(0), [apart, setApart] = useState(0), [part, setPart] = useState<string | null>(null)
  const view = useRef<ProductViewer | null>(null), bag = useBag()
  const [tone, face, side] = TONE[item.kind], paint = item.colours[colour], shown = item.parts.find((p) => p.key === part), at = PRODUCTS.indexOf(item), next = PRODUCTS[(at + 1) % PRODUCTS.length], prev = PRODUCTS[(at + PRODUCTS.length - 1) % PRODUCTS.length]
  const choose = (k: string | null) => { if (!k) return; setPart(k); play('glass', 0.5) }
  return (
    <>
      <section className={`item ${tone}`}>
        <div className="viewer">
          <Model3D id={item.id} paint={paint} label={item.name} apart={apart} full hoverSpin={false} onTap={choose} markers={item.parts} chosen={part} onMarker={choose} handle={(v) => { view.current = v }}>
            <div className="zoom"><button type="button" aria-label="Zoom in" onClick={() => view.current?.zoomBy(1.25)}>+</button><button type="button" aria-label="Zoom out" onClick={() => view.current?.zoomBy(0.8)}>−</button><button type="button" onClick={() => view.current?.reset()}>Reset</button></div>
          </Model3D>
          <div className="open-up"><label htmlFor="apart">Open it up</label><input id="apart" type="range" min="0" max="1" step="0.01" value={apart} onChange={(e) => setApart(+e.target.value)} /></div>
          <p className="tell" role="status">{shown ? <><b>{shown.name}</b> {shown.made}</> : 'Drag to turn it any way. Tap a part to see what it is made of.'}</p>
        </div>
        <div className="about">
          <a className="back" href="#collection">All designs</a>
          <Heading3D as="h1" face={face} side={side}>{item.design}</Heading3D>
          <p className="what">{item.name}, {item.unit}</p>
          <p className="price">{rupees(item.price)}</p>
          <p>{item.story}</p>
          <div className="ways"><span>{paint.name}</span><div role="group" aria-label="Colour">{item.colours.map((c, i) => <button key={c.name} type="button" aria-label={c.name} aria-pressed={i === colour} onClick={() => { setColour(i); play('soft', 0.6) }} style={{ background: `linear-gradient(135deg,${c.a} 50%,${c.b} 50%)` }} />)}</div></div>
          <BangleButton onClick={() => bag.add({ key: `${item.id}-${colour}`, name: item.design, detail: `${item.name}, ${paint.name}`, price: item.price, swatches: [paint.a, paint.b] })}>Add to bag</BangleButton>
        </div>
      </section>
      <section className="facts"><div className="wrap">
        <div><h2>What makes it different</h2><ul className="special">{item.special.map((s) => <li key={s}>{s}</li>)}</ul></div>
        <div><h2>What it is made of</h2><dl>{item.parts.map((p) => <div key={p.key} className={part === p.key ? 'chosen' : ''}><dt><button type="button" onClick={() => { choose(p.key); if (apart < 0.5) setApart(1); document.querySelector('.viewer')?.scrollIntoView({ block: 'start' }) }}>{p.name}</button></dt><dd>{p.made}</dd></div>)}</dl></div>
        <div><h2>Size and care</h2><p>{item.size}</p><p>{item.care}</p></div></div>
      </section>
      <nav className="turn" aria-label="More designs"><a className="lemon" href={`#item-${prev.id}`}><small>Previous</small>{prev.design}</a><a className="rani" href={`#item-${next.id}`}><small>Next</small>{next.design}</a></nav>
    </>
  )
}
