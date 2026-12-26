import type { MouseEvent } from 'react'
import { KINDS } from '../data/products'
import type { Product } from '../data/products'
import { back, cameFrom, swapTo } from '../lib/router'
import { useShop } from '../lib/shop'

const PAGES: Record<string, string> = { '': 'Home', home: 'Home', collection: 'Collection', 'bangle-bar': 'Bangle Bar', 'saree-match': 'Saree Match', visit: 'Visit', admin: 'Admin' }
function nameOf(hash: string) {
  if (hash in PAGES) return PAGES[hash]
  if (hash.startsWith('under-')) return `Under ₹${hash.slice(6)}`
  if (hash.startsWith('search-')) return 'search results'
  if (hash.startsWith('item-')) return 'product'
  return KINDS.find((k) => hash === `type-${k.toLowerCase()}`) ?? 'Home'
}
/** Opens a neighbouring product in place, unless the visitor asked for a new tab. */
const inPlace = (id: string) => (e: MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); swapTo(`item-${id}`) }
function useNeighbours(item: Product) {
  const { shown } = useShop(), here = shown.indexOf(item), n = shown.length
  return { prev: shown[(here + n - 1) % n], next: shown[(here + 1) % n] }
}

/** Stays under the header on every inner page: back to where you were, and on a product, on to its neighbours. */
export function BackBar({ item }: { item?: Product }) {
  const home = item ? 'collection' : 'home'
  return (
    <div className="backbar"><div className="wrap">
      <button type="button" onClick={() => back(home)}><i aria-hidden="true">←</i>Back to {nameOf(cameFrom() ?? home)}</button>
      {item && <Steps item={item} />}
    </div></div>
  )
}
function Steps({ item }: { item: Product }) {
  const { prev, next } = useNeighbours(item)
  return <nav aria-label="Other products"><a href={`#item-${prev.id}`} onClick={inPlace(prev.id)} aria-label={`Previous: ${prev.design || prev.name}`}>Previous</a><a href={`#item-${next.id}`} onClick={inPlace(next.id)} aria-label={`Next: ${next.design || next.name}`}>Next</a></nav>
}
export function Turn({ item }: { item: Product }) {
  const { prev, next } = useNeighbours(item)
  return <nav className="turn tint" aria-label="More designs"><a href={`#item-${prev.id}`} onClick={inPlace(prev.id)}><small>Previous</small>{prev.design || prev.name}</a><a href={`#item-${next.id}`} onClick={inPlace(next.id)}><small>Next</small>{next.design || next.name}</a></nav>
}
