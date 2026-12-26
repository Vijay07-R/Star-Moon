import * as THREE from 'three'

/** One thing drawn on one 2D canvas. Every view shares a single WebGL context. */
export interface View {
  canvas: HTMLCanvasElement
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  resize(width: number, height: number): void
  /** Advance by dt seconds; return true when a new frame must be drawn. */
  tick(dt: number, time: number): boolean
}

interface Entry { view: View; ctx: CanvasRenderingContext2D; visible: boolean; fresh: boolean; w: number; h: number }

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

class Stage {
  private renderer: THREE.WebGLRenderer | null = null
  private env: THREE.Texture | null = null
  private entries = new Map<View, Entry>()
  private raf = 0
  private last = 0
  private scale = Math.min(devicePixelRatio || 1, 2)
  private slow = 0
  readonly ok: boolean

  constructor() {
    try {
      const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
      r.setPixelRatio(1)
      r.setClearColor(0, 0)
      r.setScissorTest(true)
      r.toneMapping = THREE.NeutralToneMapping
      r.toneMappingExposure = 1.05
      this.renderer = r
      this.env = studio(r)
    } catch {
      this.renderer = null
    }
    this.ok = this.renderer !== null
    document.addEventListener('visibilitychange', () => { this.last = 0; this.wake() })
  }

  private io = new IntersectionObserver((list) => {
    for (const e of list) for (const x of this.entries.values())
      if (x.view.canvas === e.target) { x.visible = e.isIntersecting; x.fresh = true }
    this.wake()
  }, { rootMargin: '80px' })

  private ro = new ResizeObserver((list) => {
    for (const e of list) for (const x of this.entries.values()) if (x.view.canvas === e.target) this.measure(x)
    this.wake()
  })

  private measure(x: Entry) {
    const w = x.view.canvas.clientWidth, h = x.view.canvas.clientHeight
    if (!w || !h) return
    x.w = Math.round(w * this.scale); x.h = Math.round(h * this.scale)
    x.view.canvas.width = x.w; x.view.canvas.height = x.h
    x.view.camera.aspect = w / h
    x.view.resize(w, h)
    x.view.camera.updateProjectionMatrix()
    x.fresh = true
  }

  add(view: View): () => void {
    const ctx = view.canvas.getContext('2d')
    if (!this.renderer || !ctx) return () => {}
    view.scene.environment = this.env
    const x: Entry = { view, ctx, visible: false, fresh: true, w: 0, h: 0 }
    this.entries.set(view, x)
    this.measure(x)
    this.io.observe(view.canvas); this.ro.observe(view.canvas)
    return () => { this.io.unobserve(view.canvas); this.ro.unobserve(view.canvas); this.entries.delete(view) }
  }

  wake() {
    if (!this.raf && !document.hidden && this.entries.size) this.raf = requestAnimationFrame(this.frame)
  }

  private frame = (now: number) => {
    this.raf = 0
    const raw = this.last ? (now - this.last) / 1000 : 0.016
    this.last = now
    const dt = Math.min(raw, 0.05)
    let drew = 0
    for (const x of this.entries.values()) {
      if (!x.visible || !x.w) continue
      if (x.view.tick(dt, now / 1000) || x.fresh) { x.fresh = false; this.draw(x); drew++ }
    }
    // Drop resolution once if the device cannot keep up.
    if (drew && raw > 0.034) this.slow++; else this.slow = Math.max(0, this.slow - 1)
    if (this.slow > 40 && this.scale > 1) {
      this.scale = Math.max(1, this.scale - 0.5); this.slow = 0
      for (const x of this.entries.values()) this.measure(x)
    }
    if ([...this.entries.values()].some((x) => x.visible)) this.wake(); else this.last = 0
  }

  private draw(x: Entry) {
    const r = this.renderer!, gl = r.domElement
    if (gl.width < x.w || gl.height < x.h) r.setSize(Math.max(gl.width, x.w), Math.max(gl.height, x.h), false)
    r.setViewport(0, 0, x.w, x.h); r.setScissor(0, 0, x.w, x.h)
    r.clear(); r.render(x.view.scene, x.view.camera)
    x.ctx.clearRect(0, 0, x.w, x.h)
    x.ctx.drawImage(gl, 0, gl.height - x.h, x.w, x.h, 0, 0, x.w, x.h)
  }
}

/** Jeweller's light tent: big soft panels with dark gaps, so metal and glass get crisp edges. */
function studio(r: THREE.WebGLRenderer) {
  const s = new THREE.Scene()
  const box = (c: string, power: number, size: [number, number, number], pos: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(power) }))
    m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m)
  }
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20), new THREE.MeshBasicMaterial({ color: new THREE.Color('#b59a98').multiplyScalar(0.95), side: THREE.BackSide })))
  box('#ffffff', 9, [9, 5, 0.1], [0, 10, 3])
  box('#fff4e2', 7, [2.2, 9, 0.1], [-9, 1, 5])
  box('#ffffff', 5, [3, 7, 0.1], [9, 2, 4])
  box('#ffd2e6', 3, [8, 1.4, 0.1], [0, -8, 6])
  box('#ffffff', 4, [1, 8, 0.1], [4, 2, -10])
  box('#d9fbff', 2.5, [5, 3, 0.1], [-6, 3, -9])
  box('#1a0a12', 1, [3, 9, 0.1], [-3.6, 0, 10])
  box('#1a0a12', 1, [2, 9, 0.1], [5, 0, 9.5])
  const p = new THREE.PMREMGenerator(r)
  const t = p.fromScene(s, 0.015).texture
  p.dispose()
  return t
}

let instance: Stage | null = null
export const stage = () => (instance ??= new Stage())
