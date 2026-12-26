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

export type Finish = 'plain' | 'glass' | 'glitter' | 'stone'
const loads = new Map<string, Promise<HTMLImageElement>>(), dyed = new Map<string, Promise<HTMLCanvasElement>>()
const load = (name: string) => {
  let p = loads.get(name)
  if (!p) { p = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = photo(name) }); loads.set(name, p) }
  return p
}
/** Recolours a grey cut-out photo: shadows stay deep, highlights stay bright, the middle takes the colour. */
export function dye(name: string, hex: string, finish: Finish = 'plain') {
  const key = `${name} ${hex} ${finish}`
  let p = dyed.get(key)
  if (!p) { p = load(`cut/${name}-tint`).then((img) => paint(img, hex, finish)); dyed.set(key, p) }
  return p
}
function paint(img: HTMLImageElement, hex: string, finish: Finish) {
  const w = Math.min(640, img.naturalWidth), h = Math.round((w * img.naturalHeight) / img.naturalWidth)
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.drawImage(img, 0, 0, w, h)
  const d = g.getImageData(0, 0, w, h), px = d.data, n = parseInt(finish === 'stone' ? 'e0ac4a' : hex.slice(1), 16), rgb = [n >> 16, (n >> 8) & 255, n & 255], mid = 0.62
  // The front band runs along the lower edge of the ring. Averaging the edge hides small nicks in the cut-out.
  const band = h * 0.36, edge = Array.from({ length: w }, (_, x) => { for (let y = h - 1; y > 0; y--) if (px[(y * w + x) * 4 + 3] > 200) return y; return 0 })
  const low = (x: number) => { let t = 0, m = 0; for (let k = Math.max(0, x - 9); k <= Math.min(w - 1, x + 9); k++) { t += edge[k]; m++ } return t / m }
  if (finish === 'glass' || finish === 'glitter') for (let x = 0; x < w; x++) {
    // Swap the engraving for the soft light and thin shine of polished glass.
    const y0 = low(x), end = Math.sin((Math.PI * (x + w * 0.1)) / (w * 1.2))
    for (let y = Math.max(0, Math.floor(y0 - band)); y <= Math.min(h - 1, y0 + 4); y++) {
      const t = Math.max(0, (y0 - y) / band), shine = Math.exp(-(((t - 0.7) / 0.07) ** 2)) * 0.36 * Math.max(0, 1 - Math.abs(x / w - 0.34) * 2.4), i = (y * w + x) * 4
      const l = Math.min(1, 0.2 + 0.46 * Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.85)) * (0.55 + 0.45 * end) + shine)
      px[i] = l * 255
    }
  }
  for (let i = 0; i < px.length; i += 4) {
    if (!px[i + 3]) continue
    const l = px[i] / 255
    for (let k = 0; k < 3; k++) px[i + k] = l < mid ? rgb[k] * (0.22 + (0.78 * l) / mid) : rgb[k] + (255 - rgb[k]) * ((l - mid) / (1 - mid)) * 0.62
  }
  g.putImageData(d, 0, 0)
  if (finish === 'plain') return c
  g.globalCompositeOperation = 'source-atop'
  if (finish === 'glitter') for (let i = 0; i < 150; i++) {
    const x = Math.floor(w * (0.02 + 0.96 * ((i * 0.618034) % 1))), y = low(x) - band * (0.12 + 0.76 * ((i * 0.754878) % 1))
    g.fillStyle = i % 3 ? '#f6d489' : '#fff6dc'; g.beginPath(); g.ellipse(x, y, w * 0.0045, w * 0.0055, 0, 0, 7); g.fill()
  }
  if (finish === 'stone') for (let i = 0; i < 15; i++) {
    const a = Math.PI * (0.06 + (0.88 * i) / 14), x = w / 2 - Math.cos(a) * w * 0.485, rx = Math.max(3, Math.sin(a) * band * 0.36), ry = band * 0.34, y = low(Math.round(x)) - band * 0.5
    g.fillStyle = '#8a6118'; g.beginPath(); g.ellipse(x, y, rx + 3, ry + 3, 0, 0, 7); g.fill()
    const s = g.createRadialGradient(x - rx * 0.35, y - ry * 0.4, 1, x, y, ry * 1.1); s.addColorStop(0, '#fff'); s.addColorStop(0.28, hex); s.addColorStop(1, '#1a0d12')
    g.fillStyle = s; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill()
  }
  g.globalCompositeOperation = 'source-over'
  return c
}
