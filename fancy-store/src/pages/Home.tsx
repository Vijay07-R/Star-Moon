import { useRef, useState } from 'react'
import { BangleButton } from '../components/BangleButton'
import { HangingDisplay } from '../components/Display'
import { Heading3D } from '../components/Heading3D'
import { Card, Dyed } from '../components/Photo'
import { BUDGETS, totals } from '../data/products'
import { STORE, hoursText, status } from '../data/store'
import { photo } from '../lib/photos'
import { useShop } from '../lib/shop'

function ShopWindow() {
  const row = useRef<HTMLDivElement>(null), { shown } = useShop()
  const move = (d: number) => row.current?.scrollBy({ left: d * (row.current.firstElementChild?.clientWidth ?? 400), behavior: 'smooth' })
  return (
    <section className="window" aria-label="In the window">
      <div className="wrap split"><Heading3D>In the window</Heading3D><div className="arrows"><button type="button" onClick={() => move(-1)} aria-label="Previous">←</button><button type="button" onClick={() => move(1)} aria-label="Next">→</button></div></div>
      <div className="rail" ref={row}>{shown.filter((p) => totals(p).left).slice(0, 9).map((p) => <Card key={p.id} p={p} />)}</div>
    </section>
  )
}

const SAREES = [{ photo: 'saree-pink', name: 'Pink and gold', a: '#d4145f', b: '#e0a63c' }, { photo: 'saree-green', name: 'Sea green and gold', a: '#0a9a8c', b: '#c99a3a' }, { photo: 'saree-orange', name: 'Orange and maroon', a: '#d8482f', b: '#8f1029' }, { photo: 'saree-blue', name: 'Blue and gold', a: '#1f3d8f', b: '#c9a07a' }]
export function Home() {
  const [s, setS] = useState(SAREES[0]), { shown } = useShop(), now = status()
  return (
    <>
      <nav className="shopline" aria-label="Shop by price"><a href="#collection"><b>Whole collection</b><small>{shown.length} designs</small></a>{BUDGETS.map((b) => <a key={b} href={`#under-${b}`}><b>Under ₹{b}</b><small>{shown.filter((p) => p.price < b).length} designs</small></a>)}</nav>
      <section className="hero">
        <HangingDisplay />
        <Heading3D as="h1" className="mark">{STORE.name}</Heading3D>
        <div className="lead wrap">
          <div><p>Bangles, jhumkas, clips and bags from the heart of T. Nagar. Go on, give them a swing.</p><BangleButton href="#collection">See the collection</BangleButton></div>
          <a className="now" href="#visit"><b>{now.text}</b><span>{STORE.area}</span></a>
        </div>
      </section>
      <ShopWindow />
      <section className="duo tint">
        <div className="wall"><img src={photo('shop')} alt="Rows of glass bangles in every colour on a shop wall" loading="lazy" /></div>
        <div><Heading3D>Stack your own dozen</Heading3D><p>Pick glass, glitter, engraved and stone bangles one by one. The price adds up as you go, and you hear every clink.</p><BangleButton href="#bangle-bar">Open Bangle Bar</BangleButton></div>
      </section>
      <section className="duo flip">
        <div className="trio"><img key={s.photo} src={photo(s.photo)} alt={`${s.name} silk saree`} /><Dyed name="scrunchie" hex={s.a} /><Dyed name="claw" hex={s.b} /><Dyed name="flower-clip" hex={s.a} /></div>
        <div><Heading3D>Bring your saree</Heading3D><p>Tell us the body and the border. We pick the pieces from our shelves that go with it.</p>
          <div className="pairs" role="group" aria-label="Try a saree">{SAREES.map((p) => <button key={p.photo} type="button" aria-pressed={p === s} onClick={() => setS(p)}><img src={photo(p.photo)} alt={p.name} /></button>)}</div>
          <BangleButton href="#saree-match">Match my saree</BangleButton></div>
      </section>
      <section className="budget tint"><div className="wrap">
        <p className="ask">How much is in your purse?</p>
        <div className="prices">{BUDGETS.map((b) => <a key={b} href={`#under-${b}`}><span>Under</span><Heading3D as="span">{`₹${b}`}</Heading3D><small>{shown.filter((p) => p.price < b).length} designs</small></a>)}</div></div>
      </section>
      <section className="come"><div className="wrap split"><div><Heading3D>Now try it on</Heading3D><p>{STORE.address}. Today: {hoursText(now.day)}.</p></div><BangleButton href="#visit">Visit the store</BangleButton></div></section>
    </>
  )
}
