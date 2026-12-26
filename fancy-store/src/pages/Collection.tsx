import { useMemo, useState } from 'react'
import { Heading3D, Model3D } from '../components/three'
import { BUDGETS, PRODUCTS } from '../data/products'
import { rupees } from '../data/store'
import { go } from '../lib/router'

/** A kolam drawn as one unbroken line that loops round every dot. */
function Kolam() {
  const { d, dots } = useMemo(() => {
    // Cells between the crossings sit on an even grid in angle, one dot in each.
    const m = 9, n = 8, s = 190, pts: string[] = []
    for (let i = 0; i <= 1400; i++) { const t = (i / 1400) * Math.PI * 2; pts.push(`${(Math.cos(m * t) * s).toFixed(1)} ${(Math.sin(n * t) * s).toFixed(1)}`) }
    const at = (k: number, c: number) => Math.cos((k * Math.PI) / c) * s, dots: [number, number][] = []
    for (let i = 1; i < 2 * n; i++) for (let j = 1; j < 2 * m; j++) if ((i + j) % 2 === 0) dots.push([at(i, 2 * n), at(j, 2 * m)])
    return { d: `M${pts.join('L')}Z`, dots }
  }, [])
  return <svg className="kolam" viewBox="-200 -200 400 400" aria-hidden="true"><path d={d} pathLength="1" />{dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.6" style={{ animationDelay: `${i * 7}ms` }} />)}</svg>
}

const TONES = ['lemon', 'peacock', 'jasmine', 'rani', 'jasmine', 'rani', 'lemon', 'peacock', 'peacock', 'jasmine', 'rani', 'lemon']
export function Collection({ under }: { under: number | null }) {
  const [kind, setKind] = useState('All')
  const kinds = ['All', ...new Set(PRODUCTS.map((p) => p.kind))]
  const list = PRODUCTS.filter((p) => (kind === 'All' || p.kind === kind) && (!under || p.price < under))
  return (
    <>
      <section className="intro peacock"><Kolam /><div className="wrap"><Heading3D as="h1" side="#c4105e">{under ? `Under ₹${under}` : 'The collection'}</Heading3D><p>Drag a piece to turn it. Tap it to open it up.</p></div></section>
      <section className="shelf"><div className="wrap filters">
        <div role="group" aria-label="Type">{kinds.map((k) => <button key={k} type="button" className="chip" aria-pressed={k === kind} onClick={() => setKind(k)}>{k}</button>)}</div>
        <div role="group" aria-label="Budget"><a className="chip" href="#collection" aria-current={!under || undefined}>Any price</a>{BUDGETS.map((b) => <a key={b} className="chip" href={`#under-${b}`} aria-current={under === b || undefined}>Under ₹{b}</a>)}</div>
        <p role="status">{list.length} {list.length === 1 ? 'design' : 'designs'}</p></div>
        {list.length === 0 && <p className="wrap none">No {kind.toLowerCase()} under ₹{under}. <a href="#collection">See any price</a></p>}
        <div className="grid">{list.map((p) => (
          <article key={p.id} className={TONES[PRODUCTS.indexOf(p)]}><Model3D id={p.id} paint={p.colours[0]} label={p.name} onTap={() => go(`item-${p.id}`)} />
            <a href={`#item-${p.id}`}><b>{p.design}</b><span>{p.name}</span><strong>{rupees(p.price)}</strong></a></article>))}</div>
      </section>
    </>
  )
}
