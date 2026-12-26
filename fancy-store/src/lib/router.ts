import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { KINDS } from '../data/products'
import type { Kind, Wear } from '../data/products'

/** Plain #name routes, so the site runs on any static host. */
export type Route =
  | { page: 'home' | 'bridal' | 'gifts' | 'bangle-bar' | 'contact' | 'admin' }
  | { page: 'outfit-match'; outfit?: Wear }
  | { page: 'shop'; under: number | null; kind?: Kind; find?: string }
  | { page: 'item'; id: string }

function parse(): Route {
  const h = location.hash.slice(1)
  if (h === 'bridal' || h === 'gifts' || h === 'bangle-bar' || h === 'contact' || h === 'admin') return { page: h }
  if (h === 'visit') return { page: 'contact' }
  if (h === 'saree-match') return { page: 'outfit-match', outfit: 'saree' }
  const w = /^outfit-(saree|dress|top|anarkali|lehenga|gown)$/.exec(h)
  if (h === 'outfit-match' || w) return { page: 'outfit-match', outfit: w?.[1] as Wear | undefined }
  if (h === 'shop' || h === 'collection') return { page: 'shop', under: null }
  const u = /^under-(\d+)$/.exec(h), i = /^item-([a-z0-9]+)$/.exec(h)
  const k = KINDS.find((x) => h === `type-${x.toLowerCase()}`)
  if (k) return { page: 'shop', under: null, kind: k }
  if (h.startsWith('search-')) { let find = h.slice(7); try { find = decodeURIComponent(find) } catch { /* use it as typed */ } return { page: 'shop', under: null, find } }
  if (u) return { page: 'shop', under: +u[1] }
  if (i) return { page: 'item', id: i[1] }
  return { page: 'home' }
}
export const go = (name: string) => { location.hash = name }

/** What each step of the visit looked like when it was left, so the browser's back returns to the same spot with the same filters. */
type Step = { y: number; rails: number[]; memo?: unknown }
const steps: Step[] = []
type Mark = { i: number }
const mark = (): Mark | null => (typeof history.state?.i === 'number' ? history.state : null)
let now = mark()?.i ?? 0, seen = now
if (!mark()) history.replaceState({ i: 0 }, '')
history.scrollRestoration = 'manual'
const rails = () => [...document.querySelectorAll('.rail')]

export const remember = (memo: unknown) => { (steps[seen] ??= { y: 0, rails: [] }).memo = memo }
export const recall = () => steps[now]?.memo
/** Shows another page in place of this one, so the browser's back still leads to where the visitor came from. */
export function swapTo(name: string) {
  history.replaceState(mark(), '', `#${name}`)
  dispatchEvent(new Event('hashchange'))
}

/** The page to show. It changes at once, with nothing drawn over it. */
export function useRoute() {
  const [route, setRoute] = useState(parse)
  useEffect(() => {
    const change = () => {
      steps[seen] = { ...steps[seen], y: scrollY, rails: rails().map((r) => r.scrollLeft) }
      const known = mark()
      if (!known) { steps.length = now + 1; history.replaceState({ i: now + 1 }, '') }
      const returning = !!known && known.i !== now
      now = mark()!.i
      flushSync(() => setRoute(parse())); seen = now
      const was = returning ? steps[now] : undefined
      scrollTo({ top: was?.y ?? 0, behavior: 'instant' })
      rails().forEach((r, k) => r.scrollTo({ left: was?.rails[k] ?? 0, behavior: 'instant' }))
    }
    addEventListener('hashchange', change)
    return () => removeEventListener('hashchange', change)
  }, [])
  return route
}
