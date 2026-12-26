import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { SAMPLES, SEED, SEED_NEW, left } from '../data/products'
import type { Product } from '../data/products'
import type { Line } from './bag'

export interface Order { id: string; at: number; lines: Line[]; total: number; to?: string; state: 'new' | 'sold' | 'cancelled' }
interface Data { products: Product[]; orders: Order[]; seed?: number }
interface Shop extends Data {
  /** False when this browser will not keep changes after the page closes. */
  kept: boolean
  /** What shoppers see: everything not hidden. */
  shown: Product[]
  leftOf(id?: string, colour?: string): number
  save(p: Product): void; remove(id: string): void
  count(id: string, colour: number, change: { got?: number; sold?: number }): void
  order(lines: Line[], total: number, to?: string): void; settle(id: string, state: 'sold' | 'cancelled' | 'new'): void
  reset(): void
}
const Ctx = createContext<Shop | null>(null)
const fresh = (): Data => ({ products: structuredClone(SAMPLES), orders: [], seed: SEED })
/** Keeps everything the shop saved and adds the samples that are new since then. */
const grown = (v: Data): Data => ((v.seed ?? 1) >= SEED ? v : { ...v, seed: SEED, products: [...v.products, ...structuredClone(SAMPLES.filter((s) => (SEED_NEW[s.id] ?? 0) > (v.seed ?? 1) && !v.products.some((p) => p.id === s.id)))] })

// The demo keeps the shop's data in this browser. For the live shop, swap these two functions for a server.
const db = () => new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open('minukku', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) })
async function read(): Promise<Data | undefined> {
  const d = await db(); return new Promise((ok, no) => { const r = d.transaction('kv').objectStore('kv').get('shop'); r.onsuccess = () => { ok(r.result as Data | undefined); d.close() }; r.onerror = () => no(r.error) })
}
async function write(v: Data): Promise<void> {
  const d = await db(); return new Promise((ok, no) => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, 'shop'); t.oncomplete = () => { ok(); d.close() }; t.onerror = t.onabort = () => no(t.error) })
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data | null>(null), [kept, setKept] = useState(true)
  const now = useRef<Data>(null as unknown as Data), chan = useRef<BroadcastChannel | null>(null), queue = useRef(Promise.resolve())
  useEffect(() => {
    let live = true
    const take = (v: Data) => { if (live) { now.current = v; setData(v) } }
    read().then((v) => take(v?.products ? grown(v) : fresh())).catch(() => { take(fresh()); setKept(false) })
    // A shop page open in another tab follows every change made in admin.
    try { chan.current = new BroadcastChannel('minukku-shop'); chan.current.onmessage = () => { void read().then((v) => v && take(grown(v))).catch(() => {}) } } catch { /* single tab only */ }
    return () => { live = false; chan.current?.close() }
  }, [])
  // The ref is only touched when an action runs, never while drawing the page.
  const value = useMemo<Shop | null>(() => {
    if (!data) return null
    const put = (f: (d: Data) => Data) => {
      const next = f(now.current); now.current = next; setData(next)
      queue.current = queue.current.then(() => write(next)).then(() => { setKept(true); chan.current?.postMessage(1) }).catch(() => setKept(false))
    }
    const shift = (products: Product[], lines: Line[], dir: 1 | -1) => products.map((p) => {
      const mine = lines.filter((l) => l.id === p.id); if (!mine.length) return p
      return { ...p, colours: p.colours.map((v) => ({ ...v, sold: Math.max(0, Math.min(v.got, v.sold + dir * mine.filter((l) => l.colour === v.name).reduce((n, l) => n + l.qty, 0))) })) }
    })
    return {
      ...data, kept, shown: data.products.filter((p) => !p.hidden),
      leftOf(id, colour) { if (!id) return 99; const p = data.products.find((x) => x.id === id && !x.hidden), v = p?.colours.find((x) => x.name === colour); return v ? left(v) : 0 },
      save: (p) => put((d) => ({ ...d, products: d.products.some((x) => x.id === p.id) ? d.products.map((x) => (x.id === p.id ? p : x)) : [p, ...d.products] })),
      remove: (id) => put((d) => ({ ...d, products: d.products.filter((x) => x.id !== id) })),
      count: (id, colour, ch) => put((d) => ({ ...d, products: d.products.map((p) => (p.id !== id ? p : { ...p, colours: p.colours.map((v, i) => { if (i !== colour) return v; const got = Math.max(0, v.got + (ch.got ?? 0)); return { ...v, got, sold: Math.max(0, Math.min(got, v.sold + (ch.sold ?? 0))) } }) })) })),
      order: (lines, total, to) => put((d) => (d.orders[0]?.state === 'new' && JSON.stringify(d.orders[0].lines) === JSON.stringify(lines) ? { ...d, orders: [{ ...d.orders[0], to }, ...d.orders.slice(1)] } : { ...d, orders: [{ id: Date.now().toString(36).slice(-5).toUpperCase(), at: Date.now(), lines, total, to, state: 'new' as const }, ...d.orders].slice(0, 200) })),
      settle: (id, state) => put((d) => {
        const o = d.orders.find((x) => x.id === id); if (!o || o.state === state) return d
        const products = state === 'sold' ? shift(d.products, o.lines, 1) : o.state === 'sold' ? shift(d.products, o.lines, -1) : d.products
        return { ...d, products, orders: d.orders.map((x) => (x.id === id ? { ...x, state } : x)) }
      }),
      reset: () => put(fresh),
    }
  }, [data, kept])
  // oxlint-disable-next-line react/refs
  return value ? <Ctx value={value}>{children}</Ctx> : null
}
// oxlint-disable-next-line react/only-export-components
export const useShop = () => useContext(Ctx)!
