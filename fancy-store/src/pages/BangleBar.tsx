import { useEffect, useRef, useState } from 'react'
import { BangleButton } from '../components/BangleButton'
import { Heading3D } from '../components/Heading3D'
import { Card } from '../components/Photo'
import { rupees } from '../data/store'
import { useBag } from '../lib/bag'
import { ROLL, bangleAt, paintRoll } from '../lib/roll'
import { useShop } from '../lib/shop'
import { play } from '../lib/sound'

type BangleKind = 'glass' | 'glitter'
interface Slot { key: number; kind: BangleKind; hex: string }
const CAPACITY = ROLL

const KINDS: { id: BangleKind; name: string; price: number }[] = [{ id: 'glass', name: 'Glass', price: 7 }, { id: 'glitter', name: 'Glitter', price: 9 }]
const COLOURS = [['Rani pink', '#e01b6a'], ['Kumkum red', '#d11f2c'], ['Orange', '#ff7a1a'], ['Turmeric', '#f6c21c'], ['Parrot green', '#1fa845'], ['Peacock', '#0b8f9a'], ['Blue', '#2456d6'], ['Violet', '#7a1fa2'], ['White', '#ffffff'], ['Gold', '#e0a53a']]
const hex = (n: string) => COLOURS.find((c) => c[0] === n)![1]
type Pick = [BangleKind, string]
const run = (n: number, ...p: Pick[]) => Array.from({ length: n }, () => p).flat()
const both = (...names: string[]) => names.flatMap((c): Pick[] => [['glass', hex(c)], ['glitter', hex(c)]])
const SETS: { name: string; make: () => Pick[] }[] = [
  { name: 'Muhurtham', make: () => [...run(2, ['glitter', hex('Gold')]), ...both('Kumkum red'), ...run(5, ...both('Parrot green')), ...both('Kumkum red'), ...run(2, ['glitter', hex('Gold')])] },
  { name: 'Marina sunset', make: () => both('Violet', 'Violet', 'Rani pink', 'Rani pink', 'Kumkum red', 'Kumkum red', 'Orange', 'Orange', 'Turmeric', 'Turmeric') },
  { name: 'Office quiet', make: () => [['glitter', hex('Gold')], ...run(4, ['glass', hex('White')]), ['glitter', hex('Gold')]] },
]
/** Inner diameter in mm. A size like 2.4 means 2 and 4/16 inches. */
const SIZES = [['2.2', 54.0], ['2.4', 57.2], ['2.6', 60.3], ['2.8', 63.5], ['2.10', 66.7]] as const
const fits = (cm: number) => SIZES.find(([, mm]) => mm >= (cm * 10) / Math.PI - 0.4)?.[0]

/** A close-up of the real bangles in one colour. */
function Swatch({ h, glitter }: { h: string; glitter: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => { let live = true; void paintRoll(ref.current!, Array.from({ length: ROLL }, () => ({ hex: h, glitter })), [215, 290, 190], () => live).catch(() => {}); return () => { live = false } }, [h, glitter])
  return <canvas ref={ref} aria-hidden="true" />
}

/** The photo of the roll, coloured to match the stack. Tap a bangle to take it off. */
function Roll({ items, onTake }: { items: Slot[]; onTake: (at: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => { let live = true; void paintRoll(ref.current!, items.map((i) => ({ hex: i.hex, glitter: i.kind === 'glitter' })), undefined, () => live).catch(() => {}); return () => { live = false } }, [items])
  const last = items.at(-1)?.key
  // A new bangle slides on from the hook side: a small push, as the real roll would take it.
  useEffect(() => { if (last && !matchMedia('(prefers-reduced-motion: reduce)').matches) ref.current!.animate([{ transform: 'translateX(5%)' }, { transform: 'translateX(-1.2%)', offset: 0.6 }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,.9,.4,1)' }) }, [last])
  return <div className="photo-roll" style={{ translate: `${((items.length - ROLL) / ROLL) * 21}% 0` }}><canvas ref={ref} role="img" aria-label={`${items.length} glass bangles in your colours`} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); void bangleAt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, items.length).then((k) => { if (k >= 0) onTake(k) }) }} /></div>
}

let nextKey = 1
const slots = (p: Pick[]): Slot[] => p.slice(0, CAPACITY).map(([kind, h]) => ({ key: nextKey++, kind, hex: h }))
export function BangleBar() {
  const bag = useBag()
  const [kind, setKind] = useState<BangleKind>('glass'), [items, setItems] = useState<Slot[]>(() => slots(SETS[1].make())), [past, setPast] = useState<Slot[][]>([])
  const [size, setSize] = useState('2.6'), [hand, setHand] = useState('18.5')
  const change = (f: (s: Slot[]) => Slot[]) => { setPast((p) => [...p.slice(-30), items]); setItems(f(items)) }
  const put = (h: string) => { change((s) => [...s, ...slots([[kind, h]])]); play('glass', 1, 0.05) }
  const take = (at: number) => { change((s) => s.filter((_, i) => i !== at)); play('soft') }
  const groups = COLOURS.map(([name, h]) => ({ hex: h, name, n: items.filter((i) => i.hex === h).length })).filter((g) => g.n)
  const kadas = useShop().shown.filter((p) => p.kind === 'Bangles')
  const price = items.reduce((n, i) => n + KINDS.find((k) => k.id === i.kind)!.price, 0), full = items.length >= CAPACITY
  const cm = parseFloat(hand), found = cm >= 12 && cm <= 24 ? fits(cm) : undefined
  const counts = KINDS.map((k) => [items.filter((i) => i.kind === k.id).length, k.name.toLowerCase()] as const).filter(([n]) => n)
  return (
    <>
      <section className="bar">
        <div className="roll tint">
          <Roll items={items} onTake={take} />
          {items.length ? <ul className="mine" aria-label="In your stack">{groups.map((g) => <li key={g.hex}><button type="button" onClick={() => take(items.findLastIndex((i) => i.hex === g.hex))} aria-label={`Take off one ${g.name} bangle, ${g.n} on`}><i style={{ background: g.hex }} />{g.n} {g.name} <b aria-hidden="true">−</b></button></li>)}</ul> : <p>Tap a colour to start your stack.</p>}
        </div>
        <div className="bench">
          <Heading3D as="h1">Bangle Bar</Heading3D>
          <p>Pick a type, then tap colours to slide them on. Tap a bangle in the photo to take it off.</p>
          <div className="tabs" role="group" aria-label="Bangle type">{KINDS.map((k) => <button key={k.id} type="button" className="chip" aria-pressed={k.id === kind} onClick={() => setKind(k.id)}>{k.name} <b>₹{k.price}</b></button>)}</div>
          <div className="rings" role="group" aria-label="Add a colour">{COLOURS.map(([n, h]) => <button key={n} type="button" disabled={full} aria-label={`Add ${n} ${kind} bangle`} title={n} onClick={() => put(h)}><Swatch h={h} glitter={kind === 'glitter'} /></button>)}</div>
          <div className="tabs"><span>Ready sets</span>{SETS.map((s) => <button key={s.name} type="button" className="chip" onClick={() => change(() => slots(s.make()))}>{s.name}</button>)}</div>
          <div className="tabs"><button type="button" className="chip" disabled={!past.length} onClick={() => { setItems(past.at(-1)!); setPast(past.slice(0, -1)) }}>Undo</button><button type="button" className="chip" disabled={!items.length} onClick={() => change(() => [])}>Clear</button><button type="button" className="chip" disabled={!items.length} onClick={() => change((s) => [...s].map((x) => ({ x, r: Math.random() })).sort((a, b) => a.r - b.r).map(({ x }) => x))}>Shuffle</button></div>
          <div className="sum"><p role="status"><strong>{rupees(price)}</strong><span>{items.length} of {CAPACITY} bangles, size {size}</span></p>
            <BangleButton disabled={!items.length} onClick={() => bag.add({ key: `stack-${size}-${items.map((i) => i.kind[0] + i.hex).join('')}`, name: 'My bangle stack', detail: `Size ${size}: ${counts.map(([n, k]) => `${n} ${k}`).join(', ')}. Colours in order: ${items.map((i) => COLOURS.find((c) => c[1] === i.hex)![0]).join(', ')}`, price, swatches: items.map((i) => i.hex) })}>Add my stack</BangleButton></div>
        </div>
      </section>
      {kadas.length > 0 && <section className="window" aria-label="Kadas and bangle sets"><div className="wrap shelf-head"><Heading3D>Finish with a kada</Heading3D><a className="chip" href="#type-bangles">See all bangles</a></div><div className="rail">{kadas.map((p) => <Card key={p.id} p={p} />)}</div></section>}
      <section className="sizer tint"><div className="wrap">
        <div><Heading3D>Find your size</Heading3D><ol><li>Fold your thumb into your palm, as if slipping a bangle on.</li><li>Wrap a thread round the widest part, over the knuckles.</li><li>Measure the thread and enter it here.</li></ol></div>
        <div className="measure"><label htmlFor="hand">Round my hand, in cm</label><div><input id="hand" type="range" min="16" max="22" step="0.1" value={hand} onChange={(e) => setHand(e.target.value)} /><output htmlFor="hand">{cm.toFixed(1)}</output></div>
          <div className="sizes" role="group" aria-label="Bangle size">{SIZES.map(([s, mm]) => <button key={s} type="button" aria-pressed={s === size} className={s === found ? 'fit' : ''} onClick={() => setSize(s)}><i style={{ width: `${mm * 1.1}px` }} /><b>{s}</b><small>{mm} mm</small></button>)}</div>
          <p role="status">{found ? <>Your size is <b>{found}</b>. {found === size ? 'Your stack is set to it.' : <button type="button" className="link" onClick={() => setSize(found)}>Use {found} for my stack</button>}</> : 'That is bigger than 2.10. An open kada will suit you, or ask us in store for larger sizes.'}</p></div></div>
      </section>
    </>
  )
}
