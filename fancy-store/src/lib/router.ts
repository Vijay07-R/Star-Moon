import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { KINDS } from '../data/products'
import type { Kind } from '../data/products'
import { reducedMotion } from '../three/stage'

/** Plain #name routes, so the site runs on any static host. */
export type Route =
  | { page: 'home' | 'bangle-bar' | 'saree-match' | 'visit' | 'admin' }
  | { page: 'collection'; under: number | null; kind?: Kind; find?: string }
  | { page: 'item'; id: string }

function parse(): Route {
  const h = location.hash.slice(1)
  if (h === 'bangle-bar' || h === 'saree-match' || h === 'visit' || h === 'admin') return { page: h }
  if (h === 'collection') return { page: 'collection', under: null }
  const u = /^under-(\d+)$/.exec(h), i = /^item-([a-z0-9]+)$/.exec(h)
  const k = KINDS.find((x) => h === `type-${x.toLowerCase()}`)
  if (k) return { page: 'collection', under: null, kind: k }
  if (h.startsWith('search-')) { let find = h.slice(7); try { find = decodeURIComponent(find) } catch { /* use it as typed */ } return { page: 'collection', under: null, find } }
  if (u) return { page: 'collection', under: +u[1] }
  if (i) return { page: 'item', id: i[1] }
  return { page: 'home' }
}
export const go = (name: string) => { location.hash = name }

/** What each step of the visit looked like when it was left, so Back returns to the same spot with the same filters. */
type Step = { y: number; rails: number[]; memo?: unknown }
const steps: Step[] = []
type Mark = { i: number; from?: string }
const mark = (): Mark | null => (typeof history.state?.i === 'number' ? history.state : null)
let now = mark()?.i ?? 0, seen = now, at = location.hash.slice(1)
if (!mark()) history.replaceState({ i: 0 }, '')
history.scrollRestoration = 'manual'
const rails = () => [...document.querySelectorAll('.rail')]

export const remember = (memo: unknown) => { (steps[seen] ??= { y: 0, rails: [] }).memo = memo }
export const recall = () => steps[now]?.memo
/** The page this one was opened from, if any. */
export const cameFrom = () => mark()?.from
export const back = (otherwise: string) => { if ((mark()?.i ?? 0) > 0) history.back(); else go(otherwise) }
/** Shows another page in place of this one, so Back still leads to where the visitor came from. */
export function swapTo(name: string) {
  history.replaceState(mark(), '', `#${name}`)
  dispatchEvent(new Event('hashchange'))
}

/** The page to show, plus whether the bangle iris is closing or opening over it. */
export function useRoute() {
  const [route, setRoute] = useState(parse), [phase, setPhase] = useState<'idle' | 'close' | 'open'>('idle')
  useEffect(() => {
    let a = 0, b = 0
    const change = () => {
      clearTimeout(a); clearTimeout(b)
      steps[seen] = { ...steps[seen], y: scrollY, rails: rails().map((r) => r.scrollLeft) }
      const known = mark()
      if (!known) { steps.length = now + 1; history.replaceState({ i: now + 1, from: at }, '') }
      const returning = !!known && known.i !== now
      now = mark()!.i; at = location.hash.slice(1)
      const swap = () => {
        flushSync(() => setRoute(parse())); seen = now
        const was = returning ? steps[now] : undefined
        scrollTo({ top: was?.y ?? 0, behavior: 'instant' })
        rails().forEach((r, k) => r.scrollTo({ left: was?.rails[k] ?? 0, behavior: 'instant' }))
      }
      if (reducedMotion()) return swap()
      setPhase('close')
      a = window.setTimeout(() => { swap(); setPhase('open'); b = window.setTimeout(() => setPhase('idle'), 750) }, 480)
    }
    addEventListener('hashchange', change)
    return () => { removeEventListener('hashchange', change); clearTimeout(a); clearTimeout(b) }
  }, [])
  return { route, phase }
}
