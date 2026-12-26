import * as THREE from 'three'

export type Metal = 'gold' | 'silver' | 'rose'
export interface Paint { a: string; b: string; metal: Metal }
export type Slot = 'a' | 'b' | 'metal'
export interface Model {
  root: THREE.Group
  /** Where each part's touch marker sits. */
  anchors: Record<string, THREE.Object3D>
  /** 0 is assembled, 1 is fully pulled apart. */
  explode(e: number): void
  /** Loose pieces react to how fast the object is being turned. */
  swing?(x: number, z: number): void
}

const METALS: Record<Metal, string> = { gold: '#ffc64f', silver: '#e4e8ec', rose: '#f7b09a' }

/** Owns one object's materials, so its colours can fade from one paint to the next. */
export class Palette {
  private list: { mat: THREE.MeshPhysicalMaterial; slot: Slot; glow: number; tint: number }[] = []
  private all: THREE.Material[] = []
  private target: Record<Slot, THREE.Color>
  private now: Record<Slot, THREE.Color>
  constructor(paint: Paint) {
    this.target = resolve(paint); this.now = resolve(paint)
  }
  private make(slot: Slot | string, p: THREE.MeshPhysicalMaterialParameters, glow = 0, tint = 0) {
    const mat = new THREE.MeshPhysicalMaterial(p)
    this.all.push(mat)
    if (slot === 'a' || slot === 'b' || slot === 'metal') { this.list.push({ mat, slot, glow, tint }); this.apply() }
    else { mat.color.set(slot); mat.emissive.set(slot).multiplyScalar(glow) }
    return mat
  }
  metal(rough = 0.2, slot: Slot | string = 'metal') { return this.make(slot, { metalness: 1, roughness: rough }) }
  glass(slot: Slot | string, opacity = 0.8) {
    return this.make(slot, { roughness: 0.04, transparent: opacity < 1, opacity, clearcoat: 1, clearcoatRoughness: 0.02, specularIntensity: 1 }, 0.22)
  }
  gem(slot: Slot | string) { return this.make(slot, { roughness: 0.02, metalness: 0.1, clearcoat: 1, flatShading: true }, 0.3) }
  lacquer(slot: Slot | string) { return this.make(slot, { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, side: THREE.DoubleSide }) }
  pearl(color = '#fff4ea') { return this.make(color, { roughness: 0.24, clearcoat: 0.7, clearcoatRoughness: 0.2, iridescence: 0.7, iridescenceIOR: 1.6 }, 0.12) }
  silk(slot: Slot | string) {
    return this.make(slot, { roughness: 0.36, sheen: 0.45, sheenRoughness: 0.4, sheenColor: new THREE.Color('#ffffff'), envMapIntensity: 0.8, side: THREE.DoubleSide }, 0.1, 0.15)
  }
  velvet(slot: Slot | string) { return this.make(slot, { roughness: 0.95, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffffff') }, 0, 0.3) }
  set(paint: Paint) { this.target = resolve(paint) }
  tick(dt: number) {
    let moving = false
    for (const k of ['a', 'b', 'metal'] as const) {
      const n = this.now[k], t = this.target[k]
      if (Math.abs(n.r - t.r) + Math.abs(n.g - t.g) + Math.abs(n.b - t.b) > 0.004) { n.lerp(t, 1 - Math.exp(-dt * 7)); moving = true }
      else n.copy(t)
    }
    if (moving) this.apply()
    return moving
  }
  private apply() {
    for (const { mat, slot, glow, tint } of this.list) {
      mat.color.copy(this.now[slot])
      if (glow) mat.emissive.copy(this.now[slot]).multiplyScalar(glow)
      if (tint) mat.sheenColor.copy(this.now[slot]).lerp(new THREE.Color('#fff'), tint)
    }
  }
  dispose() { this.all.forEach((m) => m.dispose()) }
}
const resolve = (p: Paint) => ({ a: new THREE.Color(p.a), b: new THREE.Color(p.b), metal: new THREE.Color(METALS[p.metal]) })

export const TAU = Math.PI * 2
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

/** Surface from a function of u and v in 0..1. Closed directions share vertices, so shading has no seam. */
export function surface(nu: number, nv: number, fn: (u: number, v: number, out: THREE.Vector3) => void, closeU = true, closeV = true) {
  const cu = closeU ? nu : nu + 1, cv = closeV ? nv : nv + 1
  const pos = new Float32Array(cu * cv * 3), idx: number[] = [], p = v3()
  for (let i = 0; i < cu; i++) for (let j = 0; j < cv; j++) { fn(i / nu, j / nv, p); p.toArray(pos, (i * cv + j) * 3) }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i * cv + j, b = ((i + 1) % cu) * cv + j, c = ((i + 1) % cu) * cv + ((j + 1) % cv), d = i * cv + ((j + 1) % cv)
    idx.push(a, b, d, b, c, d)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
  return g
}
/** Closed ring in the XY plane whose cross-section can change along the way. */
export const sweep = (R: number, nu: number, nv: number, cut: (a: number, t: number) => [number, number]) =>
  surface(nu, nv, (u, v, o) => { const a = u * TAU, [r, z] = cut(a, v * TAU); o.set(Math.cos(a) * (R + r), Math.sin(a) * (R + r), z) })
export const torus = (R: number, r: number, seg = 90, tube = 12) => new THREE.TorusGeometry(R, r, tube, seg)
export const lathe = (pts: [number, number][], seg = 64) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg)
export const tube = (pts: THREE.Vector3[], r: number, closed = false, seg = 64) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), seg, r, 10, closed)
export const ball = (r: number, d = 20) => new THREE.SphereGeometry(r, d, Math.ceil(d * 0.7))

/** Brilliant-cut stone, table facing +Z. */
export function stone(r: number, sides = 8) {
  const rings: [number, number][] = [[0.56, 0.34], [1, 0], [0, -0.55]]
  const pts: THREE.Vector3[] = [], at = (k: number, i: number) => {
    const a = ((i + (k === 0 ? 0.5 : 0)) / sides) * TAU, [q, z] = rings[k]
    return v3(Math.cos(a) * q * r, Math.sin(a) * q * r, z * r)
  }
  for (let i = 0; i < sides; i++) {
    pts.push(v3(0, 0, 0.34 * r), at(0, i), at(0, i + 1))
    pts.push(at(0, i), at(1, i), at(1, i + 1)); pts.push(at(0, i), at(1, i + 1), at(0, i + 1))
    pts.push(at(1, i + 1), at(1, i), at(2, i))
  }
  const g = new THREE.BufferGeometry().setFromPoints(pts); g.computeVertexNormals()
  return g
}

/** Many copies of one shape; call `place` again to move them all. */
export class Many extends THREE.InstancedMesh {
  private dummy = new THREE.Object3D()
  private fn: (i: number, o: THREE.Object3D, e: number) => void
  constructor(geo: THREE.BufferGeometry, mat: THREE.Material, n: number, fn: (i: number, o: THREE.Object3D, e: number) => void) {
    super(geo, mat, n); this.fn = fn; this.place(0)
  }
  place(e: number) {
    for (let i = 0; i < this.count; i++) {
      const o = this.dummy; o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1)
      this.fn(i, o, e); o.updateMatrix(); this.setMatrixAt(i, o.matrix)
    }
    this.instanceMatrix.needsUpdate = true; this.computeBoundingSphere()
  }
}

/** Collects a model's pieces and remembers which part each belongs to. */
export class Builder {
  root = new THREE.Group()
  anchors: Record<string, THREE.Object3D> = {}
  many: Many[] = []
  add(part: string, geo: THREE.BufferGeometry, mat: THREE.Material, to: THREE.Object3D = this.root) {
    const m = new THREE.Mesh(geo, mat); m.userData.part = part; to.add(m); return m
  }
  copies(part: string, geo: THREE.BufferGeometry, mat: THREE.Material, n: number, fn: (i: number, o: THREE.Object3D, e: number) => void, to: THREE.Object3D = this.root) {
    const m = new Many(geo, mat, n, fn); m.userData.part = part; to.add(m); this.many.push(m); return m
  }
  group(to: THREE.Object3D = this.root) { const g = new THREE.Group(); to.add(g); return g }
  anchor(part: string, x: number, y: number, z: number, to: THREE.Object3D = this.root) {
    const o = new THREE.Object3D(); o.position.set(x, y, z); to.add(o); this.anchors[part] = o; return o
  }
  done(explode: (e: number) => void, swing?: Model['swing']): Model {
    return { root: this.root, anchors: this.anchors, swing, explode: (e) => { this.many.forEach((m) => m.place(e)); explode(e) } }
  }
}
export function disposeTree(o: THREE.Object3D) {
  o.traverse((m) => { if (m instanceof THREE.Mesh) { m.geometry.dispose(); if (m instanceof THREE.InstancedMesh) m.dispose() } })
}
