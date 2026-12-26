import type { MouseEvent } from 'react'
import type { Product } from '../data/products'
import { swapTo } from '../lib/router'
import { useShop } from '../lib/shop'

/** Opens a neighbouring product in place, unless the visitor asked for a new tab. */
const inPlace = (id: string) => (e: MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); swapTo(`item-${id}`) }
function useNeighbours(item: Product) {
  const { shown } = useShop(), here = shown.indexOf(item), n = shown.length
  return { prev: shown[(here + n - 1) % n], next: shown[(here + 1) % n] }
}

/** Quick hops to the neighbouring products, beside the name. */
export function Steps({ item }: { item: Product }) {
  const { prev, next } = useNeighbours(item)
  return <nav className="steps" aria-label="Other products"><a href={`#item-${prev.id}`} onClick={inPlace(prev.id)} aria-label={`Previous: ${prev.design || prev.name}`}>Previous</a><a href={`#item-${next.id}`} onClick={inPlace(next.id)} aria-label={`Next: ${next.design || next.name}`}>Next</a></nav>
}
export function Turn({ item }: { item: Product }) {
  const { prev, next } = useNeighbours(item)
  return <nav className="turn tint" aria-label="More designs"><a href={`#item-${prev.id}`} onClick={inPlace(prev.id)}><small>Previous</small>{prev.design || prev.name}</a><a href={`#item-${next.id}`} onClick={inPlace(next.id)}><small>Next</small>{next.design || next.name}</a></nav>
}
