import { useEffect, useMemo, useRef, useState } from 'react'
import { BangleButton } from '../components/BangleButton'
import { Heading3D, Model3D } from '../components/three'
import { SILKS, nearest, product } from '../data/products'
import { rupees } from '../data/store'
import { useBag } from '../lib/bag'
import { play } from '../lib/sound'
import type { Paint } from '../three/kit'
import type { ModelId } from '../three/models'
import { reducedMotion } from '../three/stage'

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
const SHOW: ModelId[] = ['bangles', 'jhumka', 'potli', 'scrunchie', 'bindi', 'kada']
const hex = (n: string) => SILKS.find((s) => s.name === n)!.hex
export function SareeMatch() {
  const [body, setBody] = useState(hex('Peacock')), [border, setBorder] = useState(hex('Rani pink')), [mode, setMode] = useState<'blend' | 'pop'>('pop'), bag = useBag()
  const cool = SILKS.filter((s) => s.hex === body || s.hex === border).every((s) => s.cool)
  const paint = useMemo<Paint>(() => ({ a: mode === 'pop' ? border : body, b: mode === 'pop' ? body : border, metal: cool ? 'silver' : 'gold' }), [body, border, mode, cool])
  const names = `${nearest(body)} with ${nearest(border)}`, main = nearest(paint.a), items = SHOW.map((id) => product(id)!), total = items.reduce((n, p) => n + p.price, 0)
  const line = (p: (typeof items)[number]) => ({ key: `${p.id}-${paint.a}${paint.b}${paint.metal}`, name: p.design, detail: `${p.name}, ${main} and ${nearest(paint.b)}, ${paint.metal}`, price: p.price, swatches: [paint.a, paint.b] })
  const picker = (label: string, value: string, set: (h: string) => void) => (
    <fieldset><legend>{label}: <b>{nearest(value)}</b></legend><div className="silks">{SILKS.map((s) => <button key={s.hex} type="button" aria-label={s.name} title={s.name} aria-pressed={s.hex === value} style={{ '--c': s.hex } as React.CSSProperties} onClick={() => { set(s.hex); play('soft', 0.6) }} />)}</div></fieldset>)
  return (
    <>
      <section className="match jasmine">
        <Loom body={body} border={border} />
        <div className="choose"><Heading3D as="h1" face="#c4105e" side="#04383d">Saree Match</Heading3D><p>Weave the saree you plan to wear.</p>
          {picker('Body', body, setBody)}{picker('Border', border, setBorder)}
          <div className="tabs" role="group" aria-label="Famous pairs">{PRESETS.map(([n, a, b]) => <button key={n} type="button" className="chip" aria-pressed={body === hex(a) && border === hex(b)} onClick={() => { setBody(hex(a)); setBorder(hex(b)); play('soft') }}>{n}</button>)}</div></div>
      </section>
      <section className="results peacock"><div className="wrap split"><div><Heading3D side="#c4105e">Goes with it</Heading3D><p>{mode === 'pop' ? `Led by ${main.toLowerCase()} from the border, so each piece stands out against the body.` : `Led by ${main.toLowerCase()} from the body, for one calm look.`} {cool ? 'Both silks are cool, so we chose silver.' : 'Warm silk, so we chose gold.'}</p></div>
        <div className="tabs" role="group" aria-label="Look"><button type="button" className="chip" aria-pressed={mode === 'pop'} onClick={() => setMode('pop')}>Stand out</button><button type="button" className="chip" aria-pressed={mode === 'blend'} onClick={() => setMode('blend')}>Blend in</button></div></div>
        <div className="matches">{items.map((p) => <article key={p.id}><Model3D id={p.id} paint={paint} label={`${p.name} in ${main}`} /><div><b>{p.design}</b><span>{rupees(p.price)}</span><button type="button" className="chip" onClick={() => bag.add(line(p))}>Add</button></div></article>)}</div>
        <div className="wrap split end"><p><strong>{rupees(total)}</strong> for all six, matched to {names.toLowerCase()}</p><BangleButton onClick={() => { items.forEach((p) => bag.add(line(p), false)); bag.setOpen(true) }}>Add all six</BangleButton></div>
      </section>
    </>
  )
}
