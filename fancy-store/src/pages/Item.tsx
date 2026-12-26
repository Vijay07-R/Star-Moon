import { useState } from 'react'
import { BangleButton } from '../components/BangleButton'
import { Heading3D } from '../components/Heading3D'
import { Dyed, Loupe, Stock } from '../components/Photo'
import { left } from '../data/products'
import type { Product } from '../data/products'
import { rupees, whatsapp } from '../data/store'
import { useBag } from '../lib/bag'
import { useShop } from '../lib/shop'
import { play } from '../lib/sound'

export function Item({ item }: { item: Product }) {
  const { shown } = useShop(), bag = useBag(), [at, setAt] = useState(0)
  const i = Math.min(at, item.colours.length - 1), v = item.colours[i], n = left(v), title = item.design || item.name, dyed = !v.photo && item.dye && i > 0
  const here = shown.indexOf(item), next = shown[(here + 1) % shown.length], prev = shown[(here + shown.length - 1) % shown.length]
  const facts = [['Made of', item.made], ['Size', item.size], ['Care', item.care]].filter(([, t]) => t)
  return (
    <>
      <section className="item">
        <div className="viewer">{dyed ? <div className="loupe cut"><Dyed name={item.dye!} hex={v.hex} label={`${item.name} in ${v.name}`} /></div> : <Loupe key={v.photo || item.photo} name={v.photo || item.photo} alt={`${item.name}, ${v.name}`} />}
          {!dyed && <p className="tell">Move the glass over the photo to look closer.</p>}</div>
        <div className="about">
          <a className="back" href="#collection">All designs</a>
          <Heading3D as="h1">{title}</Heading3D>
          <p className="what">{item.name}{item.unit && `, ${item.unit}`}</p>
          <p className="price">{rupees(item.price)}</p>
          {item.story && <p>{item.story}</p>}
          <div className="ways"><span>{v.name} <Stock n={n} /></span>{item.colours.length > 1 && <div role="group" aria-label="Colour">{item.colours.map((c, k) => <button key={c.name} type="button" className={left(c) ? '' : 'none-left'} aria-label={`${c.name}${left(c) ? '' : ', sold out'}`} title={c.name} aria-pressed={k === i} onClick={() => { setAt(k); play('soft', 0.6) }} style={{ background: c.hex }} />)}</div>}</div>
          {n > 0 ? <BangleButton onClick={() => bag.add({ key: `${item.id}-${v.name}`, id: item.id, colour: v.name, name: title, detail: `${item.name}, ${v.name}`, price: item.price, swatches: [v.hex], photo: dyed ? undefined : v.photo || item.photo })}>Add to bag</BangleButton>
            : <BangleButton external href={whatsapp(`Hello! Please tell me when ${title} (${item.name}, ${v.name}) is back in stock.`)}>Tell me when it is back</BangleButton>}
          {facts.length > 0 && <dl>{facts.map(([k, t]) => <div key={k}><dt>{k}</dt><dd>{t}</dd></div>)}</dl>}
        </div>
      </section>
      <nav className="turn tint" aria-label="More designs"><a href={`#item-${prev.id}`}><small>Previous</small>{prev.design || prev.name}</a><a href={`#item-${next.id}`}><small>Next</small>{next.design || next.name}</a></nav>
    </>
  )
}
