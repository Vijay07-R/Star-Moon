import * as THREE from 'three'
import data from '../data/lettering.json'
import { reducedMotion, stage } from './stage'
import type { View } from './stage'

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
type Contour = number[][]
const glyphs = data.glyphs as Record<string, Contour[]>
const cache = new Map<string, THREE.BufferGeometry | null>()

/** One letter as a bevelled solid, 1 unit = 1em, baseline at y = 0, centred on x and y. */
function letter(ch: string) {
  if (cache.has(ch)) return cache.get(ch)!
  const contours = glyphs[ch]
  if (!contours?.length) { cache.set(ch, null); return null }
  const paths = contours.map((c) => {
    const p = new THREE.Path(); p.moveTo(c[0][0], c[0][1])
    for (const s of c.slice(1)) if (s.length === 2) p.lineTo(s[0], s[1]); else p.quadraticCurveTo(s[0], s[1], s[2], s[3])
    return { p, area: THREE.ShapeUtils.area(p.getPoints(4)), pts: p.getPoints(4) }
  })
  const inside = (q: THREE.Vector2, poly: THREE.Vector2[]) => {
    let r = false
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++)
      if (poly[i].y > q.y !== poly[j].y > q.y && q.x < ((poly[j].x - poly[i].x) * (q.y - poly[i].y)) / (poly[j].y - poly[i].y) + poly[i].x) r = !r
    return r
  }
  const solids = paths.filter((a) => paths.filter((b) => b !== a && inside(a.pts[0], b.pts)).length % 2 === 0)
  const shapes = solids.map((s) => {
    const shape = new THREE.Shape(); shape.curves = s.p.curves
    shape.holes.push(...paths.filter((h) => !solids.includes(h) && inside(h.pts[0], s.pts)).map((h) => h.p))
    return shape
  })
  const g = new THREE.ExtrudeGeometry(shapes, { depth: 0.17, bevelThickness: 0.022, bevelSize: 0.012, bevelOffset: -0.008, bevelSegments: 3, curveSegments: 7 })
  g.translate(0, 0, -0.17)
  cache.set(ch, g)
  return g
}

interface Glyph { mesh: THREE.Group; cx: number; cy: number; rx: number; ry: number; z: number; vx: number; vy: number; vz: number; delay: number; w: number }
const DISTANCE = 1500

/** Draws a heading's own text as 3D letters, laid exactly over the DOM text. */
export class LetterView implements View {
  canvas: HTMLCanvasElement
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(30, 1, 10, 6000)
  private glyphs: Glyph[] = []
  private group = new THREE.Group()
  private mats: THREE.Material[]
  private text: HTMLElement
  private pointer = { x: -1e4, y: -1e4, on: 0 }
  private age: number
  private calm = false
  private seen = 0
  private off: (() => void)[] = []

  constructor(canvas: HTMLCanvasElement, text: HTMLElement, face: string, side: string) {
    this.canvas = canvas; this.text = text
    this.age = reducedMotion() ? 9 : 0
    const f = new THREE.MeshPhysicalMaterial({ color: face, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.8, emissive: face, emissiveIntensity: 0.22 })
    const s = new THREE.MeshPhysicalMaterial({ color: side, roughness: 0.6, envMapIntensity: 0.45 })
    this.mats = [f, s]
    const key = new THREE.DirectionalLight('#ffffff', 1.3); key.position.set(-1, 2, 3); this.scene.add(key, this.group)
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect(); this.pointer.x = e.clientX - r.left; this.pointer.y = e.clientY - r.top
      const near = this.pointer.x > -80 && this.pointer.x < r.width + 80 && this.pointer.y > -80 && this.pointer.y < r.height + 80
      if (near || this.pointer.on) { this.pointer.on = near ? 1 : 0; this.calm = false; stage().wake() }
    }
    const leave = (e: PointerEvent) => { if (e.pointerType !== 'mouse') { this.pointer.on = 0; this.calm = false; stage().wake() } }
    addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', move, { passive: true })
    addEventListener('pointerup', leave); addEventListener('pointercancel', leave)
    this.off.push(() => { removeEventListener('pointermove', move); removeEventListener('pointerdown', move); removeEventListener('pointerup', leave); removeEventListener('pointercancel', leave) })
    this.off.push(stage().add(this))
  }

  resize(w: number, h: number) {
    this.camera.fov = (2 * Math.atan(h / 2 / DISTANCE) * 180) / Math.PI
    this.camera.position.set(0, 0, DISTANCE)
    this.layout(w, h)
  }

  /** Reads where the browser put every character, so wrapping and kerning come for free. */
  private layout(w: number, h: number) {
    this.group.clear(); this.glyphs = []
    const box = this.canvas.getBoundingClientRect(), size = parseFloat(getComputedStyle(this.text).fontSize), range = document.createRange()
    const walk = document.createTreeWalker(this.text, NodeFilter.SHOW_TEXT)
    const sx = box.width / w || 1
    for (let n = walk.nextNode(); n; n = walk.nextNode()) [...n.textContent!].forEach((ch, i) => {
      const geo = letter(ch); if (!geo) return
      range.setStart(n, i); range.setEnd(n, i + 1)
      const r = range.getBoundingClientRect()
      const left = (r.left - box.left) / sx, base = (r.top - box.top + r.height * (data.ascent / (data.ascent + data.descent))) / sx
      const cx = left + r.width / 2, cy = base - size * 0.33
      const g = new THREE.Group(), m = new THREE.Mesh(geo, this.mats)
      m.scale.setScalar(size); m.position.set(left - cx, cy - base, 0); g.add(m)
      g.position.set(cx - w / 2, h / 2 - cy, 0); this.group.add(g)
      this.glyphs.push({ mesh: g, cx, cy, rx: 0, ry: 0, z: 0, vx: 0, vy: 0, vz: 0, delay: this.glyphs.length * 0.035, w: size })
    })
    this.calm = false
  }

  tick(dt: number, time: number) {
    if (this.calm) return false
    // Follow the clock, not the frame count, so slow phones still get their headings on time.
    this.age += Math.min(0.4, Math.max(dt, this.seen ? time - this.seen : 0)); this.seen = time
    let energy = 0
    const last = (this.glyphs.at(-1)?.delay ?? 0) + 1
    for (const g of this.glyphs) {
      const k = Math.min(1, Math.max(0, (this.age - g.delay) / 0.75)), ease = 1 - (1 - k) ** 3, reach = Math.max(90, g.w * 1.5)
      let tx = -0.13, ty = 0.2, tz = 0
      if (this.pointer.on) {
        const dx = this.pointer.x - g.cx, dy = this.pointer.y - g.cy, d = Math.hypot(dx, dy), f = Math.max(0, 1 - d / reach)
        ty += (dx / reach) * f * 2.3; tx += (dy / reach) * f * 2.3; tz = f * g.w * 0.35
      }
      const spring = (v: number, p: number, t: number) => (v + (t - p) * 130 * dt) * Math.exp(-dt * 9)
      g.vx = spring(g.vx, g.rx, tx); g.vy = spring(g.vy, g.ry, ty); g.vz = spring(g.vz, g.z, tz)
      g.rx += g.vx * dt; g.ry += g.vy * dt; g.z += g.vz * dt
      energy += Math.abs(g.vx) + Math.abs(g.vy) + Math.abs(tx - g.rx) + Math.abs(ty - g.ry)
      g.mesh.rotation.set(g.rx + (1 - ease) * -1.9, g.ry, 0)
      g.mesh.position.z = g.z + (1 - ease) * -g.w; g.mesh.scale.setScalar(lerp(0.001, 1, Math.min(1, k * 3)))
    }
    if (this.age > last && energy < 0.01) this.calm = true
    return true
  }
  dispose() { this.off.forEach((f) => f()); this.mats.forEach((m) => m.dispose()); this.scene.clear() }
}
