import { useEffect, useMemo, useRef, useState } from 'react'
import { BangleButton } from '../components/BangleButton'
import { Heading } from '../components/Heading'
import { Dyed, Pic, Stock } from '../components/Photo'
import { SILKS, left, match, nearest } from '../data/products'
import { rupees } from '../data/store'
import { useBag } from '../lib/bag'
import { useShop } from '../lib/shop'
import { reducedMotion } from '../lib/motion'

/** Weaves the saree row by row on a canvas: body, zari line, then a border with temple points. */
function Loom({ body, border }: { body: string; border: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!
    let raf = 0, row = 0
    const size = () => { const d = Math.min(devicePixelRatio, 2); c.width = c.clientWidth * d; c.height = c.clientHeight * d; row = 0 }
    size()
    const cell = () => Math.max(4, Math.round(c.width / 210))
    const step = (count: number) => {
      const s = cell(), cols = Math.ceil(c.width / s), edge = Math.floor(cols * 0.3), from = cols - edge
      for (let k = 0; k < count && row * s < c.height; k++, row++) for (let x = 0; x < cols; x++) {
        const over = (x + row) % 2 === 0, tooth = Math.abs((row % 16) - 8), inBorder = x > from - tooth, fromEdge = x - from
        let col = inBorder ? border : body
        if (inBorder && ((fromEdge > 3 && fromEdge < 7) || fromEdge > edge - 5)) col = '#f0bd45'
        else if (inBorder && fromEdge > 11 && fromEdge < edge - 9 && (Math.abs((fromEdge - edge / 2) | 0) + Math.abs((row % 18) - 9)) % 9 < 2) col = '#f0bd45'
        else if (!inBorder && (row % 26) === 6 && (x % 22) === ((row / 26) % 2 < 1 ? 5 : 16)) col = '#f0bd45'
        g.fillStyle = col; g.fillRect(x * s, row * s, s, s)
        g.fillStyle = over ? 'rgba(255,255,255,.13)' : 'rgba(20,0,20,.13)'
        if (over) g.fillRect(x * s, row * s, s, Math.max(1, s * 0.35)); else g.fillRect(x * s, row * s, Math.max(1, s * 0.35), s)
      }
      return row * s < c.height
    }
    const start = performance.now()
    const loop = () => { const rows = ((performance.now() - start) / 1400) * (c.height / cell()); if (step(Math.max(1, Math.ceil(rows - row)))) raf = requestAnimationFrame(loop) }
    if (reducedMotion()) step(1e5); else loop()
    const ro = new ResizeObserver(() => { if (Math.abs(c.clientWidth * Math.min(devicePixelRatio, 2) - c.width) > 2) { cancelAnimationFrame(raf); size(); step(1e5) } })
    ro.observe(c)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [body, border])
  return <div className="loom"><canvas ref={ref} role="img" aria-label={`Saree with a ${nearest(body)} body and ${nearest(border)} border`} /></div>
}

const PRESETS: [string, string, string][] = [['Bridal', 'Arakku maroon', 'Turmeric'], ['Temple green', 'Bottle green', 'Kumkum red'], ['Mayil', 'Peacock', 'Rani pink'], ['Pongal morning', 'Turmeric', 'Parrot green'], ['Evening reception', 'Violet', 'Lemon'], ['Onam', 'Jasmine white', 'Turmeric']]
const hex = (n: string) => SILKS.find((s) => s.name === n)!.hex
export function SareeMatch() {
  const [body, setBody] = useState(hex('Peacock')), [border, setBorder] = useState(hex('Rani pink')), [mode, setMode] = useState<'blend' | 'pop'>('pop'), bag = useBag(), { shown } = useShop()
  const lead = mode === 'pop' ? border : body, main = nearest(lead).toLowerCase()
  const items = useMemo(() => match(shown, lead, mode === 'pop' ? body : border), [shown, lead, mode, body, border]), total = items.reduce((n, m) => n + m.p.price, 0)
  const line = ({ p, i }: (typeof items)[number]) => ({ key: `${p.id}-${p.colours[i].name}`, id: p.id, colour: p.colours[i].name, name: p.design || p.name, detail: `${p.name}, ${p.colours[i].name}`, price: p.price, swatches: [p.colours[i].hex], photo: p.photo })
  const picker = (label: string, value: string, set: (h: string) => void) => (
    <fieldset><legend>{label}: <b>{nearest(value)}</b></legend><div className="silks">{SILKS.map((s) => <button key={s.hex} type="button" aria-label={s.name} title={s.name} aria-pressed={s.hex === value} style={{ '--c': s.hex } as React.CSSProperties} onClick={() => { set(s.hex) }} />)}</div></fieldset>)
  return (
    <>
      <section className="match">
        <div className="wear">
          <Loom body={body} border={border} />
          <div className="pieces"><Dyed name="scrunchie" hex={body} /><Dyed name="claw" hex={border} /><Dyed name="flower-clip" hex={body} /></div>
          <p>Scrunchie and flower in {nearest(body).toLowerCase()}, clip in {nearest(border).toLowerCase()}.</p>
        </div>
        <div className="choose"><Heading as="h1">Saree Match</Heading><p>Weave the saree you plan to wear.</p>
          {picker('Body', body, setBody)}{picker('Border', border, setBorder)}
          <div className="tabs" role="group" aria-label="Famous pairs">{PRESETS.map(([n, a, b]) => <button key={n} type="button" className="chip" aria-pressed={body === hex(a) && border === hex(b)} onClick={() => { setBody(hex(a)); setBorder(hex(b)) }}>{n}</button>)}</div></div>
      </section>
      <section className="results tint"><div className="wrap split"><div><Heading>Goes with it</Heading><p>{mode === 'pop' ? `Chosen to pick up the ${main} in the border, so each piece stands out.` : `Chosen to stay close to the ${main} body, for one calm look.`} Everything here is in stock.</p></div>
        <div className="tabs" role="group" aria-label="Look"><button type="button" className="chip" aria-pressed={mode === 'pop'} onClick={() => setMode('pop')}>Stand out</button><button type="button" className="chip" aria-pressed={mode === 'blend'} onClick={() => setMode('blend')}>Blend in</button></div></div>
        <div className="matches wrap">{items.map((m) => <article key={`${m.p.id}${m.i}`} className="card"><a href={`#item-${m.p.id}`}><Pic p={m.p} i={m.i} alt={`${m.p.name}, ${m.p.colours[m.i].name}`} /><b>{m.p.design || m.p.name}</b><span>{m.p.colours[m.i].name}</span><strong>{rupees(m.p.price)}</strong><Stock n={left(m.p.colours[m.i])} /></a><button type="button" className="chip" onClick={() => bag.add(line(m))}>Add</button></article>)}</div>
        <div className="wrap split end"><p><strong>{rupees(total)}</strong> for all {items.length}</p><BangleButton disabled={!items.length} onClick={() => { items.forEach((m) => bag.add(line(m), false)); bag.setOpen(true) }}>Add the set</BangleButton></div>
      </section>
    </>
  )
}
