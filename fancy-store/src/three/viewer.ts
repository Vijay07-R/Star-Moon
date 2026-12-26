import * as THREE from 'three'
import { Palette, disposeTree, lerp, v3 } from './kit'
import type { Model, Paint } from './kit'
import { MODELS, POSE } from './models'
import type { ModelId } from './models'
import { reducedMotion, stage } from './stage'
import type { View } from './stage'
import { play } from '../lib/sound'
import type { Sound } from '../lib/sound'

const FOV = 24
const VOICE: Partial<Record<ModelId, Sound>> = { bangles: 'glass', kada: 'metal', jhumka: 'bell', kolusu: 'bell', choker: 'glass', attar: 'glass' }
const X = v3(1, 0, 0), Y = v3(0, 1, 0)

/** Loads one product and lets it be turned freely in every direction. */
export class ProductViewer implements View {
  canvas: HTMLCanvasElement
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60)
  /** Called on a tap that was not a drag, with the part under the finger. */
  onTap: (part: string | null) => void = () => {}
  /** Screen positions of part markers, in CSS pixels. */
  onMarkers: ((at: Record<string, { x: number; y: number; front: boolean }>) => void) | null = null
  autoSpin = false

  private turn = new THREE.Group()
  private model: Model
  private palette: Palette
  private rest: THREE.Quaternion
  private yaw = 0
  private vel = new THREE.Vector2()
  private pointers = new Map<number, { x: number; y: number }>()
  private moved = 0
  private downAt = 0
  private idle = 9
  private apart = 0
  private apartTo = 0
  private zoom = 1
  private zoomTo = 1
  private pinch = 0
  private fit = 1
  private sway = new THREE.Vector4()
  private lastVoice = 0
  private dirty = true
  private off: (() => void)[] = []

  private id: ModelId
  constructor(canvas: HTMLCanvasElement, id: ModelId, paint: Paint, opts: { entrance?: boolean } = {}) {
    this.canvas = canvas; this.id = id
    this.palette = new Palette(paint)
    this.model = MODELS[id](this.palette)
    this.model.explode(0)
    const box = new THREE.Box3().setFromObject(this.model.root), size = box.getSize(v3()).length() / 2, mid = box.getCenter(v3())
    const holder = new THREE.Group(); holder.scale.setScalar(1 / size); this.model.root.position.copy(mid).negate()
    holder.add(this.model.root); this.turn.add(holder); this.scene.add(this.turn)
    const key = new THREE.DirectionalLight('#fff6ea', 1.5); key.position.set(-2, 4, 5); this.scene.add(key)
    this.rest = new THREE.Quaternion().setFromEuler(new THREE.Euler(...POSE[id], 0))
    this.turn.quaternion.copy(this.rest)
    if (opts.entrance && !reducedMotion()) { this.apart = 1; this.yaw = -2.4; this.model.explode(1) }
    this.listen()
    this.off.push(stage().add(this))
  }

  setPaint(p: Paint) { this.palette.set(p); this.wake() }
  setApart(e: number) { this.apartTo = e; this.wake() }
  zoomBy(k: number) { this.zoomTo = THREE.MathUtils.clamp(this.zoomTo * k, 0.7, 2.2); this.wake() }
  nudge(dx: number, dy: number) { this.vel.set(dx, dy); this.idle = 0; this.wake() }
  reset() { this.zoomTo = 1; this.idle = 9; this.vel.set(0, 0); this.wake() }
  private wake() { this.dirty = true; stage().wake() }

  resize(w: number, h: number) {
    this.fit = 1 / Math.sin((FOV / 2) * (Math.PI / 180)) * 0.94 * Math.max(1, h / w)
  }

  tick(dt: number, time: number) {
    const held = this.pointers.size > 0
    let live = this.dirty; this.dirty = false
    if (this.palette.tick(dt)) live = true
    if (Math.abs(this.apart - this.apartTo) > 0.001) {
      this.apart = lerp(this.apart, this.apartTo, 1 - Math.exp(-dt * 5)); this.model.explode(this.apart); live = true
    }
    if (Math.abs(this.zoom - this.zoomTo) > 0.001) { this.zoom = lerp(this.zoom, this.zoomTo, 1 - Math.exp(-dt * 9)); live = true }
    if (!held) {
      this.idle += dt
      if (this.vel.length() > 0.02) { this.rotate(this.vel.x * dt, this.vel.y * dt); this.vel.multiplyScalar(Math.exp(-dt * 2.6)); live = true }
      else if (this.idle > 2.2) {
        if (this.autoSpin && !reducedMotion()) this.yaw += dt * 0.5
        else if (this.yaw) { this.yaw = lerp(this.yaw, 0, 1 - Math.exp(-dt * 3)); if (Math.abs(this.yaw) < 0.001) this.yaw = 0 }
        const goal = new THREE.Quaternion().setFromAxisAngle(Y, 0).multiply(this.rest).multiply(new THREE.Quaternion().setFromAxisAngle(Y, this.yaw))
        if (this.turn.quaternion.angleTo(goal) > 0.002) { this.turn.quaternion.slerp(goal, 1 - Math.exp(-dt * 4)); live = true }
      }
    }
    this.swing(dt, held)
    if (Math.abs(this.sway.x) + Math.abs(this.sway.y) + Math.abs(this.sway.z) + Math.abs(this.sway.w) > 0.004) live = true
    if (live) {
      const d = this.fit * (1 + this.apart * 0.42) / this.zoom
      this.camera.position.set(0, 0, d)
      this.camera.updateMatrixWorld()
      if (this.onMarkers) this.mark()
    }
    void time
    return live
  }

  /** Hanging pieces lag behind the turn like a damped pendulum. */
  private swing(dt: number, held: boolean) {
    if (!this.model.swing) return
    const s = this.sway, k = 70, c = 3.2
    const push = held || this.vel.length() > 0.02 ? this.vel : new THREE.Vector2()
    s.z += (-k * s.x - c * s.z - push.y * 9) * dt; s.w += (-k * s.y - c * s.w - push.x * 9) * dt
    s.x = THREE.MathUtils.clamp(s.x + s.z * dt, -0.6, 0.6); s.y = THREE.MathUtils.clamp(s.y + s.w * dt, -0.6, 0.6)
    this.model.swing(s.x, s.y)
  }

  private rotate(dx: number, dy: number) {
    const q = new THREE.Quaternion().setFromAxisAngle(Y, dx).multiply(new THREE.Quaternion().setFromAxisAngle(X, dy))
    this.turn.quaternion.premultiply(q)
  }

  private mark() {
    this.scene.updateMatrixWorld()
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight, out: Record<string, { x: number; y: number; front: boolean }> = {}
    for (const [k, o] of Object.entries(this.model.anchors)) {
      const p = o.getWorldPosition(v3()), front = p.z > -0.12
      p.project(this.camera); out[k] = { x: ((p.x + 1) / 2) * w, y: ((1 - p.y) / 2) * h, front }
    }
    this.onMarkers!(out)
  }

  private pick(x: number, y: number) {
    const r = this.canvas.getBoundingClientRect(), ray = new THREE.Raycaster()
    ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), this.camera)
    const hit = ray.intersectObject(this.model.root, true)[0]
    return (hit?.object.userData.part as string | undefined) ?? null
  }

  private listen() {
    const c = this.canvas
    const on = <K extends keyof HTMLElementEventMap>(t: K, f: (e: HTMLElementEventMap[K]) => void, o?: AddEventListenerOptions) => { c.addEventListener(t, f, o); this.off.push(() => c.removeEventListener(t, f)) }
    on('pointerdown', (e) => {
      if (e.button) return
      try { c.setPointerCapture(e.pointerId) } catch { /* pointer already gone */ }
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.pinch = 0
      if (this.pointers.size === 1) { this.moved = 0; this.downAt = performance.now(); this.vel.set(0, 0) } else this.moved = 99
      this.idle = 0; this.wake()
    })
    on('pointermove', (e) => {
      const p = this.pointers.get(e.pointerId); if (!p) return
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY
      if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y)
        if (this.pinch) this.zoomBy(d / this.pinch)
        this.pinch = d; return
      }
      this.moved += Math.abs(dx) + Math.abs(dy)
      this.rotate(dx * 0.011, dy * 0.011)
      this.vel.lerp(new THREE.Vector2(dx * 0.6, dy * 0.6), 0.45); this.idle = 0; this.wake()
      const speed = Math.hypot(dx, dy), now = performance.now(), voice = VOICE[this.id]
      if (voice && speed > 9 && now - this.lastVoice > 85) { this.lastVoice = now; play(voice, Math.min(1, speed / 34)) }
    })
    const up = (e: PointerEvent) => {
      if (!this.pointers.delete(e.pointerId)) return
      if (e.type === 'pointerup' && this.moved < 7 && performance.now() - this.downAt < 500) { this.vel.set(0, 0); this.onTap(this.pick(e.clientX, e.clientY)) }
      if (performance.now() - this.downAt < 40) this.vel.set(0, 0)
      this.vel.clampLength(0, 9); this.wake()
    }
    on('pointerup', up); on('pointercancel', up)
    on('dblclick', () => this.reset())
    on('keydown', (e) => {
      const k = ({ ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] } as Record<string, [number, number]>)[e.key]
      if (k) { e.preventDefault(); this.nudge(...k) }
      else if (e.key === '+' || e.key === '=') this.zoomBy(1.15)
      else if (e.key === '-') this.zoomBy(1 / 1.15)
      else if (e.key === 'Enter') this.onTap(null)
    })
  }

  dispose() { this.off.forEach((f) => f()); disposeTree(this.scene); this.palette.dispose() }
}
