import * as THREE from 'three'
import { Builder, Palette, disposeTree, lerp, v3 } from './kit'
import { MODELS, bangle } from './models'
import type { BangleKind, ModelId } from './models'
import { PRODUCTS } from '../data/products'
import { reducedMotion, stage } from './stage'
import type { View } from './stage'
import { play } from '../lib/sound'

interface Piece {
  o: THREE.Group; id: ModelId; r: number; home: THREE.Vector3; pos: THREE.Vector3; vel: THREE.Vector3; spin: THREE.Vector3; drift: THREE.Vector3; wait: number; seed: number
  wide: [number, number, number]; tall: [number, number, number]
}
const FOV = 26, DIST = 1 / Math.tan((FOV / 2) * (Math.PI / 180))
/** x and y as fractions of the half screen, then size. First triple for wide screens, second for phones. */
const STARS: [ModelId, number, [number, number, number], [number, number, number], number][] = [
  ['kada', 0, [0.83, 0.5, 0.36], [0.72, 0.62, 0.25], 0], ['jhumka', 3, [-0.8, 0.62, 0.27], [-0.62, 0.7, 0.23], 0.1],
  ['potli', 2, [0.72, -0.48, 0.42], [0.55, -0.1, 0.27], 0.2], ['attar', 0, [0.4, -0.66, 0.25], [-0.12, -0.14, 0.17], 0.3], ['clip', 1, [0.16, 0.7, 0.24], [0.08, 0.66, 0.2], 0.4],
]
const RAIN: [BangleKind, string, [number, number, number], [number, number, number]][] = [
  ['glass', '#0fb5a6', [-0.56, 0.3, 0.17], [-0.8, 0.36, 0.13]], ['twist', '#f4e648', [-0.36, 0.72, 0.13], [-0.25, 0.8, 0.1]], ['metal', '#ffc64f', [0.5, 0.36, 0.2], [0.35, 0.42, 0.13]],
  ['glass', '#ff8a1f', [0.94, -0.02, 0.15], [0.86, 0.12, 0.11]], ['stone', '#1fae5a', [0.1, -0.52, 0.17], [-0.68, -0.14, 0.13]], ['glass', '#fff7fb', [-0.95, 0.06, 0.13], [-0.9, 0.08, 0.09]],
  ['twist', '#0fb5a6', [0.96, -0.8, 0.16], [-0.3, -0.02, 0.09]], ['glass', '#2f6bff', [0.55, 0.86, 0.12], [0.35, 0.9, 0.09]], ['metal', '#ffc64f', [-0.12, 0.42, 0.1], [-0.35, 0.5, 0.08]],
]

/** Bangles and treasures fall in, settle round the name, and scatter from the pointer. */
export class HeroView implements View {
  canvas: HTMLCanvasElement
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50)
  onOpen: (id: ModelId) => void = () => {}
  private pieces: Piece[] = []
  private palettes: Palette[] = []
  private aspect = 1
  private px = 1
  private age = 0
  private mouse = { x: 99, y: 99, vx: 0, vy: 0, on: false }
  private held: Piece | null = null
  private moved = 0
  private off: (() => void)[] = []

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const key = new THREE.DirectionalLight('#fff6ea', 1.6); key.position.set(-2, 4, 5); this.scene.add(key)
    const still = reducedMotion()
    const add = (inner: THREE.Object3D, id: ModelId, wide: Piece['wide'], tall: Piece['tall'], wait: number) => {
      const o = new THREE.Group(); o.add(inner); this.scene.add(o)
      const seed = this.pieces.length * 1.7
      o.rotation.set(Math.sin(seed) * 0.7, Math.cos(seed * 1.3) * 0.9, Math.sin(seed * 2) * 0.4)
      this.pieces.push({ o, id, wide, tall, r: 0.2, home: v3(), pos: v3(), vel: v3(), spin: v3(still ? 0 : Math.sin(seed) * 3, still ? 0 : 3, 0), drift: v3(Math.sin(seed * 3) * 0.12, 0.22 + 0.1 * Math.cos(seed), 0), wait: still ? -9 : wait, seed })
    }
    for (const [id, colour, wide, tall, wait] of STARS) {
      const p = new Palette(PRODUCTS.find((x) => x.id === id)!.colours[colour]); this.palettes.push(p)
      const m = MODELS[id](p); m.explode(0)
      const box = new THREE.Box3().setFromObject(m.root), g = new THREE.Group()
      m.root.position.copy(box.getCenter(v3())).negate(); g.scale.setScalar(2 / box.getSize(v3()).length()); g.add(m.root)
      add(g, id, wide, tall, 0.25 + wait * 1.6)
    }
    RAIN.forEach(([kind, hex, wide, tall], i) => {
      const p = new Palette({ a: hex, b: hex, metal: 'gold' }); this.palettes.push(p)
      const b = new Builder(); bangle(p, kind, hex, b); add(b.root, 'bangles', wide, tall, 0.1 + i * 0.11)
    })
    this.listen()
    this.off.push(stage().add(this))
  }

  resize(w: number, h: number) {
    this.aspect = w / h; this.px = 2 / h
    this.camera.position.set(0, 0, DIST)
    const tall = this.aspect < 0.95, first = this.age === 0
    for (const p of this.pieces) {
      const [x, y, s] = tall ? p.tall : p.wide
      p.r = s; p.o.scale.setScalar(s); p.home.set(x * this.aspect, y, tall ? 0 : Math.sin(p.seed) * 0.1)
      if (first) { p.pos.copy(p.home); if (p.wait > -1) p.pos.y = 1.7 + p.seed * 0.05 }
    }
  }

  tick(dt: number, time: number) {
    this.age += dt
    const calm = reducedMotion()
    for (const p of this.pieces) {
      if (this.age < p.wait) { p.o.visible = false; continue }
      p.o.visible = true
      if (p !== this.held) {
        const bob = calm ? 0 : Math.sin(time * 0.8 + p.seed) * 0.018
        const fx = (p.home.x - p.pos.x) * 26, fy = (p.home.y + bob - p.pos.y) * 26
        p.vel.x = (p.vel.x + fx * dt) * Math.exp(-dt * 3.4); p.vel.y = (p.vel.y + fy * dt) * Math.exp(-dt * 3.4)
        if (this.mouse.on && !this.held) {
          const dx = p.pos.x - this.mouse.x, dy = p.pos.y - this.mouse.y, d = Math.hypot(dx, dy), reach = p.r + 0.08
          if (d < reach) { // brushed: spin with the pointer's motion rather than run away
            const speed = Math.hypot(this.mouse.vx, this.mouse.vy)
            p.spin.y += this.mouse.vx * dt * 14; p.spin.x -= this.mouse.vy * dt * 14
            p.vel.x += this.mouse.vx * dt * 1.6; p.vel.y += this.mouse.vy * dt * 1.6
            if (speed > 2 && Math.random() < 0.12) play(p.id === 'bangles' ? 'glass' : 'bell', 0.5)
          }
        }
        p.pos.addScaledVector(p.vel, dt)
      }
      p.spin.x = lerp(p.spin.x, calm ? 0 : p.drift.x, 1 - Math.exp(-dt * 1.3)); p.spin.y = lerp(p.spin.y, calm ? 0 : p.drift.y, 1 - Math.exp(-dt * 1.3))
      p.spin.clampLength(0, 9)
      const q = new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), p.spin.y * dt).multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), p.spin.x * dt))
      p.o.quaternion.premultiply(q); p.o.position.copy(p.pos).setZ(p.home.z)
    }
    this.mouse.vx *= Math.exp(-dt * 8); this.mouse.vy *= Math.exp(-dt * 8)
    return !calm || this.age < 1 || this.held !== null || this.pieces.some((p) => p.vel.length() > 0.01 || p.spin.length() > 0.02)
  }

  private find(x: number, y: number) {
    let best: Piece | null = null, near = 1
    for (const p of this.pieces) { const d = Math.hypot(p.pos.x - x, p.pos.y - y) / p.r; if (d < near) { near = d; best = p } }
    return best
  }
  private listen() {
    const at = (e: PointerEvent) => { const r = this.canvas.getBoundingClientRect(); return { x: ((e.clientX - r.left) - r.width / 2) * this.px, y: (r.height / 2 - (e.clientY - r.top)) * this.px } }
    const on = (t: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel' | 'pointerleave', f: (e: PointerEvent) => void) => { this.canvas.addEventListener(t, f); this.off.push(() => this.canvas.removeEventListener(t, f)) }
    on('pointerdown', (e) => {
      const m = at(e); this.held = this.find(m.x, m.y); this.moved = 0; Object.assign(this.mouse, m, { on: true })
      if (this.held) try { this.canvas.setPointerCapture(e.pointerId) } catch { /* pointer already gone */ }
    })
    on('pointermove', (e) => {
      const m = at(e), dx = this.mouse.on ? m.x - this.mouse.x : 0, dy = this.mouse.on ? m.y - this.mouse.y : 0
      this.mouse.vx = this.mouse.vx * 0.6 + dx * 24; this.mouse.vy = this.mouse.vy * 0.6 + dy * 24
      Object.assign(this.mouse, m, { on: true }); this.moved += Math.hypot(dx, dy)
      const h = this.held
      if (h) { h.pos.x += dx; h.pos.y += dy; h.vel.set(dx * 24, dy * 24, 0); h.spin.set(-dy * 60, dx * 60, 0); if (Math.hypot(dx, dy) > 0.03) play(h.id === 'bangles' ? 'glass' : 'bell', 0.6) }
      this.canvas.style.cursor = h ? 'grabbing' : this.find(m.x, m.y) ? 'grab' : ''
    })
    on('pointerup', () => { const h = this.held; this.held = null; if (h && this.moved < 0.015) this.onOpen(h.id) })
    on('pointercancel', () => { this.held = null; this.mouse.on = false }); on('pointerleave', () => { if (!this.held) this.mouse.on = false })
  }
  dispose() { this.off.forEach((f) => f()); disposeTree(this.scene); this.palettes.forEach((p) => p.dispose()) }
}
