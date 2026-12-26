import { useState } from 'react'
import { BangleButton } from '../components/BangleButton'
import { BuyCard } from '../components/BuyCard'
import { Heading } from '../components/Heading'
import { Pic } from '../components/Photo'
import { suits } from '../data/outfits'
import { totals } from '../data/products'
import type { Product } from '../data/products'
import { STORE, rupees, whatsapp } from '../data/store'
import { useBag } from '../lib/bag'
import { firstIn, lineOf } from '../lib/line'
import { photo } from '../lib/photos'
import { useShop } from '../lib/shop'

/** Where a piece is worn, read from its name and type. */
const PLACES: [string, (p: Product) => boolean][] = [
  ['Necklace', (p) => /necklace|haram|choker|pendant|chain/i.test(p.name) && !/earrings$/i.test(p.name)],
  ['Earrings', (p) => /earring|jhumka|hoop|stud|bali/i.test(p.name) && !/set$/i.test(p.name)],
  ['Bangles', (p) => p.kind === 'Bangles' || /bangle|kada|vanki/i.test(p.name)],
  ['Head and hair', (p) => p.kind === 'Hair' || /tikka|nethi|rakodi|billai/i.test(p.name)],
  ['Bag', (p) => p.kind === 'Bags'],
]
const DAYS = ['Engagement', 'Muhurtham', 'Reception', 'Valaikaappu']

export function Bridal() {
  const { shown } = useShop(), bag = useBag(), [set, setSet] = useState<Record<string, string>>({}), [day, setDay] = useState('Muhurtham'), [name, setName] = useState(''), [date, setDate] = useState('')
  const jewels = shown.filter((p) => p.kind === 'Bridal').sort((a, b) => +(totals(b).left > 0) - +(totals(a).left > 0))
  const rows = PLACES.map(([place, fits]) => ({ place, list: shown.filter((p) => (p.kind === 'Bridal' || suits(p, 'lehenga')) && totals(p).left > 0 && fits(p)).sort((a, b) => +(b.kind === 'Bridal') - +(a.kind === 'Bridal')) })).filter((r) => r.list.length)
  const picked = rows.flatMap((r) => { const p = r.list.find((x) => x.id === set[r.place]); return p ? [{ place: r.place, p }] : [] }), total = picked.reduce((n, x) => n + x.p.price, 0)
  const when = date ? new Date(`${date}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
  const ask = [`Hello ${STORE.name}! I would like to come and try bridal jewellery.`, name && `Name: ${name}`, `For: ${day}`, `Date: ${when || 'not fixed yet'}`, picked.length > 0 && `I like: ${picked.map((x) => x.p.design || x.p.name).join(', ')}`].filter(Boolean).join('\n')
  return (
    <>
      <section className="lead tint"><div><Heading as="h1">Jewels for your wedding</Heading><p>Harams, chokers, jhumkas and broad bangles in a gold-tone finish, from engagement to reception.</p><BangleButton onClick={() => document.getElementById('set')?.scrollIntoView({ behavior: 'smooth' })}>Build my bridal set</BangleButton></div>
        <img src={photo('bridal-hand')} alt="A bride's hand with mehndi and a full arm of bangles, holding a flower garland" /></section>
      <section className="module"><div className="wrap"><Heading>Bridal jewellery</Heading>{jewels.length ? <div className="grid">{jewels.map((p) => <BuyCard key={p.id} p={p} />)}</div> : <p>New bridal pieces are on the way. Message us to ask what is coming.</p>}</div></section>
      <section className="module tint" id="set"><div className="wrap"><Heading>Build your bridal set</Heading><p>Pick one piece for each place. Tap it again to take it off.</p>
        <div className="builder">
          <div className="places">{rows.map(({ place, list }) => (
            <fieldset key={place}><legend>{place}</legend><div className="options">{list.map((p) => (
              <button key={p.id} type="button" aria-pressed={set[place] === p.id} onClick={() => setSet((s) => ({ ...s, [place]: s[place] === p.id ? '' : p.id }))}><Pic p={p} i={firstIn(p)} alt="" /><span>{p.design || p.name}</span><b>{rupees(p.price)}</b></button>))}</div></fieldset>))}</div>
          <aside className="yourset"><h3>Your set</h3>
            {picked.length ? <ul>{picked.map(({ place, p }) => <li key={place}><Pic p={p} i={firstIn(p)} alt="" /><span><b>{p.design || p.name}</b>{place}</span>{rupees(p.price)}</li>)}</ul> : <p>Nothing picked yet. Start with the necklace, and match the rest to it.</p>}
            <p className="row"><span>Total</span><strong role="status">{rupees(total)}</strong></p>
            <BangleButton disabled={!picked.length} onClick={() => { picked.forEach(({ p }) => bag.add(lineOf(p, firstIn(p)), false)); bag.setOpen(true) }}>Add the set to cart</BangleButton></aside>
        </div></div></section>
      <section className="module"><div className="wrap pair"><div><Heading>Try it on before the day</Heading><p>Bring your saree or blouse and try the pieces with it at the shop. Tell us when you need them, and we will reply on WhatsApp.</p></div>
        <div className="form"><label><span>Your name</span><input value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} /></label><label><span>Function</span><select value={day} onChange={(e) => setDay(e.target.value)}>{DAYS.map((d) => <option key={d}>{d}</option>)}</select></label><label><span>Date of the function</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <BangleButton external href={whatsapp(ask)}>Ask for a trial</BangleButton></div></div></section>
    </>
  )
}
