import { useEffect, useRef, useState } from 'react'
import { BangleButton } from '../components/BangleButton'
import { BuyCard } from '../components/BuyCard'
import { Heading } from '../components/Heading'
import { Pic } from '../components/Photo'
import { left, totals } from '../data/products'
import type { Product } from '../data/products'
import { STORE, rupees, whatsapp } from '../data/store'
import { useBag } from '../lib/bag'
import { lineOf } from '../lib/line'
import { photo } from '../lib/photos'
import { useShop } from '../lib/shop'

const FOR = ['Birthday', 'Wedding', 'Valaikaappu', 'Housewarming', 'Thank you'], ROOM = 4, WRAP = 49, LIMITS = [0, 99, 299]

export function Gifts() {
  const { shown } = useShop(), bag = useBag(), [ids, setIds] = useState<string[]>([]), [why, setWhy] = useState(FOR[0]), [card, setCard] = useState(''), [limit, setLimit] = useState(0), [wrapped, setWrapped] = useState(false), [many, setMany] = useState('50'), gift = useRef<HTMLDivElement>(null)
  useEffect(() => { if (wrapped) gift.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }) }, [wrapped])
  // A piece already in the cart cannot go in the box if it was the last one.
  const free = (p: Product) => p.colours.findIndex((v) => left(v) > bag.lines.filter((l) => l.id === p.id && l.colour === v.name).reduce((n, l) => n + l.qty, 0))
  const small = shown.filter((p) => p.kind !== 'Bridal' && p.price < 600 && free(p) >= 0), inside = ids.flatMap((id) => small.find((p) => p.id === id) ?? []), total = inside.reduce((n, p) => n + p.price, 0) + (inside.length ? WRAP : 0)
  const toggle = (id: string) => setIds((x) => (x.includes(id) ? x.filter((y) => y !== id) : x.length < ROOM ? [...x, id] : x))
  const wrap = () => {
    inside.forEach((p) => bag.add(lineOf(p, free(p)), false))
    bag.add({ key: `gift-${Date.now()}`, name: 'Gift box and ribbon', detail: `${why}. Inside: ${inside.map((p) => p.design || p.name).join(', ')}.${card.trim() ? ` Card: “${card.trim()}”` : ''}`, price: WRAP, swatches: ['#c3202f'], photo: 'gift-wrapped' }, false)
    setWrapped(true)
  }
  const again = () => { setIds([]); setCard(''); setWrapped(false) }
  const returns = shown.filter((p) => p.price < 100 && totals(p).left > 0)
  return (
    <>
      <section className="gifts tint"><div className="wrap"><Heading as="h1">Make it a gift</Heading><p>Fill a box with up to {ROOM} pieces, add a card, and we tie the ribbon.</p>
        <div className="builder">
          <div className="boxside">
            {wrapped ? <div className="wrapped" ref={gift}><img src={photo('gift-wrapped')} alt="A red gift box tied with a satin ribbon" /><p role="status"><b>Your gift is in the cart.</b> The pieces and the box are listed there.</p><div className="tabs"><button type="button" className="chip solid" onClick={() => bag.setOpen(true)}>See cart</button><button type="button" className="chip" onClick={again}>Make another box</button></div></div> : <>
              <div className="tray" aria-label="Your gift box" role="group">{Array.from({ length: ROOM }, (_, i) => { const p = inside[i]; return p ? <button key={p.id} type="button" aria-label={`Take out ${p.design || p.name}`} onClick={() => toggle(p.id)}><Pic p={p} i={free(p)} alt="" /></button> : <span key={i} /> })}</div>
              <fieldset><legend>What is it for?</legend><div className="tabs">{FOR.map((f) => <button key={f} type="button" className="chip" aria-pressed={f === why} onClick={() => setWhy(f)}>{f}</button>)}</div></fieldset>
              <div className="form one"><label><span>Message on the card</span><textarea rows={2} maxLength={120} value={card} placeholder="Happy birthday, Amma!" onChange={(e) => setCard(e.target.value)} /></label></div>
              <div className="split end"><p><strong role="status">{rupees(total)}</strong>{inside.length > 0 && ` with box and ribbon (${rupees(WRAP)})`}</p><BangleButton disabled={!inside.length} onClick={wrap}>Wrap and add to cart</BangleButton></div></>}
          </div>
          <div className="picks"><div className="split"><h2>{inside.length === ROOM ? 'The box is full' : 'Choose the pieces'}</h2><div className="tabs" role="group" aria-label="Price of each piece">{LIMITS.map((l) => <button key={l} type="button" className="chip" aria-pressed={l === limit} onClick={() => setLimit(l)}>{l ? `Under ₹${l}` : 'Any price'}</button>)}</div></div>
            <div className="options wide">{small.filter((p) => !limit || p.price < limit).map((p) => <button key={p.id} type="button" disabled={wrapped || (inside.length === ROOM && !ids.includes(p.id))} aria-pressed={ids.includes(p.id)} onClick={() => toggle(p.id)}><Pic p={p} i={free(p)} alt="" /><span>{p.name}</span><b>{rupees(p.price)}</b></button>)}</div></div>
        </div></div></section>
      <section className="module"><div className="wrap"><div className="split"><div><Heading>Return gifts under ₹100</Heading><p>Small pieces for guests at a wedding, valaikaappu or golu.</p></div>
        <div className="form line"><label><span>How many guests?</span><select value={many} onChange={(e) => setMany(e.target.value)}>{['25', '50', '100', '200', 'More than 200'].map((n) => <option key={n}>{n}</option>)}</select></label><BangleButton external href={whatsapp(`Hello ${STORE.name}! I need return gifts for ${many.toLowerCase()} guests. What do you suggest, and what would it cost?`)}>Ask for a quote</BangleButton></div></div>
        <div className="grid">{returns.map((p) => <BuyCard key={p.id} p={p} />)}</div></div></section>
    </>
  )
}
