import { left } from '../data/products'
import type { Product } from '../data/products'
import type { Line } from './bag'

/** One colour of a product as a line for the cart. */
export const lineOf = (p: Product, i: number): Omit<Line, 'qty'> => {
  const v = p.colours[i], dyed = !v.photo && p.dye && i > 0
  return { key: `${p.id}-${v.name}`, id: p.id, colour: v.name, name: p.design || p.name, detail: `${p.name}, ${v.name}`, price: p.price, swatches: [v.hex], photo: dyed ? undefined : v.photo || p.photo }
}
/** The first colour that can be bought, or the first colour if all are sold out. */
export const firstIn = (p: Product) => Math.max(0, p.colours.findIndex((v) => left(v) > 0))
