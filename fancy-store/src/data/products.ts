import type { Paint } from '../three/kit'
import type { ModelId } from '../three/models'

export interface Colourway extends Paint { name: string }
export interface Part { key: string; name: string; made: string }
export interface Product {
  id: ModelId
  name: string
  design: string
  kind: 'Bangles' | 'Jewellery' | 'Hair' | 'Beauty' | 'Bags'
  price: number
  unit: string
  story: string
  special: [string, string, string]
  size: string
  care: string
  colours: Colourway[]
  parts: Part[]
}
const c = (name: string, a: string, b: string, metal: Paint['metal'] = 'gold'): Colourway => ({ name, a, b, metal })

/** Sample range for the demo: names, prices and specifications are placeholders. */
export const PRODUCTS: Product[] = [
  {
    id: 'bangles', name: 'Glass bangle dozen', design: 'First Rain', kind: 'Bangles', price: 89, unit: 'set of 12',
    story: 'Five smooth glass bangles, four twisted ones and three gilt spacers, ordered so no two neighbours match. Shake the set and you hear why everyone wears more than one.',
    special: ['Three textures in one dozen', 'Gilt dots fired on, not painted', 'Sizes 2.2 to 2.10'],
    size: '2.2, 2.4, 2.6, 2.8 and 2.10', care: 'Wipe with a dry cloth. Take off before washing vessels.',
    colours: [c('Rani and turmeric', '#e01b6a', '#f6c21c'), c('Parrot and pink', '#12a150', '#f0368a'), c('Peacock and lime', '#0b8f9a', '#a8d422'), c('Kumkum and white', '#d11f2c', '#ffffff')],
    parts: [{ key: 'glass', name: 'Smooth bangles', made: 'Coloured glass with fired gilt dots' }, { key: 'twist', name: 'Twisted bangles', made: 'Glass rod, twisted while hot' }, { key: 'gilt', name: 'Gilt spacers', made: 'Ridged brass, gold-tone finish' }],
  },
  {
    id: 'kada', name: 'Stone kada', design: 'Mylapore Tank', kind: 'Bangles', price: 749, unit: 'single piece',
    story: 'A broad band with sixteen stones set all the way round, so it never shows a bad side. The screw pin lets it close snugly without squeezing over your knuckles.',
    special: ['Opens with a screw pin', '160 beads along the two edges', 'Stones on the full circle'],
    size: 'Opens to fit 2.4 to 2.8', care: 'Keep dry. Store in the pouch, away from perfume.',
    colours: [c('Ruby and emerald', '#d3123f', '#0c9a5b'), c('Sapphire and rose', '#1f49d6', '#ff5fa2'), c('Peacock and ruby', '#0aa3a0', '#e0215f')],
    parts: [{ key: 'band', name: 'Band', made: 'Shaped brass, matt gold finish' }, { key: 'stones', name: 'Stones', made: 'Cut glass in raised collars' }, { key: 'beads', name: 'Beaded edge', made: 'Brass grain, polished' }, { key: 'screw', name: 'Screw pin', made: 'Threaded brass, turns by hand' }],
  },
  {
    id: 'jhumka', name: 'Jhumka earrings', design: 'Temple Bell', kind: 'Jewellery', price: 349, unit: 'pair',
    story: 'A flower stud holds a fluted dome that swings on its own hook. Turn the pair quickly and watch the pearls lag behind, the way they do when you laugh.',
    special: ['Dome swings freely', '22 pearls on every rim', 'Hollow dome keeps it light'],
    size: '5.5 cm long, 3 cm wide', care: 'Put on after hairspray and perfume.',
    colours: [c('Violet and leaf', '#7a1fa2', '#17a862'), c('Ruby and white', '#d3123f', '#ffffff'), c('Peacock and coral', '#07909a', '#ff6a4d'), c('Silver and rani', '#e01b6a', '#ffffff', 'silver')],
    parts: [{ key: 'hook', name: 'Ear hook', made: 'Brass wire, smooth-tipped' }, { key: 'stud', name: 'Flower stud', made: 'Eight glass petals round a cut stone' }, { key: 'dome', name: 'Dome', made: 'Hollow fluted brass' }, { key: 'stones', name: 'Stone rows', made: 'Cut glass, two sizes' }, { key: 'pearls', name: 'Pearl fringe', made: 'Glass pearls on brass pins' }],
  },
  {
    id: 'choker', name: 'Pearl choker', design: 'Marina Morning', kind: 'Jewellery', price: 899, unit: 'single piece',
    story: 'Three rows of pearls held level by gold bars, with one bright medallion at the throat. The silk cord at the back slides, so it fits high or low.',
    special: ['Slides to any neck size', '174 pearls in three rows', 'Bars stop the rows tangling'],
    size: '28 to 40 cm', care: 'Pearls last. Wear it last, take it off first.',
    colours: [c('Ruby and sapphire', '#e0262b', '#2456d6'), c('Emerald and rani', '#0c9a5b', '#e01b6a'), c('Violet and gold', '#7a1fa2', '#f6c21c')],
    parts: [{ key: 'pearls', name: 'Pearl rows', made: 'Glass pearls, knotted thread' }, { key: 'spacers', name: 'Spacer bars', made: 'Brass, gold-tone finish' }, { key: 'pendant', name: 'Medallion', made: 'Cut glass in a beaded brass setting' }, { key: 'cord', name: 'Back cord', made: 'Silk-look cord with a tassel' }],
  },
  {
    id: 'clip', name: 'Pearl claw clip', design: 'Two-Tone Twist', kind: 'Hair', price: 129, unit: 'single piece',
    story: 'One jaw in each colour, so it changes as you turn your head. Twelve curved teeth hold thick, oiled or freshly washed hair without sliding.',
    special: ['A different colour on each side', 'Holds thick hair', 'Rounded teeth, no snagging'],
    size: '9 cm wide', care: 'Rinse and air dry. Keep off a hot dashboard.',
    colours: [c('Rani and turmeric', '#e01b6a', '#f6c21c'), c('Peacock and coral', '#07909a', '#ff6a4d'), c('Milk and kumkum', '#fff1ea', '#c81e33'), c('Coffee and cream', '#5a2a1c', '#f3d9b8')],
    parts: [{ key: 'jaws', name: 'Jaws', made: 'Glossy acetate, 4 mm thick' }, { key: 'studs', name: 'Pearl studs', made: 'Glass pearls in brass rings' }, { key: 'spring', name: 'Spring', made: 'Steel, seven turns' }, { key: 'pin', name: 'Hinge pin', made: 'Brass rod' }],
  },
  {
    id: 'scrunchie', name: 'Silk scrunchie', design: 'Pattu Border', kind: 'Hair', price: 49, unit: 'single piece',
    story: 'Made like a silk saree: a full, pleated body with a zari border running round it. The little coin charm hangs clear of your hair.',
    special: ['Zari border on both faces', 'Wide pleats, no hair crease', 'Coin charm unhooks'],
    size: '11 cm across', care: 'Hand wash cold, dry in shade.',
    colours: [c('Peacock and rani', '#0b9a94', '#e01b6a'), c('Arakku and leaf', '#a3122f', '#17a862'), c('Turmeric and violet', '#f2b600', '#7a1fa2'), c('Rose and sapphire', '#f27aa8', '#2456d6')],
    parts: [{ key: 'silk', name: 'Pleated body', made: 'Art silk' }, { key: 'zari', name: 'Zari border', made: 'Gold-tone thread' }, { key: 'elastic', name: 'Elastic', made: 'Covered rubber core' }, { key: 'charm', name: 'Coin charm', made: 'Brass with a glass stone' }],
  },
  {
    id: 'mirror', name: 'Hand mirror', design: 'Chettinad Rose', kind: 'Beauty', price: 279, unit: 'single piece',
    story: 'The front is all business: clear glass in a stone-set frame. Turn it over for the lacquer back, with twenty-four gold petals round a single stone.',
    special: ['As pretty from behind', 'Stones set round the frame', 'Balanced to stand in the hand'],
    size: '24 cm long', care: 'Spray the cloth, not the mirror.',
    colours: [c('Violet and leaf', '#6d1b9a', '#17a862'), c('Kumkum and turmeric', '#c81e33', '#f6c21c'), c('Peacock and rani', '#06737c', '#e01b6a')],
    parts: [{ key: 'frame', name: 'Frame', made: 'Brass with glass stones' }, { key: 'glass', name: 'Mirror', made: 'Silvered glass' }, { key: 'back', name: 'Back plate', made: 'Lacquered wood with brass petals' }, { key: 'handle', name: 'Handle', made: 'Turned, lacquered wood' }],
  },
  {
    id: 'attar', name: 'Attar bottle', design: 'Malli Evening', kind: 'Beauty', price: 249, unit: '12 ml',
    story: 'Jasmine attar in an eight-sided bottle. The faceted stopper carries a long glass dipper, so one touch is one drop.',
    special: ['Alcohol-free jasmine attar', 'Glass dipper in the stopper', 'Refill the bottle in store'],
    size: '9 cm tall', care: 'Keep it upright and out of the sun.',
    colours: [c('Amber and sapphire', '#f07a1c', '#2456d6'), c('Rose and emerald', '#ef3f7d', '#0c9a5b'), c('Leaf and violet', '#5fae1e', '#7a1fa2')],
    parts: [{ key: 'stopper', name: 'Stopper', made: 'Faceted glass with a dipper rod' }, { key: 'collar', name: 'Collar', made: 'Beaded brass' }, { key: 'filigree', name: 'Belt', made: 'Brass wire with glass stones' }, { key: 'bottle', name: 'Bottle', made: 'Eight-sided clear glass' }, { key: 'perfume', name: 'Attar', made: 'Jasmine in a light oil base' }],
  },
  {
    id: 'lipstick', name: 'Matte lipstick', design: 'Filter Kaapi', kind: 'Beauty', price: 199, unit: '3.5 g',
    story: 'Shades picked against real saree borders instead of a colour chart. The case takes a refill, so you keep the good part.',
    special: ['Refillable case', 'Stone set in the cap', 'Shades named after Chennai evenings'],
    size: '8 cm tall', care: 'Keep below 35 degrees. Not on the dashboard.',
    colours: [c('Kumkum red', '#2b1220', '#c4152f'), c('Rani pink', '#04383d', '#e0246f'), c('Kaapi brown', '#7a1631', '#8a4030'), c('Coral', '#f4e2c8', '#f0573f')],
    parts: [{ key: 'bullet', name: 'Colour', made: 'Matte wax with castor oil' }, { key: 'sleeve', name: 'Sleeve', made: 'Ridged brass' }, { key: 'base', name: 'Twist base', made: 'Lacquered metal' }, { key: 'cap', name: 'Cap', made: 'Lacquered metal with a glass stone' }],
  },
  {
    id: 'bindi', name: 'Stone bindi card', design: 'Full Moon', kind: 'Beauty', price: 29, unit: 'card of 12',
    story: 'Rounds and drops on one card, from festival size down to office size. Each one is velvet underneath with a stone on top.',
    special: ['Two shapes, four sizes', 'Re-sticks a few times', 'Fits inside a phone case'],
    size: '7 x 9.5 cm card', care: 'Put it back on the card after use.',
    colours: [c('Leaf and rani', '#0d8f7c', '#e01b6a'), c('Rani and black', '#e01b6a', '#2a1020'), c('Turmeric and kumkum', '#f6c21c', '#c81e33'), c('Violet and arakku', '#6d1b9a', '#a3122f')],
    parts: [{ key: 'stones', name: 'Stones', made: 'Cut glass and brass dots' }, { key: 'felt', name: 'Bindi', made: 'Velvet on skin-safe gum' }, { key: 'card', name: 'Card', made: 'Printed board, foil border' }],
  },
  {
    id: 'kolusu', name: 'Bell anklet', design: 'First Step', kind: 'Jewellery', price: 599, unit: 'single piece',
    story: 'Twenty-eight little bells on a double chain. Drag it hard and it rings. Walk in it and the whole house knows you are home.',
    special: ['28 bells that really ring', 'Double chain sits flat', 'Hook closes one-handed'],
    size: '24 to 27 cm', care: 'Polish with a dry cotton cloth.',
    colours: [c('Violet', '#7a1fa2', '#e01b6a', 'silver'), c('Ruby', '#d3123f', '#d3123f', 'silver'), c('Emerald on gold', '#0c9a5b', '#0c9a5b')],
    parts: [{ key: 'chain', name: 'Double chain', made: 'White metal links' }, { key: 'motifs', name: 'Stone plates', made: 'Cut glass on white metal' }, { key: 'bells', name: 'Bells', made: 'White metal with a loose bead inside' }, { key: 'hook', name: 'Hook', made: 'Bent wire with a stone tip' }],
  },
  {
    id: 'potli', name: 'Silk potli bag', design: 'Thamboolam', kind: 'Bags', price: 449, unit: 'single piece',
    story: 'Named after the gift bag you take home from a wedding, and made to outlast it. Body and frill come in contrast colours, like a saree and its border.',
    special: ['Fits a phone, keys and lipstick', 'Pearl handle', 'Stone and zari belt'],
    size: '18 x 20 cm', care: 'Spot clean. Stuff with paper to store.',
    colours: [c('Coral and sapphire', '#f2503f', '#2456d6'), c('Rani and leaf', '#d5135f', '#17a862'), c('Peacock and turmeric', '#07808a', '#f6b800'), c('Violet and rose', '#6d1b9a', '#f27aa8')],
    parts: [{ key: 'handle', name: 'Handle', made: 'Glass pearls on steel wire' }, { key: 'frill', name: 'Frill', made: 'Pleated art silk' }, { key: 'cord', name: 'Drawstring', made: 'Twisted cord with tassels' }, { key: 'zari', name: 'Belt', made: 'Zari tape, stones and pearls' }, { key: 'pouch', name: 'Pouch', made: 'Art silk with a cotton lining' }],
  },
]
export const product = (id: string) => PRODUCTS.find((p) => p.id === id)
export const BUDGETS = [99, 299, 999]

/** Silk colours for Saree Match. */
export const SILKS: { name: string; hex: string; cool?: boolean }[] = [
  { name: 'Rani pink', hex: '#d4145f' }, { name: 'Arakku maroon', hex: '#8f1029' }, { name: 'Kumkum red', hex: '#d3202c' }, { name: 'Vermilion', hex: '#f0572b' },
  { name: 'Turmeric', hex: '#f2b400' }, { name: 'Lemon', hex: '#ece23c' }, { name: 'Parrot green', hex: '#2fa83a' }, { name: 'Bottle green', hex: '#0b5a3c' },
  { name: 'Peacock', hex: '#07808a', cool: true }, { name: 'MS blue', hex: '#1c4fd0', cool: true }, { name: 'Violet', hex: '#6d1b9a', cool: true }, { name: 'Jasmine white', hex: '#fbf4ea', cool: true },
]
export const nearest = (hex: string) => SILKS.find((s) => s.hex === hex)?.name ?? hex
