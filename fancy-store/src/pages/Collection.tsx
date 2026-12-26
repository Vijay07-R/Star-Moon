import { useEffect, useMemo, useState } from 'react'
import { Heading3D } from '../components/Heading3D'
import { Card } from '../components/Photo'
import { Search } from '../components/Search'
import { BUDGETS, KINDS, totals } from '../data/products'
import type { Kind } from '../data/products'
import { recall, remember } from '../lib/router'
import { useShop } from '../lib/shop'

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

export function Collection({ under, type, find = '' }: { under: number | null; type?: Kind; find?: string }) {
  const [was] = useState(() => recall() as { kind: string; stocked: boolean } | undefined)
  const [kind, setKind] = useState<string>(was?.kind ?? type ?? 'All'), [came, setCame] = useState(`${type} ${find}`), [stocked, setStocked] = useState(was?.stocked ?? false), { shown } = useShop()
  // A category or search link sets the filter; price links keep whatever is chosen.
  if (came !== `${type} ${find}`) { setCame(`${type} ${find}`); if (type || find) setKind(type ?? 'All') }
  useEffect(() => remember({ kind, stocked }), [kind, stocked, under, type, find])
  const words = find.toLowerCase().split(/\s+/).filter(Boolean)
  const list = shown.filter((p) => words.every((w) => `${p.name} ${p.design} ${p.kind} ${p.made} ${p.colours.map((v) => v.name).join(' ')}`.toLowerCase().includes(w.length > 3 ? w.replace(/s$/, '') : w)) && (kind === 'All' || p.kind === kind) && (!under || p.price < under) && (!stocked || totals(p).left > 0)), kinds = ['All', ...KINDS]
  return (
    <>
      <section className="intro tint"><Kolam /><div className="wrap"><Heading3D as="h1">{find ? `“${find}”` : under ? `Under ₹${under}` : kind === 'All' ? 'The collection' : kind}</Heading3D><Search key={find} start={find} /></div></section>
      <section className="shelf"><div className="wrap filters">
        <div role="group" aria-label="Type">{kinds.map((k) => <button key={k} type="button" className="chip" aria-pressed={k === kind} onClick={() => setKind(k)}>{k}</button>)}</div>
        <div role="group" aria-label="Budget"><a className="chip" href="#collection" aria-current={!under || undefined}>Any price</a>{BUDGETS.map((b) => <a key={b} className="chip" href={`#under-${b}`} aria-current={under === b || undefined}>Under ₹{b}</a>)}</div>
        <button type="button" className="chip" aria-pressed={stocked} onClick={() => setStocked(!stocked)}>In stock only</button>
        <p role="status">{list.length} {list.length === 1 ? 'design' : 'designs'}</p></div>
        {list.length === 0 && <p className="wrap none">Nothing here with these filters. <a href="#collection" onClick={() => { setKind('All'); setStocked(false) }}>Show everything</a></p>}
        <div className="grid wrap">{list.map((p) => <Card key={p.id} p={p} />)}</div>
      </section>
    </>
  )
}
