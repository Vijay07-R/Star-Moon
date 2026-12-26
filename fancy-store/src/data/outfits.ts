import { SAMPLES, SILKS, far, left } from './products'
import type { Kind, Product, Wear } from './products'

/** The folders on the Outfit Match page. `cut` is the grey cut-out that takes the colour; `base` is drawn under it for gold work that keeps its own colour. */
export interface Outfit { id: Wear; name: string; what: string; cut?: string; base?: boolean; thumb: string; start: string }
export const OUTFITS: Outfit[] = [
  { id: 'saree', name: 'Saree', what: 'saree', thumb: '#d4145f', start: 'Peacock' },
  { id: 'dress', name: 'Western dress', what: 'dress', cut: 'dress', thumb: '#0b5a3c', start: 'Bottle green' },
  { id: 'top', name: 'Crop top', what: 'top', cut: 'top', thumb: '#1c4fd0', start: 'MS blue' },
  { id: 'anarkali', name: 'Anarkali and kurti', what: 'Anarkali', cut: 'anarkali', base: true, thumb: '#f0572b', start: 'Rani pink' },
  { id: 'lehenga', name: 'Lehenga', what: 'lehenga', cut: 'lehenga', base: true, thumb: '#6d1b9a', start: 'Violet' },
  { id: 'gown', name: 'Party gown', what: 'gown', cut: 'gown', thumb: '#d3202c', start: 'Kumkum red' },
]
export const SHADES = [...SILKS, { name: 'Black', hex: '#26201f' }]
export const shade = (hex: string) => SHADES.find((s) => s.hex === hex)?.name ?? hex
/** The colour's name inside a sentence. */
export const said = (hex: string) => shade(hex).toLowerCase().replace('ms ', 'MS ')

/** The colour that stands out best against each outfit colour. */
const PARTNER: Record<string, string> = {
  'Rani pink': 'Peacock', 'Arakku maroon': 'Turmeric', 'Kumkum red': 'Bottle green', Vermilion: 'Peacock', Turmeric: 'Rani pink', Lemon: 'Violet', 'Parrot green': 'Rani pink',
  'Bottle green': 'Kumkum red', Peacock: 'Vermilion', 'MS blue': 'Turmeric', Violet: 'Lemon', 'Jasmine white': 'Kumkum red', Black: 'Kumkum red',
}
export const partner = (hex: string) => SHADES.find((s) => s.name === PARTNER[shade(hex)])?.hex ?? hex

/** Which outfits a product suits. One saved before this page existed uses the sample's list; one with no list suits every outfit. */
export const wearOf = (p: Product): Wear[] => p.wear ?? SAMPLES.find((x) => x.id === p.id)?.wear ?? OUTFITS.map((o) => o.id)
export const suits = (p: Product, id: Wear) => wearOf(p).includes(id)

/** Gold, pearl, clear stones and ivory go with any colour. */
const METAL = ['#e0ac4a', '#f4ece0', '#f4f1ea', '#c9ccd1', '#e9dcc3']
const slot = (p: Product) => {
  const n = p.name.toLowerCase()
  if (p.kind !== 'Jewellery') return p.kind
  return /nose|nath|mukkuthi/.test(n) ? 'nose' : /necklace|chain|pendant|haram|choker/.test(n) ? 'neck' : /earring|hoop|jhumka|stud|bali|jimikki/.test(n) ? 'ear' : 'more'
}
const SLOTS: (Kind | 'ear' | 'neck' | 'nose')[] = ['ear', 'neck', 'nose', 'Bangles', 'Hair', 'Bags', 'Beauty']

/** One in-stock piece for each place on the body. A neutral scores a little behind a close colour and well ahead of a clash; between equals, the first in the shop's list wins. */
export function look(products: Product[], id: Wear, lead: string) {
  const all = products.filter((p) => suits(p, id)).flatMap((p) => {
    const best = p.colours.map((v, i) => ({ p, i, score: left(v) ? (METAL.includes(v.hex) ? 0.08 : far(v.hex, lead)) : 99 })).sort((a, b) => a.score - b.score)[0]
    return best && best.score < 99 ? [best] : []
  }).sort((a, b) => a.score - b.score)
  return SLOTS.flatMap((s) => all.find((m) => slot(m.p) === s) ?? [])
}
