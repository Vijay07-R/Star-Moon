import { useEffect, useState } from 'react'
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

/** The page to show, plus whether the bangle iris is closing or opening over it. */
export function useRoute() {
  const [route, setRoute] = useState(parse), [phase, setPhase] = useState<'idle' | 'close' | 'open'>('idle')
  useEffect(() => {
    let a = 0, b = 0
    const change = () => {
      clearTimeout(a); clearTimeout(b)
      const swap = () => { setRoute(parse()); scrollTo({ top: 0, behavior: 'instant' }) }
      if (reducedMotion()) return swap()
      setPhase('close')
      a = window.setTimeout(() => { swap(); setPhase('open'); b = window.setTimeout(() => setPhase('idle'), 750) }, 480)
    }
    addEventListener('hashchange', change)
    return () => { removeEventListener('hashchange', change); clearTimeout(a); clearTimeout(b) }
  }, [])
  return { route, phase }
}
