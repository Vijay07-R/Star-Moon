import { useState } from 'react'
import { Turn } from '../components/BackBar'
import { BangleButton } from '../components/BangleButton'
import { Heading3D } from '../components/Heading3D'
import { Loupe, Stock } from '../components/Photo'
import { left } from '../data/products'
import type { Product } from '../data/products'
import { rupees, whatsapp } from '../data/store'
import { useBag } from '../lib/bag'
import { play } from '../lib/sound'

export function Item({ item }: { item: Product }) {
  const bag = useBag(), [at, setAt] = useState(0)
  const i = Math.min(at, item.colours.length - 1), v = item.colours[i], n = left(v), title = item.design || item.name, dyed = !v.photo && item.dye && i > 0
  const facts = [['Made of', item.made], ['Size', item.size], ['Care', item.care]].filter(([, t]) => t)
  return (
    <>
      <section className="item">
        <div className="viewer"><Loupe key={item.id} name={dyed ? item.dye! : v.photo || item.photo} tint={dyed ? v.hex : undefined} alt={`${item.name}, ${v.name}`} />
          <p className="tell">Move over the photo, or tap it, to look closer.</p></div>
        <div className="about">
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
      <Turn item={item} />
    </>
  )
}
