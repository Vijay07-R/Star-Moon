import { load } from './photos'

/** One photograph of a roll of glass bangles on its hook. `map` says which real bangle each point belongs to, counted from the front, so each can take its own colour. */
export const ROLL = 24
export interface Bangle { hex: string; glitter: boolean }
type Photo = { w: number; h: number; light: Uint8ClampedArray; plain: Uint8ClampedArray; map: Uint8ClampedArray }
let ready: Promise<Photo> | undefined
const read = () => (ready ??= Promise.all([load('roll/light'), load('roll/map')]).then(([light, map]) => {
  const w = map.naturalWidth, h = map.naturalHeight, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true })!
  c.width = w; c.height = h * 2
  g.drawImage(light, 0, 0); const l = g.getImageData(0, 0, w, h).data, p = g.getImageData(0, h, w, h).data
  g.clearRect(0, 0, w, h); g.drawImage(map, 0, 0)
  return { w, h, light: l, plain: p, map: g.getImageData(0, 0, w, h).data }
}))
const FLECK = [240, 215, 170], MID = 0.62
/** Paints the photo with the given bangles, first one at the back, or just one square of it when `part` is set. */
export async function paintRoll(c: HTMLCanvasElement, bangles: Bangle[], part?: [number, number, number], wanted = () => true) {
  const { w, h, light, plain, map } = await read()
  if (!wanted()) return
  const [x0, y0, pw, ph] = part ? [part[0], part[1], part[2], part[2]] : [0, 0, w, h], n = bangles.length
  c.width = pw; c.height = ph
  const g = c.getContext('2d')!, out = g.createImageData(pw, ph), px = out.data
  const looks = bangles.map((b) => { const v = parseInt(b.hex.slice(1), 16); return { rgb: [v >> 16, (v >> 8) & 255, v & 255], from: b.glitter ? light : plain, glitter: b.glitter } })
  for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
    const i = ((y + y0) * w + x + x0) * 4, k = Math.round(map[i] / 8), o = (y * pw + x) * 4
    if (!k || k > n) continue
    const b = looks[n - k], l = b.from[i] / 255, f = b.glitter ? map[i + 1] / 224 : 0
    for (let q = 0; q < 3; q++) {
      const v = b.rgb[q], lit = l < MID ? v * (0.16 + (0.84 * l) / MID) : v + (255 - v) * ((l - MID) / (1 - MID)) * 0.8
      px[o + q] = lit * (1 - f) + FLECK[q] * Math.min(1.05, 0.35 + 0.75 * l) * f
    }
    px[o + 3] = 255
  }
  g.putImageData(out, 0, 0)
}
/** Which bangle, counted from the back, is at this point of the photo (0 to 1 each way). */
export async function bangleAt(x: number, y: number, n: number) {
  const { w, h, map } = await read(), k = Math.round(map[(Math.min(h - 1, Math.floor(y * h)) * w + Math.min(w - 1, Math.floor(x * w))) * 4] / 8)
  return k && k <= n ? n - k : -1
}
