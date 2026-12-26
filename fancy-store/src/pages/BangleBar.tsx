import { useEffect, useRef, useState } from 'react'
import { BangleButton } from '../components/BangleButton'
import { Heading3D } from '../components/three'
import { rupees } from '../data/store'
import { useBag } from '../lib/bag'
import { BarView, CAPACITY } from '../three/bar'
import type { Slot } from '../three/bar'
import type { BangleKind } from '../three/models'
import { stage } from '../three/stage'

const KINDS: { id: BangleKind; name: string; price: number }[] = [{ id: 'glass', name: 'Glass', price: 7 }, { id: 'twist', name: 'Twisted', price: 9 }, { id: 'metal', name: 'Metal', price: 25 }, { id: 'stone', name: 'Stone', price: 60 }]
const COLOURS = [['Rani pink', '#e01b6a'], ['Kumkum red', '#d11f2c'], ['Orange', '#ff7a1a'], ['Turmeric', '#f6c21c'], ['Parrot green', '#1fa845'], ['Peacock', '#0b8f9a'], ['Blue', '#2456d6'], ['Violet', '#7a1fa2'], ['White', '#ffffff'], ['Gold', '#ffc64f']]
const hex = (n: string) => COLOURS.find((c) => c[0] === n)![1]
type Pick = [BangleKind, string]
const run = (n: number, ...p: Pick[]) => Array.from({ length: n }, () => p).flat()
const SETS: { name: string; make: () => Pick[] }[] = [
  { name: 'Muhurtham', make: () => [['stone', hex('Kumkum red')], ...run(5, ['glass', hex('Parrot green')], ['twist', hex('Parrot green')]), ['metal', hex('Gold')], ...run(3, ['glass', hex('Kumkum red')], ['metal', hex('Gold')]), ['stone', hex('Kumkum red')]] },
  { name: 'Marina sunset', make: () => ['Violet', 'Rani pink', 'Kumkum red', 'Orange', 'Turmeric', 'White'].flatMap((c): Pick[] => [['glass', hex(c)], ['twist', hex(c)]]) },
  { name: 'Office quiet', make: () => [['metal', hex('Gold')], ['glass', hex('White')], ['twist', hex('White')], ['glass', hex('White')], ['metal', hex('Gold')]] },
]
/** Inner diameter in mm. A size like 2.4 means 2 and 4/16 inches. */
const SIZES = [['2.2', 54.0], ['2.4', 57.2], ['2.6', 60.3], ['2.8', 63.5], ['2.10', 66.7]] as const
const fits = (cm: number) => SIZES.find(([, mm]) => mm >= (cm * 10) / Math.PI - 0.4)?.[0]

let nextKey = 1
const slots = (p: Pick[]): Slot[] => p.slice(0, CAPACITY).map(([kind, h]) => ({ key: nextKey++, kind, hex: h }))
export function BangleBar() {
  const canvas = useRef<HTMLCanvasElement>(null), view = useRef<BarView | null>(null), bag = useBag()
  const [kind, setKind] = useState<BangleKind>('glass'), [items, setItems] = useState<Slot[]>(() => slots(SETS[1].make())), [past, setPast] = useState<Slot[][]>([])
  const [size, setSize] = useState('2.6'), [hand, setHand] = useState('18.5')
  const change = (f: (s: Slot[]) => Slot[]) => { setPast((p) => [...p.slice(-30), items]); setItems(f(items)) }
  const remove = useRef<(k: number) => void>(() => {})
  useEffect(() => { remove.current = (k) => change((s) => s.filter((x) => x.key !== k)) })
  useEffect(() => {
    if (!stage().ok || !canvas.current) return
    const v = new BarView(canvas.current); view.current = v; v.onTake = (k) => remove.current(k)
    return () => { v.dispose(); view.current = null }
  }, [])
  useEffect(() => view.current?.sync(items), [items])
  const price = items.reduce((n, i) => n + KINDS.find((k) => k.id === i.kind)!.price, 0), full = items.length >= CAPACITY
  const cm = parseFloat(hand), found = cm >= 12 && cm <= 24 ? fits(cm) : undefined
  const counts = KINDS.map((k) => [items.filter((i) => i.kind === k.id).length, k.name.toLowerCase()] as const).filter(([n]) => n)
  return (
    <>
      <section className="bar lemon">
        <div className="roll"><canvas ref={canvas} tabIndex={0} role="img" aria-label={`Bangle roll holding ${items.length} bangles. Drag or use the arrow keys to turn it.`} /></div>
        <div className="bench">
          <Heading3D as="h1" face="#c4105e" side="#04383d">Bangle Bar</Heading3D>
          <p>Pick a type, then tap colours to slide them on. Tap a bangle on the roll to take it off.</p>
          <div className="tabs" role="group" aria-label="Bangle type">{KINDS.map((k) => <button key={k.id} type="button" className="chip" aria-pressed={k.id === kind} onClick={() => setKind(k.id)}>{k.name} <b>₹{k.price}</b></button>)}</div>
          <div className="rings" role="group" aria-label="Add a colour">{COLOURS.map(([n, h]) => <button key={n} type="button" disabled={full} aria-label={`Add ${n} ${kind} bangle`} title={n} style={{ '--c': h } as React.CSSProperties} onClick={() => change((s) => [...s, ...slots([[kind, h]])])} />)}</div>
          <div className="tabs"><span>Ready sets</span>{SETS.map((s) => <button key={s.name} type="button" className="chip" onClick={() => change(() => slots(s.make()))}>{s.name}</button>)}</div>
          <div className="tabs"><button type="button" className="chip" disabled={!past.length} onClick={() => { setItems(past.at(-1)!); setPast(past.slice(0, -1)) }}>Undo</button><button type="button" className="chip" disabled={!items.length} onClick={() => change(() => [])}>Clear</button><button type="button" className="chip" disabled={!items.length} onClick={() => change((s) => [...s].map((x) => ({ x, r: Math.random() })).sort((a, b) => a.r - b.r).map(({ x }) => x))}>Shuffle</button></div>
          <div className="sum"><p role="status"><strong>{rupees(price)}</strong><span>{items.length} of {CAPACITY} bangles, size {size}</span></p>
            <BangleButton disabled={!items.length} onClick={() => bag.add({ key: `stack-${size}-${items.map((i) => i.kind[0] + i.hex).join('')}`, name: 'My bangle stack', detail: `Size ${size}: ${counts.map(([n, k]) => `${n} ${k}`).join(', ')}. Colours in order: ${items.map((i) => COLOURS.find((c) => c[1] === i.hex)![0]).join(', ')}`, price, swatches: items.map((i) => i.hex) })}>Add my stack</BangleButton></div>
        </div>
      </section>
      <section className="sizer jasmine"><div className="wrap">
        <div><Heading3D face="#04383d" side="#0fb5a6">Find your size</Heading3D><ol><li>Fold your thumb into your palm, as if slipping a bangle on.</li><li>Wrap a thread round the widest part, over the knuckles.</li><li>Measure the thread and enter it here.</li></ol></div>
        <div className="measure"><label htmlFor="hand">Round my hand, in cm</label><div><input id="hand" type="range" min="16" max="22" step="0.1" value={hand} onChange={(e) => setHand(e.target.value)} /><output htmlFor="hand">{cm.toFixed(1)}</output></div>
          <div className="sizes" role="group" aria-label="Bangle size">{SIZES.map(([s, mm]) => <button key={s} type="button" aria-pressed={s === size} className={s === found ? 'fit' : ''} onClick={() => setSize(s)}><i style={{ width: `${mm * 1.1}px` }} /><b>{s}</b><small>{mm} mm</small></button>)}</div>
          <p role="status">{found ? <>Your size is <b>{found}</b>. {found === size ? 'Your stack is set to it.' : <button type="button" className="link" onClick={() => setSize(found)}>Use {found} for my stack</button>}</> : 'That is bigger than 2.10. An open kada will suit you, or ask us in store for larger sizes.'}</p></div></div>
      </section>
    </>
  )
}
