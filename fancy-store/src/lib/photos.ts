const files = import.meta.glob<string>('../photos/**/*.{webp,jpg,jpeg,png}', { eager: true, query: '?url', import: 'default' })
const byName = new Map(Object.entries(files).map(([path, url]) => [path.replace('../photos/', '').replace(/\.\w+$/, ''), url]))
/** Address of a photo: one uploaded in the admin page, or a file in src/photos named without its ending. */
export const photo = (name: string) => (name.startsWith('data:') ? name : byName.get(name) ?? '')

/** Shrinks an uploaded photo so a shop's whole range stays light. */
export async function shrink(file: File, max = 1100) {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image(); img.src = url; await img.decode()
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas')
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k)
    const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', 0.84)
  } finally { URL.revokeObjectURL(url) }
}

const loads = new Map<string, Promise<HTMLImageElement>>(), dyed = new Map<string, Promise<HTMLCanvasElement>>()
export const load = (name: string) => {
  let p = loads.get(name)
  if (!p) { p = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = photo(name) }); loads.set(name, p) }
  return p
}
/** Recolours a grey cut-out photo: shadows stay deep, highlights stay bright, the middle takes the colour. */
export function dye(name: string, hex: string, max = 640) {
  const key = `${name} ${hex} ${max}`
  let p = dyed.get(key)
  if (!p) { p = load(`cut/${name}-tint`).then((img) => paint(img, hex, max)); dyed.set(key, p) }
  return p
}
/** A recoloured cut-out set on a white square, sharp enough to look at through the glass. */
export async function dyedPicture(name: string, hex: string) {
  const src = await dye(name, hex, 1100), c = document.createElement('canvas'), k = 960 / Math.max(src.width, src.height)
  c.width = c.height = 1200
  const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, 1200, 1200)
  g.drawImage(src, 600 - (src.width * k) / 2, 600 - (src.height * k) / 2, src.width * k, src.height * k)
  return c.toDataURL('image/jpeg', 0.92)
}
function paint(img: HTMLImageElement, hex: string, max: number) {
  const w = Math.min(max, img.naturalWidth), h = Math.round((w * img.naturalHeight) / img.naturalWidth)
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.drawImage(img, 0, 0, w, h)
  const d = g.getImageData(0, 0, w, h), px = d.data, n = parseInt(hex.slice(1), 16), rgb = [n >> 16, (n >> 8) & 255, n & 255], mid = 0.62
  for (let i = 0; i < px.length; i += 4) {
    if (!px[i + 3]) continue
    const l = px[i] / 255
    for (let k = 0; k < 3; k++) px[i + k] = l < mid ? rgb[k] * (0.22 + (0.78 * l) / mid) : rgb[k] + (255 - rgb[k]) * ((l - mid) / (1 - mid)) * 0.62
  }
  g.putImageData(d, 0, 0)
  return c
}
