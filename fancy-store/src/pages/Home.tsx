import { useRef, useState } from 'react'
import { BangleButton } from '../components/BangleButton'
import { HangingDisplay } from '../components/Display'
import { Heading } from '../components/Heading'
import { Card, Dyed } from '../components/Photo'
import { Search } from '../components/Search'
import { OUTFITS } from '../data/outfits'
import { BUDGETS, KINDS, totals } from '../data/products'
import type { Kind } from '../data/products'
import { STORE, hoursText, status } from '../data/store'
import { photo } from '../lib/photos'
import { useShop } from '../lib/shop'

const TILES = [['Shop all', 'shop', 'shop'], ['Bangles', 'type-bangles', 'glass-bangles'], ['Jewellery', 'type-jewellery', 'kundan-set'], ['Bridal', 'bridal', 'ruby-haram'], ['Gifts', 'gifts', 'gift-wrapped'], ['Hair', 'type-hair', 'scrunchie'], ['Beauty', 'type-beauty', 'perfume'], ['Bags', 'type-bags', 'clutch'], ['Bangle Bar', 'bangle-bar', 'lac-kada'], ['Outfit Match', 'outfit-match', 'saree-pink']]

/** One category as a row that slides sideways. Pieces that can be bought come first. */
function Shelf({ kind }: { kind: Kind }) {
  const row = useRef<HTMLDivElement>(null), { shown } = useShop()
  const list = shown.filter((p) => p.kind === kind).sort((a, b) => +(totals(b).left > 0) - +(totals(a).left > 0))
  if (!list.length) return null
  const move = (d: number) => row.current?.scrollBy({ left: d * row.current.clientWidth * 0.7, behavior: 'smooth' })
  return (
    <section className="window" aria-label={kind}>
      <div className="wrap shelf-head"><Heading>{kind}</Heading><a className="chip" href={kind === 'Bridal' ? '#bridal' : `#type-${kind.toLowerCase()}`}>See all {list.length}</a>{list.length > 4 && <div className="arrows"><button type="button" onClick={() => move(-1)} aria-label={`Previous ${kind.toLowerCase()}`}>←</button><button type="button" onClick={() => move(1)} aria-label={`More ${kind.toLowerCase()}`}>→</button></div>}</div>
      <div className="rail" ref={row}>{list.map((p) => <Card key={p.id} p={p} />)}</div>
    </section>
  )
}

const SAREES = [{ photo: 'saree-pink', name: 'Pink and gold', a: '#d4145f', b: '#e0a63c' }, { photo: 'saree-green', name: 'Sea green and gold', a: '#0a9a8c', b: '#c99a3a' }, { photo: 'saree-orange', name: 'Orange and maroon', a: '#d8482f', b: '#8f1029' }, { photo: 'saree-blue', name: 'Blue and gold', a: '#1f3d8f', b: '#c9a07a' }]
export function Home() {
  const [s, setS] = useState(SAREES[0]), { shown } = useShop(), now = status()
  return (
    <>
      <section className="start"><div className="wrap">
        <Search />
        <nav className="tiles" aria-label="Categories">{TILES.map(([name, to, pic]) => <a key={to} href={`#${to}`}><span><img src={photo(pic)} alt="" /></span>{name}</a>)}</nav>
        <nav className="shopline" aria-label="Shop by price">{BUDGETS.map((b) => <a key={b} href={`#under-${b}`}><b>Under ₹{b}</b><small>{shown.filter((p) => p.price < b).length} designs</small></a>)}</nav>
      </div></section>
      <section className="hero"><div className="hello"><Heading as="h1" className="mark">{STORE.name}</Heading><p>Bangles, jhumkas, clips and bags from T. Nagar. <a href="#contact">{now.text}</a></p></div><HangingDisplay /></section>
      {KINDS.slice(0, 3).map((k) => <Shelf key={k} kind={k} />)}
      <section className="duo tint">
        <div className="wall"><img src={photo('shop')} alt="Rows of glass bangles in every colour on a shop wall" loading="lazy" /></div>
        <div><Heading>Stack your own dozen</Heading><p>Pick glass and glitter bangles one by one, in ten colours. The price adds up as you go.</p><BangleButton href="#bangle-bar">Open Bangle Bar</BangleButton></div>
      </section>
      <section className="duo flip">
        <div className="trio"><img key={s.photo} src={photo(s.photo)} alt={`${s.name} silk saree`} /><Dyed name="scrunchie" hex={s.a} /><Dyed name="claw" hex={s.b} /><Dyed name="flower-clip" hex={s.a} /></div>
        <div><Heading>Bring your saree</Heading><p>Tell us the body and the border. We pick the pieces from our shelves that go with it.</p>
          <div className="pairs" role="group" aria-label="Try a saree">{SAREES.map((p) => <button key={p.photo} type="button" aria-pressed={p === s} onClick={() => setS(p)}><img src={photo(p.photo)} alt={p.name} /></button>)}</div>
          <BangleButton href="#outfit-saree">Match my saree</BangleButton>
          <p className="also">Wearing something else? {OUTFITS.slice(1).map((o) => <a key={o.id} href={`#outfit-${o.id}`}>{o.name}</a>)}</p></div>
      </section>
      {KINDS.slice(3).map((k) => <Shelf key={k} kind={k} />)}
      <section className="come tint"><div className="wrap split"><div><Heading>Questions? Ask us</Heading><p>{STORE.address}. Today: {hoursText(now.day)}.</p></div><BangleButton href="#contact">Contact us</BangleButton></div></section>
    </>
  )
}
