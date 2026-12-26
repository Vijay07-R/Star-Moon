import { useEffect, useMemo, useRef, useState } from 'react'
import { BangleButton } from '../components/BangleButton'
import { Heading } from '../components/Heading'
import { Dyed, Pic, Stock } from '../components/Photo'
import { OUTFITS, SHADES, look, partner, said, shade } from '../data/outfits'
import type { Outfit } from '../data/outfits'
import { left } from '../data/products'
import type { Product, Wear } from '../data/products'
import { rupees } from '../data/store'
import { useBag } from '../lib/bag'
import { reducedMotion } from '../lib/motion'
import { photo } from '../lib/photos'
import { recall, remember } from '../lib/router'
import { useShop } from '../lib/shop'
import { SareeMatch } from './SareeMatch'

/** An outfit in the chosen colour. A new colour lands at once with a flash of light. */
function Figure({ o, hex, label }: { o: Outfit; hex: string; label?: string }) {
  const ref = useRef<HTMLSpanElement>(null), was = useRef(hex)
  useEffect(() => {
    if (was.current === hex) return
    was.current = hex
    if (!reducedMotion()) ref.current?.animate([{ filter: 'brightness(1.5)', scale: 1.03 }, { filter: 'none', scale: 1 }], { duration: 420, easing: 'cubic-bezier(.2, .65, .3, 1)' })
  }, [hex])
  return <span className="figure" ref={ref}>{o.base && <img src={photo(`cut/${o.cut}`)} alt="" />}<Dyed name={o.cut!} hex={hex} label={label} /></span>
}

export function PickCard({ p, i, add }: { p: Product; i: number; add: () => void }) {
  const v = p.colours[i]
  return <article className="card"><a href={`#item-${p.id}`}><Pic p={p} i={i} alt={`${p.name}, ${v.name}`} /><b>{p.name}</b><span>{v.name}</span><strong>{rupees(p.price)}</strong><Stock n={left(v)} /></a><button type="button" className="chip" aria-label={`Add ${p.name} to cart`} onClick={add}>Add</button></article>
}

function Styled({ o, hex, setHex, pop, setPop }: { o: Outfit; hex: string; setHex: (h: string) => void; pop: boolean; setPop: (p: boolean) => void }) {
  const { shown } = useShop(), bag = useBag(), lead = pop ? partner(hex) : hex, name = shade(hex)
  const items = useMemo(() => look(shown, o.id, lead), [shown, o.id, lead]), total = items.reduce((n, m) => n + m.p.price, 0)
  const line = ({ p, i }: (typeof items)[number]) => ({ key: `${p.id}-${p.colours[i].name}`, id: p.id, colour: p.colours[i].name, name: p.design || p.name, detail: `${p.name}, ${p.colours[i].name}`, price: p.price, swatches: [p.colours[i].hex], photo: p.photo })
  return (
    <section className="styled tint"><div className="wrap">
      <div className="stage">
        <fieldset><legend>Colour of your {o.what}: <b>{name}</b></legend><div className="silks">{SHADES.map((s) => <button key={s.hex} type="button" aria-label={s.name} title={s.name} aria-pressed={s.hex === hex} style={{ '--c': s.hex } as React.CSSProperties} onClick={() => setHex(s.hex)} />)}</div></fieldset>
        <Figure key={o.id} o={o} hex={hex} label={`${o.name} in ${said(hex)}`} />
      </div>
      <div className="with">
        <div className="split"><Heading>Wear it with</Heading><div className="tabs" role="group" aria-label="Look"><button type="button" className="chip" aria-pressed={!pop} onClick={() => setPop(false)}>Same colour</button><button type="button" className="chip" aria-pressed={pop} onClick={() => setPop(true)}>Contrast</button></div></div>
        <p>{pop ? `Gold and neutrals, with ${said(lead)} to stand out.` : `Gold and neutrals, with the closest we have to ${said(hex)}.`} Everything here is in stock.</p>
        <div className="matches">{items.map((m) => <PickCard key={`${m.p.id}${m.i}`} p={m.p} i={m.i} add={() => bag.add(line(m))} />)}</div>
        {items.length ? <div className="split end"><p><strong>{rupees(total)}</strong> for all {items.length}</p><BangleButton onClick={() => { items.forEach((m) => bag.add(line(m), false)); bag.setOpen(true) }}>Add the full look</BangleButton></div>
          : <p>Nothing for this outfit is in stock today. Try another outfit, or see the <a href="#collection">whole collection</a>.</p>}
      </div>
    </div></section>
  )
}

const first = Object.fromEntries(OUTFITS.map((o) => [o.id, SHADES.find((s) => s.name === o.start)!.hex])) as Record<Wear, string>
type Memo = { id: Wear; hexes: Record<Wear, string>; pop: boolean }
export function OutfitMatch({ outfit }: { outfit?: Wear }) {
  const [m, setM] = useState<Memo>(() => { const was = recall() as Memo | undefined; return was?.hexes ? was : { id: outfit ?? 'saree', hexes: first, pop: false } })
  const o = OUTFITS.find((x) => x.id === m.id)!, row = useRef<HTMLDivElement>(null)
  useEffect(() => { remember(m) }, [m])
  // Bring the open folder into view on a phone, without moving the page itself.
  useEffect(() => { const r = row.current, on = r?.querySelector<HTMLElement>('[aria-pressed=true]'); if (r && on) r.scrollTo({ left: on.offsetLeft - (r.clientWidth - on.clientWidth) / 2, behavior: reducedMotion() ? 'instant' : 'smooth' }) }, [m.id])
  const open = (id: Wear) => { setM((x) => ({ ...x, id })); history.replaceState(history.state, '', `#outfit-${id}`) }
  return (
    <>
      <section className="outfits"><div className="wrap split"><Heading as="h1">Outfit Match</Heading><p>Choose what you are wearing and its colour. We show the pieces that go with it.</p></div>
        <div className="folders wrap" role="group" aria-label="What are you wearing?" ref={row}>{OUTFITS.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === m.id} onClick={() => open(x.id)}><i>{x.cut ? <Figure o={x} hex={x.id === m.id ? m.hexes[x.id] : x.thumb} /> : <img className="cloth" src={photo('saree-pink')} alt="" />}</i>{x.name}</button>))}</div>
      </section>
      {o.cut ? <Styled o={o} hex={m.hexes[o.id]} setHex={(h) => setM((x) => ({ ...x, hexes: { ...x.hexes, [o.id]: h } }))} pop={m.pop} setPop={(pop) => setM((x) => ({ ...x, pop }))} /> : <SareeMatch />}
    </>
  )
}
