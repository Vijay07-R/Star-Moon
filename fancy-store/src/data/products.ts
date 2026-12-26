export const KINDS = ['Bangles', 'Jewellery', 'Bridal', 'Hair', 'Beauty', 'Bags'] as const
export type Kind = (typeof KINDS)[number]
/** Outfits a product can be suggested for on the Outfit Match page. */
export type Wear = 'saree' | 'dress' | 'top' | 'anarkali' | 'lehenga' | 'gown'
/** One colour of a product, with its own stock and, if the shop has one, its own photo. */
export interface Colour { name: string; hex: string; got: number; sold: number; photo?: string }
export interface Product {
  id: string; name: string; design: string; kind: Kind; price: number; unit: string
  /** A file name in src/photos without its ending, or an uploaded photo. */
  photo: string
  story: string; made: string; size: string; care: string
  colours: Colour[]
  /** Set when a grey cut-out exists (src/photos/cut), so other colours can be shown without a new photo. */
  dye?: string
  hidden?: boolean
  /** Outfits it goes with. Left out, it goes with every outfit. */
  wear?: Wear[]
}
const c = (name: string, hex: string, got: number, sold: number): Colour => ({ name, hex, got, sold })

/** Sample range for the demo: names, prices, stock and specifications are placeholders. */
export const SAMPLES: Product[] = [
  { id: 'jhumka', name: 'Jhumka earrings', design: 'Temple Bell', kind: 'Jewellery', price: 349, unit: 'pair', photo: 'jhumka', wear: ['saree', 'anarkali', 'lehenga'],
    story: 'A ring of red and green stones with a small bell-shaped dome that swings below it. Made for silk sarees and long evenings.', made: 'Brass with an antique gold finish, cut glass stones', size: '5 cm long', care: 'Put on after hairspray and perfume.', colours: [c('Ruby and green', '#c0392b', 40, 28)] },
  { id: 'bangles', name: 'Glass bangle dozen', design: 'First Rain', kind: 'Bangles', price: 89, unit: 'set of 12', photo: 'glass-bangles', wear: ['saree', 'anarkali', 'lehenga'],
    story: 'The bangles you hear before you see. Slim glass with gilt dots all the way round. Wear one dozen or mix two.', made: 'Coloured glass with gold-tone gilt dots', size: '2.2, 2.4, 2.6, 2.8 and 2.10', care: 'Wipe with a dry cloth. Take off before washing vessels.', colours: [c('Violet', '#6d1b9a', 60, 34), c('Turmeric', '#f2b400', 60, 41), c('Rani pink', '#d4145f', 60, 58), c('Peacock', '#07808a', 48, 20)] },
  { id: 'chandbali', name: 'Chandbali earrings', design: 'Full Moon', kind: 'Jewellery', price: 399, unit: 'pair', photo: 'chandbali', wear: ['saree', 'anarkali', 'lehenga'],
    story: 'A crescent of red and green stones with pearls all round the rim. One pair is enough. Leave the necklace at home.', made: 'Brass with an antique finish, glass pearls, cut glass stones', size: '6.5 cm long', care: 'Pearls last. Wear them last, take them off first.', colours: [c('Emerald and ruby', '#0b5a3c', 25, 21)] },
  { id: 'claw', name: 'Claw clip', design: 'Kumkum Curve', kind: 'Hair', price: 79, unit: 'single piece', photo: 'claw', wear: ['saree', 'dress', 'top', 'anarkali'], dye: 'claw',
    story: 'One twist, one clip, done. The open curve sits flat against your head and the wide teeth hold thick or freshly oiled hair.', made: 'Glossy acetate with a steel spring', size: '9 cm wide', care: 'Rinse and air dry. Keep off a hot dashboard.', colours: [c('Kumkum red', '#d3202c', 50, 22), c('Bottle green', '#0b5a3c', 50, 18), c('MS blue', '#1c4fd0', 50, 31), c('Turmeric', '#f2b400', 50, 50)] },
  { id: 'kada', name: 'Filigree bangle pair', design: 'Mylapore Tank', kind: 'Bangles', price: 749, unit: 'pair', photo: 'temple-pair', wear: ['saree', 'anarkali', 'lehenga'],
    story: 'Two broad bangles with open leaf work between beaded edges. Each one opens at the side, so it never has to squeeze over your knuckles.', made: 'Brass with a gold-tone finish, screw pin', size: 'Fits 2.4 to 2.8', care: 'Keep dry. Store in the pouch, away from perfume.', colours: [c('Gold', '#e0ac4a', 18, 7)] },
  { id: 'scrunchie', name: 'Satin scrunchie', design: 'Soft Knot', kind: 'Hair', price: 49, unit: 'single piece', photo: 'scrunchie', wear: ['saree', 'dress', 'top'], dye: 'scrunchie',
    story: 'Full, soft satin that ties without leaving a crease. Looks as good on your wrist as it does in your hair.', made: 'Satin over a covered rubber core', size: '11 cm across', care: 'Hand wash cold, dry in shade.', colours: [c('Lilac', '#d9c6dd', 80, 45), c('Rani pink', '#d4145f', 80, 62), c('Peacock', '#07808a', 80, 38), c('Arakku maroon', '#8f1029', 80, 77), c('Parrot green', '#2fa83a', 40, 12)] },
  { id: 'necklace', name: 'Pendant and earring set', design: 'Ruby Evening', kind: 'Jewellery', price: 899, unit: 'set of 3', photo: 'kundan-set', wear: ['saree', 'anarkali', 'lehenga', 'gown'],
    story: 'Deep red drops ringed with small bright stones, and a clear drop hanging from each. The whole look comes in one box.', made: 'Brass with a gold-tone finish, cut glass stones', size: 'Pendant 4.5 cm', care: 'Keep each piece in its own pouch.', colours: [c('Ruby', '#8f1029', 12, 9)] },
  { id: 'clutch', name: 'Embroidered clutch', design: 'Reception Row', kind: 'Bags', price: 549, unit: 'single piece', photo: 'clutch', wear: ['saree', 'dress', 'anarkali', 'lehenga', 'gown'],
    story: 'Hard-frame clutches covered in thread work, from quiet ivory to festival red. Pick the one your saree asks for.', made: 'Embroidered fabric on a metal frame', size: '20 x 11 cm', care: 'Spot clean only.', colours: [c('Ivory', '#e9dcc3', 15, 6), c('Festival red', '#c3202f', 15, 11), c('Rani pink', '#d4145f', 15, 8), c('Lilac', '#b79fd0', 10, 10)] },
  { id: 'lipstick', name: 'Lipstick duo', design: 'Filter Kaapi', kind: 'Beauty', price: 199, unit: 'set of 2', photo: 'lipstick', wear: ['saree', 'dress', 'top', 'anarkali', 'lehenga', 'gown'],
    story: 'One bright, one barely there. The coral is for photos and the pink is for every other day.', made: 'Creamy wax base in a pink and gold-tone case', size: '3.5 g each', care: 'Keep below 35 degrees. Not on the dashboard.', colours: [c('Coral and pink', '#f0572b', 36, 19)] },
  { id: 'hoops', name: 'Kundan hoop earrings', design: 'Raga', kind: 'Jewellery', price: 449, unit: 'pair', photo: 'kundan-hoops', wear: ['saree', 'anarkali', 'lehenga', 'gown'],
    story: 'Three kundan leaves on top, a cut-work hoop below and a golden pearl at the end. Reception earrings, at a fancy store price.', made: 'Brass with a gold-tone finish, kundan-style glass, glass pearl', size: '6 cm long', care: 'Wipe with a soft cloth. Store flat.', colours: [c('Gold and pearl', '#e0ac4a', 20, 20)] },
  { id: 'pins', name: 'Pearl hair pins', design: 'Malli Strand', kind: 'Hair', price: 129, unit: 'set of 3', photo: 'pearl-pins', wear: ['saree', 'anarkali', 'lehenga', 'gown'],
    story: 'Three shapes that work together or alone. Line them up on one side, the way you would pin a string of jasmine.', made: 'Steel with a gold-tone finish, pearl beads', size: '6 to 7 cm', care: 'Keep dry and away from hairspray.', colours: [c('Pearl white', '#f4ece0', 45, 17)] },
  { id: 'lac', name: 'Striped kada', design: 'Navaratri', kind: 'Bangles', price: 199, unit: 'single piece', photo: 'lac-kada', wear: ['saree', 'top', 'anarkali'],
    story: 'Every colour of the golu steps on one broad band. It goes with everything because it already has everything.', made: 'Brass with a gold-tone finish, coloured inlay', size: '2.4, 2.6 and 2.8', care: 'Keep dry. Wipe with a soft cloth.', colours: [c('Many colours', '#2fa83a', 30, 13)] },
  { id: 'perfume', name: 'Perfume', design: 'Marina Morning', kind: 'Beauty', price: 289, unit: '30 ml', photo: 'perfume', wear: ['saree', 'dress', 'lehenga', 'gown'],
    story: 'A light, clean floral in a cut-glass bottle that looks like it cost much more. Small enough for a handbag.', made: 'Patterned clear glass with a gold-tone collar', size: '30 ml', care: 'Keep it upright and out of the sun.', colours: [c('Blush', '#f3b3bd', 24, 10)] },
  { id: 'mirror', name: 'Standing mirror', design: 'Chettinad Rose', kind: 'Beauty', price: 699, unit: 'single piece', photo: 'mirror', wear: [],
    story: 'A carved golden frame on its own stand, like the one on a grandmother\'s dressing table. It makes any corner feel dressed.', made: 'Moulded frame painted gold, silvered glass', size: '32 cm tall', care: 'Spray the cloth, not the mirror.', colours: [c('Gold', '#e0ac4a', 8, 6)] },
  { id: 'line', name: 'Stone line necklace', design: 'City Lights', kind: 'Jewellery', price: 599, unit: 'single piece', photo: 'stone-line', wear: ['saree', 'gown'],
    story: 'One unbroken line of clear stones. It suits a silk blouse as easily as an office shirt.', made: 'Brass with a gold-tone finish, clear cut glass', size: '42 cm', care: 'Fasten it before you store it, so it does not tangle.', colours: [c('Clear', '#f4f1ea', 16, 5)] },
  { id: 'flower', name: 'Flower claw clip', design: 'Lavender', kind: 'Hair', price: 59, unit: 'single piece', photo: 'flower-clip', wear: ['saree', 'dress', 'top'], dye: 'flower-clip',
    story: 'Five round petals and a strong grip. Wear one at the back or two at the sides.', made: 'Matt acetate with a steel spring', size: '7 cm across', care: 'Rinse and air dry.', colours: [c('Lavender', '#b79fd0', 60, 33), c('Vermilion', '#f0572b', 60, 21), c('Lemon', '#ece23c', 60, 9), c('Violet', '#6d1b9a', 60, 26)] },
  { id: 'salangai', name: 'Dance bells', design: 'First Step', kind: 'Jewellery', price: 649, unit: 'pair', photo: 'ghungroo', wear: ['saree'],
    story: 'Rows of brass bells on a padded red band. For the first arangetram, and every practice before it.', made: 'Brass bells on padded cotton, cotton cord', size: 'One size, ties to fit', care: 'Wipe the bells dry after practice.', colours: [c('Red', '#d3202c', 14, 3)] },
  { id: 'polish', name: 'Nail polish', design: 'Colour Counter', kind: 'Beauty', price: 69, unit: 'one bottle', photo: 'nail-polish', wear: ['saree', 'dress', 'top', 'anarkali'],
    story: 'From quiet beige to peacock teal. Bring your bangle to the counter and we will find its match.', made: 'Gloss nail lacquer in a glass bottle', size: '9 ml', care: 'Close it tightly. Keep away from flame.', colours: [c('Rani pink', '#d4145f', 30, 24), c('Vermilion', '#f0572b', 30, 12), c('Peacock', '#0f8f87', 30, 27), c('Violet', '#7a49b5', 30, 14), c('Leaf green', '#8dbb3c', 30, 30)] },
  { id: 'pouch', name: 'Velvet pouch', design: 'Thamboolam', kind: 'Bags', price: 95, unit: 'single piece', photo: 'pouch', wear: ['saree', 'top'],
    story: 'A soft velvet pouch for a return gift, or for the jhumkas you do not want to scratch.', made: 'Velvet with a soft cord', size: '10 x 13 cm', care: 'Brush lightly. Do not iron.', colours: [c('Blush pink', '#eec3c4', 100, 64)] },
  { id: 'vine', name: 'Engraved bangle', design: 'Kodi', kind: 'Bangles', price: 249, unit: 'single piece', photo: 'vine-bangle', wear: ['saree', 'dress', 'top', 'gown'],
    story: 'A single band with a leafy vine running all the way round. Kodi means creeper, and this one never ends.', made: 'Brass with a gold-tone finish', size: '2.4, 2.6 and 2.8', care: 'Keep dry. Wipe with a soft cloth.', colours: [c('Gold', '#e0ac4a', 22, 8)] },
  { id: 'goldhoops', name: 'Gold hoop earrings', design: 'Every Day', kind: 'Jewellery', price: 149, unit: 'pair', photo: 'gold-hoops', wear: ['dress', 'top', 'gown'],
    story: 'Small, smooth and rounded. The pair for a dress, a crop top or a college day, when jhumkas feel like too much.', made: 'Brass with a gold-tone finish, hinged clasp', size: '2 cm across', care: 'Keep dry. Wipe with a soft cloth.', colours: [c('Gold', '#e0ac4a', 40, 16)] },
  { id: 'heartchain', name: 'Heart pendant chain', design: 'First Letter', kind: 'Jewellery', price: 249, unit: 'single piece', photo: 'heart-chain', wear: ['dress', 'top'],
    story: 'A light link chain with one open-work heart. It sits just below the neckline of a dress or a top.', made: 'Gold-tone chain, two-tone metal heart', size: '45 cm', care: 'Fasten it before you store it, so it does not tangle.', colours: [c('Gold', '#e0ac4a', 25, 9)] },
  { id: 'bridalharam', name: 'Long haram necklace', design: 'Kalyana Malai', kind: 'Bridal', price: 2499, unit: 'single piece', photo: 'bridal-haram', wear: [],
    story: 'Flower links lead down to a broad pendant with bead drops. This is the piece the photographs are taken around.', made: 'Brass with an antique gold finish, coloured stones', size: 'About 60 cm', care: 'Keep dry and away from perfume. Store each piece in its own pouch.', colours: [c('Antique gold', '#e0ac4a', 8, 3)] },
  { id: 'rubyharam', name: 'Ruby haram and earring set', design: 'Muhurtham', kind: 'Bridal', price: 1899, unit: 'set of 3', photo: 'ruby-haram', wear: [],
    story: 'Two rows of deep pink stones that meet in a round flower pendant, with small earrings to match.', made: 'Brass with a gold-tone finish, cut glass stones', size: 'About 50 cm', care: 'Keep dry and away from perfume. Store each piece in its own pouch.', colours: [c('Ruby', '#a3124a', 10, 6)] },
  { id: 'lakshmi', name: 'Lakshmi choker necklace', design: 'Varalakshmi', kind: 'Bridal', price: 1599, unit: 'single piece', photo: 'lakshmi-choker', wear: [],
    story: 'Lakshmi sits at the centre of open leaf work, with a single pearl below. Worn high, above the haram.', made: 'Brass with a gold-tone finish, glass pearl', size: 'Adjustable cord', care: 'Keep dry and away from perfume. Store each piece in its own pouch.', colours: [c('Gold', '#e0ac4a', 9, 5)] },
  { id: 'pearlharam', name: 'Pearl disc necklace', design: 'Mandapam', kind: 'Bridal', price: 1299, unit: 'single piece', photo: 'pearl-pendant', wear: [],
    story: 'Round discs of fine beadwork, edged with a fringe of golden pearls that moves as you walk.', made: 'Brass with a gold-tone finish, glass pearls', size: 'Pendant about 7 cm', care: 'Keep dry and away from perfume. Store each piece in its own pouch.', colours: [c('Gold and pearl', '#e0ac4a', 7, 3)] },
  { id: 'kundanpendant', name: 'Kundan pendant', design: 'Nalangu', kind: 'Bridal', price: 799, unit: 'single piece', photo: 'kundan-pendant', wear: [],
    story: 'Clear, red and green stones packed close, with a green drop below. Hang it on a chain or a string of pearls.', made: 'Brass with an antique finish, kundan-style glass', size: 'About 8 cm', care: 'Keep dry and away from perfume. Store each piece in its own pouch.', colours: [c('Emerald and ruby', '#0b5a3c', 12, 4)] },
  { id: 'bridaljhumka', name: 'Temple jhumka earrings', design: 'Nadaswaram', kind: 'Bridal', price: 699, unit: 'pair', photo: 'temple-jhumka', wear: [],
    story: 'A round flower stud, a full dome and a curtain of small golden drops. Heavy to look at, made to be danced in.', made: 'Brass with a gold-tone finish, red glass stones', size: 'About 7 cm long', care: 'Keep dry and away from perfume. Store each piece in its own pouch.', colours: [c('Gold and ruby', '#e0ac4a', 20, 11)] },
  { id: 'bridalkada', name: 'Broad bridal bangle pair', design: 'Seer Varisai', kind: 'Bridal', price: 1099, unit: 'pair', photo: 'bridal-kada', wear: [],
    story: 'Wide bands with beaded edges and small red flowers. Wear them at each end of a stack of glass bangles.', made: 'Brass with a gold-tone finish, red enamel', size: '2.4, 2.6 and 2.8', care: 'Keep dry and away from perfume. Store each piece in its own pouch.', colours: [c('Gold', '#e0ac4a', 14, 6)] },
]
/** Samples added after the first version, by the version that brought them. A browser that saved its shop earlier gets each of them once. */
export const SEED = 3, SEED_NEW: Record<string, number> = { goldhoops: 2, heartchain: 2, bridalharam: 3, rubyharam: 3, lakshmi: 3, pearlharam: 3, kundanpendant: 3, bridaljhumka: 3, bridalkada: 3 }
export const BUDGETS = [99, 299, 999]
export const LOW = 5
export const left = (v: Colour) => Math.max(0, v.got - v.sold)
export const totals = (p: Product) => p.colours.reduce((t, v) => ({ got: t.got + v.got, sold: t.sold + v.sold, left: t.left + left(v) }), { got: 0, sold: 0, left: 0 })
export const stockText = (n: number) => (n === 0 ? 'Sold out' : n <= LOW ? `Only ${n} left` : `${n} left`)

/** Silk colours for the outfit pages. */
export const SILKS: { name: string; hex: string }[] = [
  { name: 'Rani pink', hex: '#d4145f' }, { name: 'Arakku maroon', hex: '#8f1029' }, { name: 'Kumkum red', hex: '#d3202c' }, { name: 'Vermilion', hex: '#f0572b' },
  { name: 'Turmeric', hex: '#f2b400' }, { name: 'Lemon', hex: '#ece23c' }, { name: 'Parrot green', hex: '#2fa83a' }, { name: 'Bottle green', hex: '#0b5a3c' },
  { name: 'Peacock', hex: '#07808a' }, { name: 'MS blue', hex: '#1c4fd0' }, { name: 'Violet', hex: '#6d1b9a' }, { name: 'Jasmine white', hex: '#fbf4ea' },
]
export const nearest = (hex: string) => SILKS.find((s) => s.hex === hex)?.name ?? hex

/** Distance between two colours as the eye sees it (OKLab). */
function lab(hex: string) {
  const n = parseInt(hex.slice(1), 16), [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 })
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0815 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b)
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s]
}
export const far = (a: string, b: string) => { const x = lab(a), y = lab(b); return Math.hypot((x[0] - y[0]) * 0.6, x[1] - y[1], x[2] - y[2]) }
/** For each kind, the in-stock pieces whose colour sits closest to the saree. The lead colour wins ties. */
export function match(products: Product[], lead: string, other: string) {
  const want: [Kind, number][] = [['Bangles', 1], ['Jewellery', 2], ['Hair', 1], ['Beauty', 1], ['Bags', 1]]
  return want.flatMap(([kind, n]) => products.filter((p) => p.kind === kind).flatMap((p) => {
    const best = p.colours.map((v, i) => ({ p, i, score: left(v) ? Math.min(far(v.hex, lead), far(v.hex, other) + 0.06) : 99 })).sort((a, b) => a.score - b.score)[0]
    return best && best.score < 99 ? [best] : []
  }).sort((a, b) => a.score - b.score).slice(0, n))
}
