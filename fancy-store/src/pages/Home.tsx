import { useEffect, useRef, useState } from 'react'
import { BangleButton } from '../components/BangleButton'
import { Heading3D, Model3D } from '../components/three'
import { BUDGETS, PRODUCTS, SILKS, nearest, product } from '../data/products'
import { STORE, hoursText, rupees, status } from '../data/store'
import { go } from '../lib/router'
import { HeroView } from '../three/hero'
import { stage } from '../three/stage'

function Hero() {
  const ref = useRef<HTMLCanvasElement>(null), now = status()
  useEffect(() => {
    if (!stage().ok || !ref.current) return
    const v = new HeroView(ref.current); v.onOpen = (id) => go(`item-${id}`)
    return () => v.dispose()
  }, [])
  return (
    <section className="hero">
      <Heading3D as="h1" className="mark">{STORE.name}</Heading3D>
      <canvas ref={ref} className="sky" aria-hidden="true" />
      <div className="lead wrap">
        <div><p>A Chennai fancy store you can pick up and turn around. Drag anything on this page.</p><BangleButton href="#collection">See the collection</BangleButton></div>
        <a className="now" href="#visit"><b>{now.text}</b><span>{STORE.area}</span></a>
      </div>
    </section>
  )
}

const WINDOW = [['jhumka', 'lemon'], ['potli', 'peacock'], ['clip', 'jasmine'], ['kada', 'rani'], ['mirror', 'lemon'], ['kolusu', 'peacock']] as const
function ShopWindow() {
  const row = useRef<HTMLDivElement>(null)
  const move = (d: number) => row.current?.scrollBy({ left: d * (row.current.firstElementChild?.clientWidth ?? 400), behavior: 'smooth' })
  return (
    <section className="window" aria-label="In the window">
      <div className="wrap split"><Heading3D face="#c4105e" side="#04383d">In the window</Heading3D><div className="arrows"><button type="button" onClick={() => move(-1)} aria-label="Previous">←</button><button type="button" onClick={() => move(1)} aria-label="Next">→</button></div></div>
      <div className="rail" ref={row}>{WINDOW.map(([id, tone], i) => {
        const p = product(id)!
        return <article key={id} className={tone}><Model3D id={id} paint={p.colours[i % p.colours.length]} label={p.name} onTap={() => go(`item-${id}`)} /><a href={`#item-${id}`}><b>{p.design}</b><span>{p.name}</span><strong>{rupees(p.price)}</strong></a></article>
      })}</div>
    </section>
  )
}

const PAIRS = [[2, 4], [8, 0], [6, 10], [9, 3]].map(([a, b]) => ({ a: SILKS[a].hex, b: SILKS[b].hex, metal: 'gold' as const }))
export function Home() {
  const [pair, setPair] = useState(PAIRS[1])
  const dozen = product('bangles')!
  return (
    <>
      <Hero />
      <ShopWindow />
      <section className="duo peacock">
        <Model3D id="bangles" paint={dozen.colours[1]} label="A stack of glass bangles" full={false} />
        <div><Heading3D face="#f4e648" side="#c4105e">Stack your own dozen</Heading3D><p>Slide glass, twisted, metal and stone bangles on to the roll one by one. The price adds up as you go, and you hear every clink.</p><BangleButton href="#bangle-bar">Open Bangle Bar</BangleButton></div>
      </section>
      <section className="duo lemon flip">
        <div className="trio">{(['potli', 'scrunchie', 'jhumka'] as const).map((id) => <Model3D key={id} id={id} paint={pair} label={product(id)!.name} />)}</div>
        <div><Heading3D face="#c4105e" side="#04383d">Bring your saree</Heading3D><p>Tell us the body and the border. Everything in the shop changes colour to go with it.</p>
          <div className="pairs" role="group" aria-label="Try a saree">{PAIRS.map((p) => <button key={p.a} type="button" aria-pressed={p === pair} onClick={() => setPair(p)} style={{ background: `linear-gradient(90deg,${p.a} 68%,#ffc64f 68% 72%,${p.b} 72%)` }}><span className="sr">{nearest(p.a)} with {nearest(p.b)}</span></button>)}</div>
          <BangleButton href="#saree-match">Match my saree</BangleButton></div>
      </section>
      <section className="budget rani"><div className="wrap">
        <p className="ask">How much is in your purse?</p>
        <div className="prices">{BUDGETS.map((b) => { const n = PRODUCTS.filter((p) => p.price < b).length; return (
          <a key={b} href={`#under-${b}`}><span>Under</span><Heading3D as="span" face="#fff7fb" side="#8d0641">{`₹${b}`}</Heading3D><small>{n} designs</small></a>) })}</div></div>
      </section>
      <section className="come jasmine"><div className="wrap split"><div><Heading3D face="#04383d" side="#0fb5a6">Now try it on</Heading3D><p>{STORE.address}. Today: {hoursText(status().day)}.</p></div><BangleButton href="#visit">Visit the store</BangleButton></div></section>
    </>
  )
}
