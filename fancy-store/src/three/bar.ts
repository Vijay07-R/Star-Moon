import * as THREE from 'three'
import { Builder, Palette, ball, disposeTree, lerp, torus } from './kit'
import { bangle } from './models'
import type { BangleKind } from './models'
import { reducedMotion, stage } from './stage'
import type { View } from './stage'
import { play } from '../lib/sound'

export interface Slot { key: number; kind: BangleKind; hex: string }
export const CAPACITY = 24
const STEP = 0.128, FOV = 24

/** A velvet bangle roll. New bangles slide on from the right and knock into the stack. */
export class BarView implements View {
  canvas: HTMLCanvasElement
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60)
  onTake: (key: number) => void = () => {}
  private turn = new THREE.Group()
  private stand = new Palette({ a: '#c4105e', b: '#f4e648', metal: 'gold' })
  private on = new Map<number, { g: THREE.Group; p: Palette; x: number; to: number; v: number; hit: boolean; leaving: boolean; wob: number }>()
  private rot = { x: 0.16, y: -0.52, tx: 0.16, ty: -0.52 }
  private drag: { x: number; y: number; moved: number } | null = null
  private dirty = true
  private off: (() => void)[] = []

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const s = this.stand, b = new Builder(), gold = s.metal(0.18), w = 1.86
    const roll = b.add('roll', new THREE.CylinderGeometry(0.72, 0.72, w * 2, 72), s.velvet('a')); roll.rotation.z = Math.PI / 2
    for (const d of [-1, 1]) {
      const cap = b.add('roll', torus(0.72, 0.045, 80, 12), gold); cap.rotation.y = Math.PI / 2; cap.position.x = d * w
      const face = b.add('roll', new THREE.CylinderGeometry(0.7, 0.7, 0.03, 60), s.lacquer('#8d0641')); face.rotation.z = Math.PI / 2; face.position.x = d * w
      b.add('roll', ball(0.13, 24), gold).position.x = d * (w + 0.09)
      const leg = b.add('roll', new THREE.CylinderGeometry(0.05, 0.07, 1.25, 24), gold); leg.position.set(d * (w + 0.09), -0.68, 0)
      const foot = b.add('roll', new THREE.CylinderGeometry(0.3, 0.36, 0.08, 48), gold); foot.position.set(d * (w + 0.09), -1.32, 0)
    }
    this.turn.add(b.root); this.scene.add(this.turn)
    const key = new THREE.DirectionalLight('#fff6ea', 1.6); key.position.set(-2, 4, 5); this.scene.add(key)
    this.listen(); this.off.push(stage().add(this))
  }

  sync(items: Slot[]) {
    const want = new Set(items.map((i) => i.key))
    for (const [k, o] of this.on) if (!want.has(k)) { o.leaving = true; o.to = 3.4 }
    let fresh = 0
    items.forEach((it, i) => {
      const to = (i - (CAPACITY - 1) / 2) * STEP, old = this.on.get(it.key)
      if (old) { old.to = to; old.leaving = false; return }
      const p = new Palette({ a: it.hex, b: it.hex, metal: 'gold' }), b = new Builder()
      bangle(p, it.kind, it.hex, b); const g = new THREE.Group(); b.root.rotation.y = Math.PI / 2; b.root.rotation.x = it.key * 0.9; g.add(b.root); g.userData.key = it.key
      const start = reducedMotion() ? to : 2.5 + fresh++ * 0.32
      this.on.set(it.key, { g, p, x: start, to, v: -3, hit: false, leaving: false, wob: 0 }); this.turn.add(g)
    })
    this.dirty = true; stage().wake()
  }
  resize(w: number, h: number) {
    const half = Math.tan((FOV / 2) * (Math.PI / 180)), need = Math.max(1.62, (2.2 * h) / w)
    this.camera.position.set(0, 0.0, need / half + 0.9); this.camera.lookAt(0, -0.12, 0)
  }
  tick(dt: number) {
    let live = this.dirty; this.dirty = false
    const r = this.rot, k = 1 - Math.exp(-dt * 9)
    if (Math.abs(r.x - r.tx) + Math.abs(r.y - r.ty) > 0.001) { r.x = lerp(r.x, r.tx, k); r.y = lerp(r.y, r.ty, k); live = true }
    this.turn.rotation.set(r.x, r.y, 0, 'XYZ')
    for (const [key, o] of this.on) {
      const gap = o.to - o.x
      if (Math.abs(gap) > 0.002 || Math.abs(o.v) > 0.02) {
        if (o.leaving) { o.v += 11 * dt; o.x += o.v * dt; if (o.x > 2.7) { this.turn.remove(o.g); disposeTree(o.g); o.p.dispose(); this.on.delete(key) } }
        else {
          o.v = (o.v + gap * 60 * dt) * Math.exp(-dt * 7); o.x += o.v * dt
          if (!o.hit && o.x <= o.to + 0.01) { o.hit = true; o.x = o.to; o.v *= -0.25; o.wob = 0.16; play(o.p ? 'glass' : 'metal', 1); for (const n of this.on.values()) if (Math.abs(n.x - o.x) < 0.5) n.wob = Math.max(n.wob, 0.07) }
        }
        live = true
      } else { o.x = o.to; o.v = 0 }
      if (o.wob > 0.002) { o.wob *= Math.exp(-dt * 4.5); live = true }
      const beyond = Math.max(0, Math.abs(o.x) - 1.9)
      o.g.position.set(o.x, -0.225 - (o.leaving ? beyond * beyond * 1.5 : 0) + beyond * 0.05, 0)
      o.g.rotation.set(Math.sin(performance.now() / 45 + key) * o.wob, 0, Math.sin(performance.now() / 38 + key) * o.wob * 0.5)
    }
    return live
  }
  private listen() {
    const c = this.canvas
    const on = <K extends keyof HTMLElementEventMap>(t: K, f: (e: HTMLElementEventMap[K]) => void) => { c.addEventListener(t, f); this.off.push(() => c.removeEventListener(t, f)) }
    const turn = (dx: number, dy: number) => { this.rot.ty = THREE.MathUtils.clamp(this.rot.ty + dx, -1.35, 1.35); this.rot.tx = THREE.MathUtils.clamp(this.rot.tx + dy, -0.35, 0.95); stage().wake() }
    on('pointerdown', (e) => { this.drag = { x: e.clientX, y: e.clientY, moved: 0 }; try { c.setPointerCapture(e.pointerId) } catch { /* pointer already gone */ } })
    on('pointermove', (e) => {
      const d = this.drag; if (!d) return
      const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; d.moved += Math.abs(dx) + Math.abs(dy); turn(dx * 0.008, dy * 0.006)
      if (Math.abs(dx) > 10 && this.on.size) { play('glass', 0.4); for (const o of this.on.values()) o.wob = Math.max(o.wob, 0.05) }
    })
    on('pointerup', (e) => {
      if (this.drag && this.drag.moved < 7) {
        const r = c.getBoundingClientRect(), ray = new THREE.Raycaster()
        ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), this.camera)
        for (const h of ray.intersectObject(this.turn, true)) {
          let o: THREE.Object3D | null = h.object; while (o && o.userData.key === undefined) o = o.parent
          if (o) this.onTake(o.userData.key as number)
          break
        }
      }
      this.drag = null
    })
    on('pointercancel', () => { this.drag = null })
    on('keydown', (e) => { const k = ({ ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] } as Record<string, [number, number]>)[e.key]; if (k) { e.preventDefault(); turn(...k) } })
  }
  dispose() { this.off.forEach((f) => f()); disposeTree(this.scene); this.stand.dispose(); this.on.forEach((o) => o.p.dispose()) }
}
