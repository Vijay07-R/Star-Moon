import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useShop } from './shop'
import { play } from './sound'

export interface Line { key: string; name: string; detail: string; price: number; qty: number; swatches: string[]; id?: string; colour?: string; photo?: string }
interface Bag {
  lines: Line[]; count: number; total: number; open: boolean
  add(l: Omit<Line, 'qty'>, show?: boolean): void; qty(key: string, n: number): void; setOpen(o: boolean): void
}
/** Items in the bag that share one stock count. */
const held = (lines: Line[], l: { id?: string; colour?: string }) => (l.id ? lines.filter((x) => x.id === l.id && x.colour === l.colour).reduce((n, x) => n + x.qty, 0) : 0)
const Ctx = createContext<Bag | null>(null)
const KEY = 'minukku-bag'
function saved(): Line[] {
  try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v.filter((l): l is Line => l && typeof l.key === 'string' && l.qty > 0 && typeof l.price === 'number' && Array.isArray(l.swatches)) : [] } catch { return [] }
}
export function BagProvider({ children }: { children: ReactNode }) {
  const { leftOf } = useShop(), [stored, setLines] = useState(saved), [open, setOpen] = useState(false)
  // Never show more than the shop has, even if stock changed since the bag was filled.
  const lines = useMemo(() => stored.map((l) => ({ ...l, qty: Math.min(l.qty, leftOf(l.id, l.colour)) })).filter((l) => l.qty > 0), [stored, leftOf])
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(lines)) } catch { /* bag lasts for this visit */ } }, [lines])
  const value = useMemo<Bag>(() => ({
    lines, open, setOpen,
    count: lines.reduce((n, l) => n + l.qty, 0), total: lines.reduce((n, l) => n + l.qty * l.price, 0),
    add(l, show = true) {
      if (l.id && held(lines, l) >= leftOf(l.id, l.colour)) { if (show) setOpen(true); return }
      play('soft'); play('glass', 0.8, 0.07)
      setLines((old) => old.some((x) => x.key === l.key) ? old.map((x) => (x.key === l.key ? { ...x, qty: x.qty + 1 } : x)) : [...old, { ...l, qty: 1 }])
      if (show) setOpen(true)
    },
    qty: (key, n) => setLines((old) => old.map((x) => (x.key === key ? { ...x, qty: n } : x)).filter((x) => x.qty > 0)),
  }), [lines, open, leftOf])
  return <Ctx value={value}>{children}</Ctx>
}
// oxlint-disable-next-line react/only-export-components
export const useBag = () => useContext(Ctx)!
