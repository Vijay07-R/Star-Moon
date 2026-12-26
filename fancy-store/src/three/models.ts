import * as THREE from 'three'
import { Builder, TAU, ball, lathe, lerp, stone, surface, sweep, torus, tube, v3 } from './kit'
import type { Model, Palette } from './kit'

type Make = (p: Palette) => Model
const smooth = (x: number) => x * x * (3 - 2 * x)

/** Shared by the glass set, the hero and the Bangle Bar. Lies in the XY plane, radius 1. */
export type BangleKind = 'glass' | 'twist' | 'metal' | 'stone'
export function bangle(p: Palette, kind: BangleKind, slot: string, b = new Builder(), part = 'x', to: THREE.Object3D = b.root) {
  const g = b.group(to)
  if (kind === 'glass') {
    b.add(part, torus(1, 0.045, 120, 14), p.glass(slot, 0.86), g)
    b.copies(part, ball(0.011, 8), p.metal(0.15, '#ffd76a'), 60, (i, o) => { const a = (i / 60) * TAU; o.position.set(Math.cos(a) * 1.043, Math.sin(a) * 1.043, i % 2 ? 0.012 : -0.012) }, g)
  } else if (kind === 'twist') {
    b.add(part, sweep(1, 300, 14, (a, t) => { const r = 0.046 * (1 + 0.24 * Math.cos(3 * t + a * 26)); return [Math.cos(t) * r, Math.sin(t) * r] }), p.glass(slot, 0.9), g)
  } else if (kind === 'metal') {
    b.add(part, sweep(1, 220, 14, (a, t) => { const r = 0.042 + 0.012 * Math.max(0, Math.cos(a * 36)); return [Math.cos(t) * r, Math.sin(t) * 0.05] }), p.metal(0.16, slot), g)
  } else {
    b.add(part, sweep(1, 140, 12, (_, t) => [Math.cos(t) * 0.03, Math.sin(t) * 0.062]), p.metal(0.2), g)
    b.copies(part, stone(0.048, 8), p.gem(slot), 44, (i, o) => { const a = (i / 44) * TAU; o.position.set(Math.cos(a) * 1.036, Math.sin(a) * 1.036, 0); o.rotation.set(0, Math.PI / 2, 0); o.rotation.order = 'ZYX'; o.rotation.z = a }, g)
  }
  return g
}

const bangles: Make = (p) => {
  const b = new Builder()
  const order = ['gilt', 'glass', 'twist', 'glass', 'twist', 'glass', 'gilt', 'glass', 'twist', 'glass', 'twist', 'gilt']
  const count: Record<string, number> = {}
  const items = order.map((part, i) => {
    const g = part === 'glass' ? bangle(p, 'glass', 'a', b, part) : part === 'twist' ? bangle(p, 'twist', 'b', b, part) : bangle(p, 'metal', 'metal', b, part)
    const n = (count[part] = (count[part] ?? 0) + 1)
    const far = { glass: -1.15, twist: 0.05, gilt: 1.05 }[part]! + n * 0.13
    g.rotation.z = i * 0.7
    return { g, near: (i - 5.5) * 0.112, far }
  })
  b.anchor('glass', 0, 1, 0, items[3].g); b.anchor('twist', 0, 1, 0, items[4].g); b.anchor('gilt', 0, 1, 0, items[6].g)
  items.forEach(({ g }) => (g.rotation.z = 0))
  return b.done((e) => items.forEach((x) => (x.g.position.z = lerp(x.near, x.far, e))))
}

const kada: Make = (p) => {
  const b = new Builder(), n = 16, gold = p.metal(0.2)
  b.add('band', sweep(0.94, 180, 28, (a, t) => {
    const c = Math.cos(t), s = Math.sin(t), q = 0.55
    return [Math.sign(c) * Math.abs(c) ** q * 0.055 + 0.008 * Math.cos(a * n), Math.sign(s) * Math.abs(s) ** q * 0.25]
  }), gold)
  b.copies('beads', ball(0.03, 12), p.metal(0.12), 160, (i, o, e) => {
    const a = ((i >> 1) / 80) * TAU, s = i % 2 ? 1 : -1
    o.position.set(Math.cos(a) * 1, Math.sin(a) * 1, s * (0.225 + 0.5 * e))
  })
  const around = (off: number, step: number, lift: number) => (i: number, o: THREE.Object3D, e: number) => {
    const a = ((i * step + off) / n) * TAU, R = 1.0 + lift + 0.42 * e
    o.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); o.rotation.order = 'ZYX'; o.rotation.set(0, Math.PI / 2, a)
  }
  b.copies('stones', stone(0.105, 8), p.gem('a'), n / 2, around(0, 2, 0.03))
  b.copies('stones', stone(0.085, 6), p.gem('b'), n / 2, around(1, 2, 0.03))
  b.copies('stones', torus(0.112, 0.018, 24, 8), p.metal(0.12), n, around(0, 1, 0.012))
  const pin = b.group()
  b.add('screw', new THREE.CylinderGeometry(0.035, 0.035, 0.62, 16).rotateX(Math.PI / 2), gold, pin)
  b.copies('screw', ball(0.06, 16), p.metal(0.12), 2, (i, o) => o.position.set(0, 0, i ? 0.33 : -0.33), pin)
  b.anchor('band', -0.72, 0.72, 0.2); b.anchor('screw', 0, 0, 0.36, pin)
  const s = b.anchor('stones', 0, 1.04, 0), d = b.anchor('beads', 0.72, 0.72, 0.24)
  return b.done((e) => { pin.position.set(0, -0.94 - 0.5 * e, 0); s.position.y = 1.04 + 0.42 * e; d.position.z = 0.24 + 0.5 * e })
}

const jhumka: Make = (p) => {
  const b = new Builder(), gold = p.metal(0.19), shine = p.metal(0.12), pearl = p.pearl(), ga = p.gem('a'), gb = p.gem('b')
  const wire = tube([v3(0, 0.06, -0.05), v3(0, 0.25, -0.03), v3(0, 0.36, -0.13), v3(0, 0.27, -0.25), v3(0, 0.0, -0.24)], 0.015)
  const bell = (y: number) => 0.045 + 0.4 * Math.pow(Math.sin(Math.min(1, y) * 1.32), 0.8)
  const dome = surface(120, 26, (u, v, o) => {
    const a = u * TAU, r = bell(v) * (1 + 0.035 * Math.cos(a * 18) * v)
    o.set(Math.cos(a) * r, -v * 0.44, Math.sin(a) * r)
  }, true, false)
  const sides = [-1, 1].map((s) => {
    const g = b.group(); g.position.x = s * 0.56
    const hook = b.group(g), stud = b.group(g), hang = b.group(g), cap = b.group(hang), pearls = b.group(hang)
    b.add('hook', wire, shine, hook)
    b.copies('stud', ball(0.08, 16), ga, 8, (i, o) => { const a = (i / 8) * TAU; o.position.set(Math.cos(a) * 0.155, Math.sin(a) * 0.155, 0); o.scale.set(1.15, 0.8, 0.55); o.rotation.z = a }, stud)
    b.copies('stud', ball(0.022, 10), shine, 16, (i, o) => { const a = ((i + 0.5) / 16) * TAU; o.position.set(Math.cos(a) * 0.245, Math.sin(a) * 0.245, 0) }, stud)
    b.add('stud', new THREE.CylinderGeometry(0.235, 0.2, 0.05, 40).rotateX(Math.PI / 2), gold, stud).position.z = -0.035
    b.add('stud', stone(0.1, 10), gb, stud).position.z = 0.05
    b.add('dome', torus(0.04, 0.012, 20, 8), shine, cap).position.y = 0.05
    b.add('dome', dome, p.metal(0.2), cap).material.side = THREE.DoubleSide
    b.add('dome', torus(0.43, 0.022, 80, 10).rotateX(Math.PI / 2), shine, cap).position.y = -0.43
    b.add('dome', torus(0.3, 0.014, 60, 8).rotateX(Math.PI / 2), shine, cap).position.y = -0.165
    b.copies('stones', stone(0.04, 6), ga, 20, (i, o, e) => {
      const a = (i / 20) * TAU, R = 0.405 + 0.16 * e; o.position.set(Math.cos(a) * R, -0.3, Math.sin(a) * R); o.rotation.order = 'YXZ'; o.rotation.y = Math.PI / 2 - a
    }, cap)
    b.copies('stones', stone(0.03, 6), gb, 14, (i, o, e) => {
      const a = (i / 14) * TAU, R = 0.262 + 0.16 * e; o.position.set(Math.cos(a) * R, -0.11, Math.sin(a) * R); o.rotation.order = 'YXZ'; o.rotation.set(-0.7, Math.PI / 2 - a, 0)
    }, cap)
    b.copies('pearls', ball(0.045, 16), pearl, 22, (i, o) => { const a = (i / 22) * TAU; o.position.set(Math.cos(a) * 0.42, -0.525, Math.sin(a) * 0.42) }, pearls)
    b.copies('pearls', ball(0.014, 8), shine, 22, (i, o) => { const a = (i / 22) * TAU; o.position.set(Math.cos(a) * 0.42, -0.47, Math.sin(a) * 0.42) }, pearls)
    b.add('pearls', ball(0.07, 18), pearl, pearls).position.y = -0.58
    b.add('pearls', new THREE.CylinderGeometry(0.008, 0.008, 0.3, 8), shine, pearls).position.y = -0.4
    hang.position.y = -0.3
    if (s > 0) { b.anchor('hook', 0, 0.34, -0.13, hook); b.anchor('stud', 0, 0.1, 0.12, stud); b.anchor('stones', 0.4, -0.3, 0.1, cap) }
    else { b.anchor('dome', -0.25, -0.2, 0.2, cap); b.anchor('pearls', 0, -0.55, 0.42, pearls) }
    return { hook, stud, hang, pearls }
  })
  return b.done((e) => sides.forEach((x) => { x.hook.position.set(0, 0.42 * e, -0.05 * e); x.hang.position.y = -0.3 - 0.22 * e; x.pearls.position.y = -0.38 * e }),
    (x, z) => sides.forEach((s) => { s.hang.rotation.set(x, 0, z); s.pearls.rotation.set(x * 0.35, 0, z * 0.35) }))
}

const choker: Make = (p) => {
  const b = new Builder(), pearl = p.pearl(), gold = p.metal(0.16)
  const at = (a: number, row: number, o: THREE.Vector3) => { // a = 0 is the front
    const front = (1 + Math.cos(a)) / 2, R = 0.92 + row * 0.02
    return o.set(Math.sin(a) * R, -0.42 * front * front - row * 0.115 * (0.35 + 0.65 * front), Math.cos(a) * R * 0.86)
  }
  const span = 2.35
  for (let row = 0; row < 3; row++) b.copies('pearls', ball(0.05, 16), pearl, 58, (i, o, e) => { at(lerp(-span, span, i / 57), row, o.position); o.position.y += (1 - row) * 0.26 * e })
  b.copies('spacers', new THREE.CapsuleGeometry(0.028, 0.27, 6, 12), gold, 8, (i, o, e) => {
    const a = lerp(-span, span, i / 7); at(a, 1, o.position); o.position.x *= 1.02 + 0.3 * e; o.position.z *= 1.02 + 0.3 * e; o.rotation.y = a; o.scale.y = 0.6 + 0.4 * (1 + Math.cos(a)) / 2
  })
  const pend = b.group()
  b.add('pendant', new THREE.CylinderGeometry(0.2, 0.2, 0.05, 48).rotateX(Math.PI / 2), gold, pend)
  b.add('pendant', stone(0.135, 10), p.gem('a'), pend).position.z = 0.045
  b.copies('pendant', stone(0.042, 6), p.gem('b'), 14, (i, o) => { const a = (i / 14) * TAU; o.position.set(Math.cos(a) * 0.185, Math.sin(a) * 0.185, 0.035) }, pend)
  b.copies('pendant', ball(0.024, 10), p.metal(0.1), 22, (i, o) => { const a = (i / 22) * TAU; o.position.set(Math.cos(a) * 0.232, Math.sin(a) * 0.232, 0) }, pend)
  b.copies('pendant', ball(0.05, 16), pearl, 3, (i, o) => { o.position.set((i - 1) * 0.12, i === 1 ? -0.32 : -0.29, 0); o.scale.set(1, 1.3, 1) }, pend)
  const cord = b.group(), silk = p.silk('b'), q = v3(), pts: THREE.Vector3[] = []
  for (let i = 0; i <= 14; i++) pts.push(at(lerp(span, TAU - span, i / 14), 1, q).clone())
  b.add('cord', tube(pts, 0.035), silk, cord)
  b.add('cord', tube([v3(0, -0.03, -0.79), v3(0.03, -0.2, -0.86), v3(0.0, -0.45, -0.84)], 0.02), silk, cord)
  b.add('cord', new THREE.ConeGeometry(0.075, 0.24, 24, 1, true), silk, cord).position.set(0, -0.56, -0.84)
  b.add('cord', ball(0.05, 14), gold, cord).position.set(0, -0.44, -0.84)
  b.anchor('pendant', 0, 0, 0.1, pend); b.anchor('cord', 0, -0.44, -0.8, cord)
  const pa = b.anchor('pearls', -0.72, -0.1, 0.48), sa = b.anchor('spacers', 0.62, -0.25, 0.6)
  return b.done((e) => { pend.position.set(0, -0.8 - 0.28 * e, 0.87 + 0.3 * e); cord.position.z = -0.45 * e; pa.position.y = -0.1 + 0.26 * e; sa.position.set(0.62 * (1 + 0.3 * e), -0.25, 0.6 * (1 + 0.3 * e)) },
    (x, z) => pend.rotation.set(x * 0.8, 0, z * 0.8))
}

const clip: Make = (p) => {
  const b = new Builder(), gold = p.metal(0.18)
  const arc = (s: number, o: THREE.Vector3) => { // side profile, s = -0.3 at the finger tab and 1 at the tooth tip
    if (s < 0) return o.set(0, 0.3 - s * 1.15, 0.1 + s * s * 3.2)
    const a = lerp(0.25, 2.95, s)
    return o.set(0, 0.3 + (Math.cos(a) - Math.cos(0.25)) * 0.42, 0.02 + Math.sin(a) * 0.44)
  }
  const plate = surface(48, 40, (u, v, o) => {
    const x = (u * 2 - 1) * 0.82, edge = Math.sqrt(Math.max(0, 1 - Math.abs(u * 2 - 1) ** 6))
    const outer = v < 0.5, k = outer ? v * 2 : 2 - v * 2, top = Math.abs(x) < 0.4 ? -0.3 * smooth(1 - Math.abs(x) / 0.4) : 0
    const s = lerp(top, 0.5, k), n = v3(), m = v3(); arc(s, n); arc(s + 0.01, m)
    const dy = m.y - n.y, dz = m.z - n.z, l = Math.hypot(dy, dz) || 1, th = 0.04 * edge * Math.min(1, Math.sin(Math.PI * k) * 5 + 0.25) * (outer ? 1 : -1)
    o.set(x, n.y + (dz / l) * th, n.z - (dy / l) * th)
  }, false, true)
  const tooth = surface(22, 12, (u, v, o) => {
    const c = v3(), d = v3(); arc(lerp(0.42, 1, u), c); arc(lerp(0.42, 1, u) + 0.01, d)
    const t = v * TAU, dy = d.y - c.y, dz = d.z - c.z, l = Math.hypot(dy, dz), w = lerp(0.075, 0.026, u) * (u > 0.96 ? 0.5 : 1), h = lerp(0.036, 0.026, u) * (u > 0.96 ? 0.5 : 1)
    o.set(Math.cos(t) * w, c.y + (dz / l) * Math.sin(t) * h, c.z - (dy / l) * Math.sin(t) * h)
  }, false, true)
  const jaws = [1, -1].map((s) => {
    const g = b.group(), mat = p.lacquer(s > 0 ? 'a' : 'b'); g.scale.z = s; if (s < 0) g.scale.x = -1
    b.add('jaws', plate, mat, g)
    b.copies('jaws', tooth, mat, 6, (i, o) => { o.position.x = (i - 2.5) * 0.285 + (s > 0 ? 0 : 0.02) }, g)
    b.copies('studs', ball(0.055, 16), p.pearl(), 5, (i, o, e) => { const c = arc(0.27, v3()); o.position.set((i - 2) * 0.28, c.y + 0.035, c.z + 0.04 + 0.38 * e) }, g)
    b.copies('studs', torus(0.055, 0.012, 24, 8), gold, 5, (i, o, e) => { const c = arc(0.27, v3()); o.position.set((i - 2) * 0.28, c.y + 0.02, c.z + 0.02 + 0.3 * e); o.rotation.x = -0.5 }, g)
    return g
  })
  const coil: THREE.Vector3[] = []
  for (let i = 0; i <= 130; i++) { const a = (i / 130) * TAU * 7; coil.push(v3(lerp(-0.3, 0.3, i / 130), 0.3 + Math.cos(a) * 0.065, Math.sin(a) * 0.065)) }
  const spring = b.add('spring', tube(coil, 0.014, false, 300), p.metal(0.15, '#dfe5ea'))
  const pin = b.add('pin', new THREE.CylinderGeometry(0.022, 0.022, 1.2, 14).rotateZ(Math.PI / 2), gold); pin.position.y = 0.3
  const ja = b.anchor('jaws', -0.55, 0.2, 0.42, jaws[0]); ja.position.set(-0.6, 0.0, 0.5)
  const sa = b.anchor('studs', 0.28, 0.2, 0.5, jaws[0]); const pa = b.anchor('pin', 0.62, 0, 0, pin); b.anchor('spring', 0, 0.36, 0, spring)
  return b.done((e) => {
    jaws.forEach((j, i) => { j.rotation.x = (i ? 1 : -1) * 0.35 * e; j.position.z = (i ? -1 : 1) * 0.42 * e })
    pin.position.x = 0.75 * e; pa.position.x = 0.62; sa.position.z = 0.5 + 0.38 * e; spring.position.y = 0.25 * e
  })
}

const scrunchie: Make = (p) => {
  const b = new Builder()
  const fold = (a: number, t: number) => 0.31 * (1 + 0.17 * Math.sin(a * 17 + 1.6 * Math.sin(t)) + 0.1 * Math.sin(a * 29 + 2 + t) + 0.05 * Math.sin(a * 7 + 2 * t))
  const cut = (grow: number) => (a: number, t: number): [number, number] => { const r = fold(a, t) + grow, w = 0.05 * Math.sin(a * 11); return [Math.cos(t) * r, Math.sin(t) * r * 0.86 + w] }
  const body = b.add('silk', sweep(0.7, 420, 40, cut(0)), p.silk('a'))
  const stripe = (c: number) => surface(420, 6, (u, v, o) => {
    const a = u * TAU, t = c + (v - 0.5) * 0.3, [r, z] = cut(0.006)(a, t); o.set(Math.cos(a) * (0.7 + r), Math.sin(a) * (0.7 + r), z)
  }, true, false)
  const zari = b.group(), zm = p.metal(0.34); zm.side = THREE.DoubleSide
  for (const c of [0.75, 1.25, -2.2, -1.7]) b.add('zari', stripe(c), zm, zari)
  const elastic = b.add('elastic', sweep(0.66, 200, 12, (a, t) => { const r = 0.05 * (1 + 0.12 * Math.cos(a * 70)); return [Math.cos(t) * r, Math.sin(t) * r] }), p.velvet('#fff3e4'))
  const charm = b.group()
  b.add('charm', torus(0.05, 0.012, 24, 8), p.metal(0.12), charm)
  b.add('charm', new THREE.CylinderGeometry(0.13, 0.13, 0.03, 40).rotateX(Math.PI / 2), p.metal(0.16), charm).position.y = -0.18
  b.add('charm', stone(0.075, 8), p.gem('b'), charm).position.set(0, -0.18, 0.03)
  b.anchor('silk', -0.7, 0.55, 0.25, body); b.anchor('zari', 0.7, 0.62, 0.2, zari); b.anchor('elastic', 0.62, 0, 0.05, elastic); b.anchor('charm', 0, -0.18, 0.08, charm)
  return b.done((e) => { zari.position.z = 0.62 * e; elastic.position.z = -0.8 * e; charm.position.set(0, -0.98 - 0.2 * e, 0.12 + 0.2 * e) }, (x, z) => charm.rotation.set(x, 0, z))
}

const mirror: Make = (p) => {
  const b = new Builder(), gold = p.metal(0.18), oval = 1.14
  const frame = b.group(), glass = b.group(), back = b.group(), handle = b.group()
  b.add('frame', sweep(0.62, 140, 16, (a, t) => [Math.cos(t) * (0.06 + 0.01 * Math.cos(a * 28)), Math.sin(t) * 0.075]), gold, frame)
  b.copies('frame', ball(0.028, 12), p.metal(0.1), 56, (i, o) => { const a = (i / 56) * TAU; o.position.set(Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0) }, frame)
  b.copies('frame', stone(0.045, 6), p.gem('b'), 14, (i, o) => { const a = (i / 14) * TAU; o.position.set(Math.cos(a) * 0.63, Math.sin(a) * 0.63, 0.075) }, frame)
  b.add('glass', lathe([[0.57, -0.02], [0.57, -0.006], [0.5, 0.01], [0, 0.012]], 90).rotateX(Math.PI / 2), p.metal(0.03, '#f4fbff'), glass).position.z = 0.03
  b.add('back', lathe([[0.6, 0], [0.55, 0.05], [0.35, 0.09], [0, 0.105]], 90).rotateX(-Math.PI / 2), p.lacquer('a'), back).position.z = -0.03
  b.copies('back', ball(0.1, 16), gold, 24, (i, o) => {
    const ring = i < 8 ? 0 : 1, n = ring ? 16 : 8, a = ((i - ring * 8) / n) * TAU, R = ring ? 0.4 : 0.19
    o.position.set(Math.cos(a) * R, Math.sin(a) * R, ring ? -0.105 : -0.125); o.rotation.z = a; o.scale.set(ring ? 0.75 : 0.9, 0.36, 0.14)
  }, back)
  b.add('back', stone(0.075, 10), p.gem('b'), back).position.z = -0.135; (back.children.at(-1) as THREE.Mesh).rotation.x = Math.PI
  ;[frame, glass, back].forEach((g) => (g.scale.y = oval))
  b.add('handle', lathe([[0, 0], [0.07, 0.0], [0.09, -0.03], [0.055, -0.08], [0.07, -0.2], [0.088, -0.42], [0.07, -0.62], [0.05, -0.68], [0, -0.68]], 40), p.lacquer('a'), handle)
  b.copies('handle', torus(0.066, 0.02, 30, 10).rotateX(Math.PI / 2), gold, 3, (i, o) => { o.position.y = [-0.075, -0.2, -0.64][i]; o.scale.setScalar(i === 2 ? 0.9 : 1.05) }, handle)
  b.add('handle', ball(0.07, 18), gold, handle).position.y = -0.73
  b.anchor('frame', 0.5, 0.48, 0.08, frame); b.anchor('glass', 0, 0, 0.05, glass); b.anchor('back', -0.3, 0.35, -0.12, back); b.anchor('handle', 0, -0.42, 0.09, handle)
  return b.done((e) => { glass.position.z = 0.55 * e; back.position.z = -0.6 * e; handle.position.y = -0.76 - 0.4 * e })
}

const attar: Make = (p) => {
  const b = new Builder(), gold = p.metal(0.16)
  const flat = (g: THREE.BufferGeometry) => { const n = g.toNonIndexed(); n.computeVertexNormals(); return n }
  const shape = (k: number): [number, number][] => [[0, -0.78], [0.36 * k, -0.78], [0.5 * k, -0.62], [0.56 * k, -0.1], [0.42 * k, 0.24], [0.2 * k, 0.36], [0.17 * k, 0.44]]
  const juice = b.add('perfume', lathe([[0, -0.7], [0.3, -0.7], [0.42, -0.57], [0.47, -0.1], [0.42, 0.06], [0, 0.06]], 8), p.glass('a', 0.94))
  const collar = b.group(), stop = b.group(), bottle = b.group()
  b.add('collar', lathe([[0.17, 0.4], [0.21, 0.42], [0.21, 0.5], [0.18, 0.52], [0.18, 0.56], [0.1, 0.56]], 48), gold, collar)
  b.copies('collar', ball(0.022, 10), p.metal(0.1), 24, (i, o) => { const a = (i / 24) * TAU; o.position.set(Math.cos(a) * 0.215, 0.46, Math.sin(a) * 0.215) }, collar)
  b.add('stopper', new THREE.CylinderGeometry(0.018, 0.012, 0.85, 12), p.glass('#e8fbff', 0.7), stop).position.y = 0.15
  b.add('stopper', new THREE.IcosahedronGeometry(0.24, 1).scale(1, 1.12, 1), p.gem('b'), stop).position.y = 0.82
  b.add('stopper', lathe([[0.09, 0.55], [0.12, 0.57], [0.07, 0.62], [0.1, 0.66]], 32), gold, stop)
  const gm = p.glass('#e6fbfb', 0.3); gm.depthWrite = false; gm.flatShading = true; gm.side = THREE.DoubleSide
  const shell = b.add('bottle', flat(lathe(shape(1), 8)), gm, bottle); shell.renderOrder = 2
  b.copies('filigree', torus(0.565, 0.016, 8, 8).rotateX(Math.PI / 2), gold, 2, (i, o, e) => { o.position.y = i ? -0.16 : -0.04; o.rotation.y = 0; o.scale.setScalar(1 + 0.35 * e) })
  b.copies('filigree', stone(0.05, 6), p.gem('b'), 8, (i, o, e) => { const a = ((i + 0.5) / 8) * TAU, R = 0.53 * (1 + 0.42 * e); o.position.set(Math.sin(a) * R, -0.1, Math.cos(a) * R); o.rotation.y = a })
  b.anchor('perfume', 0.1, -0.3, 0.44, juice); b.anchor('bottle', -0.42, -0.5, 0.2, bottle); b.anchor('collar', 0.2, 0.47, 0.08, collar); b.anchor('stopper', 0, 0.9, 0.22, stop)
  const f = b.anchor('filigree', 0.5, -0.1, 0.25)
  return b.done((e) => { stop.position.y = 0.62 * e; collar.position.y = 0.24 * e; juice.position.y = -0.84 * e; f.position.x = 0.5 * (1 + 0.38 * e) })
}

const lipstick: Make = (p) => {
  const b = new Builder(), gold = p.metal(0.15)
  const base = b.group(), sleeve = b.group(), bullet = b.group(), cap = b.group()
  b.add('base', lathe([[0, -0.8], [0.25, -0.8], [0.27, -0.78], [0.27, -0.2], [0.25, -0.18], [0, -0.18]]), p.lacquer('a'), base)
  b.copies('base', torus(0.27, 0.018, 60, 10).rotateX(Math.PI / 2), gold, 2, (i, o) => { o.position.y = i ? -0.74 : -0.24 }, base)
  b.add('sleeve', surface(96, 10, (u, v, o) => { const a = u * TAU, r = 0.205 + 0.006 * Math.cos(a * 24); o.set(Math.cos(a) * r, lerp(-0.18, 0.2, v), Math.sin(a) * r) }, true, false), gold, sleeve).material.side = THREE.DoubleSide
  b.add('sleeve', torus(0.2, 0.014, 60, 10).rotateX(Math.PI / 2), p.metal(0.1), sleeve).position.y = 0.2
  const col = lathe([[0, -0.15], [0.165, -0.15], [0.165, 0.5], [0.16, 0.62], [0.14, 0.7], [0.1, 0.745], [0, 0.76]], 56), pos = col.attributes.position
  for (let i = 0; i < pos.count; i++) if (pos.getY(i) > 0.3) pos.setY(i, Math.min(pos.getY(i), 0.56 + pos.getZ(i) * -1.25))
  col.computeVertexNormals()
  const wax = p.lacquer('b'); wax.roughness = 0.38; wax.clearcoat = 0.35
  b.add('bullet', col, wax, bullet)
  b.add('cap', lathe([[0.245, 0], [0.27, 0.01], [0.27, 0.72], [0.25, 0.75], [0, 0.75]]), p.lacquer('a'), cap)
  b.copies('cap', torus(0.27, 0.018, 60, 10).rotateX(Math.PI / 2), gold, 2, (i, o) => { o.position.y = i ? 0.06 : 0.69 }, cap)
  b.add('cap', stone(0.1, 8).rotateX(-Math.PI / 2), p.gem('b'), cap).position.y = 0.765
  b.anchor('base', 0, -0.5, 0.28, base); b.anchor('sleeve', 0, 0.05, 0.21, sleeve); b.anchor('bullet', 0, 0.42, 0.17, bullet); b.anchor('cap', 0, 0.4, 0.28, cap)
  return b.done((e) => { base.position.set(-0.32, -0.25 * e, 0); sleeve.position.set(-0.32, 0.08 * e, 0); bullet.position.set(-0.32, 0.5 * e, 0); cap.position.set(0.36 + 0.2 * e, -0.8 + 0.3 * e, 0.12); cap.rotation.z = -0.2 * e })
}

const bindi: Make = (p) => {
  const b = new Builder()
  const card = (w: number, h: number, r: number) => { const s = new THREE.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); return s }
  const base = b.group(), rim = card(0.62, 0.86, 0.08); rim.holes.push(card(0.595, 0.835, 0.07))
  b.add('card', new THREE.ExtrudeGeometry(card(0.7, 0.94, 0.12), { depth: 0.03, bevelSize: 0.008, bevelThickness: 0.008 }), p.lacquer('a'), base)
  b.add('card', new THREE.ExtrudeGeometry(rim, { depth: 0.01, bevelEnabled: false }), p.metal(0.25), base).position.z = 0.036
  const drop = new THREE.Shape(); drop.moveTo(0, 0.2); drop.bezierCurveTo(0.05, 0.08, 0.1, 0.02, 0.1, -0.05); drop.absarc(0, -0.05, 0.1, 0, Math.PI, true); drop.bezierCurveTo(-0.1, 0.02, -0.05, 0.08, 0, 0.2)
  const cell = (i: number): [number, number, number] => { const row = Math.floor(i / 3), col = i % 3; return [(col - 1) * 0.37, 0.57 - row * 0.38, 1.15 - row * 0.13] }
  const round = (i: number) => Math.floor(i / 3) % 2 === 0, z = 0.05
  const discs = [0, 1, 2, 6, 7, 8], drops = [3, 4, 5, 9, 10, 11]
  b.copies('felt', new THREE.CylinderGeometry(0.12, 0.125, 0.025, 40).rotateX(Math.PI / 2), p.velvet('b'), 6, (i, o, e) => { const [x, y, s] = cell(discs[i]); o.position.set(x, y, z + 0.42 * e); o.scale.set(s, s, 1) })
  b.copies('felt', new THREE.ExtrudeGeometry(drop, { depth: 0.018, bevelSize: 0.006, bevelThickness: 0.006 }), p.velvet('b'), 6, (i, o, e) => { const [x, y, s] = cell(drops[i]); o.position.set(x, y - 0.03, z + 0.42 * e); o.scale.set(s, s, 1) })
  b.copies('stones', stone(0.055, 8), p.gem('#fff3f8'), 12, (i, o, e) => { const [x, y, s] = cell(i); o.position.set(x, round(i) ? y : y - 0.08, z + 0.035 + 0.86 * e); o.scale.setScalar(s * (round(i) ? 1 : 0.85)) })
  b.copies('stones', ball(0.013, 8), p.metal(0.1), 60, (i, o, e) => { const [x, y, s] = cell(discs[Math.floor(i / 10)]), a = ((i % 10) / 10) * TAU; o.position.set(x + Math.cos(a) * 0.088 * s, y + Math.sin(a) * 0.088 * s, z + 0.018 + 0.86 * e) })
  b.copies('stones', ball(0.02, 10), p.metal(0.1), 6, (i, o, e) => { const [x, y, s] = cell(drops[i]); o.position.set(x, y + 0.06 * s, z + 0.03 + 0.86 * e) })
  b.anchor('card', -0.5, -0.86, 0.05, base); const f = b.anchor('felt', -0.37, 0.19, 0.1), s = b.anchor('stones', 0.37, 0.57, 0.1)
  return b.done((e) => { base.position.z = -0.3 * e; f.position.z = 0.1 + 0.42 * e; s.position.z = 0.1 + 0.86 * e })
}

const kolusu: Make = (p) => {
  const b = new Builder(), metal = p.metal(0.2), shine = p.metal(0.12), n = 84, R = 0.92
  const ring = (a: number, y: number, o: THREE.Object3D, r = R) => { o.position.set(Math.sin(a) * r, y, Math.cos(a) * r) }
  for (const y of [0.1, -0.1]) b.copies('chain', torus(0.05, 0.014, 18, 8), metal, n, (i, o) => { const a = (i / n) * TAU; ring(a, y, o); o.rotation.order = 'YXZ'; o.rotation.set(i % 2 ? Math.PI / 2 : 0, a, 0); o.scale.x = 0.98 })
  const m = 14, motif = (dr: number, dy = 0) => (i: number, o: THREE.Object3D, e: number) => { const a = (i / m) * TAU; ring(a, dy, o, R + dr + 0.4 * e); o.rotation.y = a }
  b.copies('motifs', new THREE.CylinderGeometry(0.115, 0.115, 0.035, 6).rotateX(Math.PI / 2), metal, m, motif(0.02))
  b.copies('motifs', torus(0.1, 0.016, 24, 8), shine, m, motif(0.045))
  b.copies('motifs', stone(0.065, 8), p.gem('a'), m, motif(0.05))
  const bells = b.group(), k = 28, rot = (i: number) => (i / k) * TAU
  b.copies('bells', ball(0.062, 18), shine, k, (i, o) => ring(rot(i), -0.27, o), bells)
  b.copies('bells', torus(0.062, 0.009, 24, 8).rotateX(Math.PI / 2), metal, k, (i, o) => ring(rot(i), -0.27, o), bells)
  b.copies('bells', new THREE.BoxGeometry(0.085, 0.012, 0.085), p.velvet('#3a3034'), k, (i, o) => { ring(rot(i), -0.322, o); o.rotation.y = rot(i) }, bells)
  b.copies('bells', torus(0.026, 0.008, 16, 6), metal, k, (i, o) => { ring(rot(i), -0.185, o); o.rotation.y = rot(i) }, bells)
  const hook = b.group()
  b.add('hook', tube([v3(-0.12, 0.05, 0), v3(0, 0.1, 0), v3(0.1, 0.02, 0), v3(0.05, -0.08, 0), v3(-0.02, -0.03, 0)], 0.02), shine, hook)
  b.add('hook', ball(0.045, 14), p.gem('b'), hook).position.set(-0.14, 0.05, 0)
  b.anchor('chain', -0.65, 0.1, 0.65); b.anchor('bells', 0.45, -0.28, 0.82, bells); b.anchor('hook', 0, 0.05, 0, hook)
  const ma = b.anchor('motifs', 0, 0, R + 0.08)
  return b.done((e) => { bells.position.y = -0.45 * e; hook.position.set(0, 0.42 * e, -R - 0.06 - 0.4 * e); ma.position.z = R + 0.08 + 0.4 * e },
    (x, z) => { bells.rotation.set(x * 0.12, 0, z * 0.12) })
}

const potli: Make = (p) => {
  const b = new Builder(), silk = p.silk('a'), gold = p.metal(0.22)
  const pleat = (a: number, k: number) => 1 + k * (0.1 * Math.cos(a * 14) + 0.05 * Math.cos(a * 23 + 1))
  const bag = (y: number) => { const t = (y + 0.85) / 1.2; return 0.13 + 0.62 * Math.pow(Math.sin(Math.min(1, t * 0.96 + 0.06) * Math.PI), 0.62) * (1.05 - 0.38 * t) }
  const pouch = b.add('pouch', surface(168, 48, (u, v, o) => {
    const a = u * TAU, y = lerp(-0.85, 0.35, v), r = v < 0.03 ? bag(y) * (v / 0.03) : lerp(bag(y), 0.17, smooth(Math.max(0, (v - 0.72) / 0.28)))
    const q = r * pleat(a, smooth(v) * 1.3); o.set(Math.cos(a) * q, y, Math.sin(a) * q)
  }, true, false), silk)
  const frill = b.add('frill', surface(210, 20, (u, v, o) => {
    const a = u * TAU, r = lerp(0.17, 0.46, smooth(v)) * pleat(a, 1.4 + v), y = 0.35 + 0.34 * v - 0.05 * v * v + 0.03 * v * Math.cos(a * 14)
    o.set(Math.cos(a) * r, y, Math.sin(a) * r)
  }, true, false), p.silk('b'))
  const band = b.group(), R = bag(-0.42) + 0.012
  const strip = (y0: number, y1: number) => surface(168, 4, (u, v, o) => { const a = u * TAU, y = lerp(y0, y1, v), r = (bag(y) + 0.012) * pleat(a, smooth((y + 0.85) / 1.2) * 1.3); o.set(Math.cos(a) * r, y, Math.sin(a) * r) }, true, false)
  const zari = p.metal(0.36); zari.side = THREE.DoubleSide
  b.add('zari', strip(-0.56, -0.5), zari, band); b.add('zari', strip(-0.3, -0.24), zari, band)
  b.copies('zari', stone(0.052, 8), p.gem('b'), 18, (i, o, e) => { const a = (i / 18) * TAU, r = R * 1.03 + 0.3 * e; o.position.set(Math.cos(a) * r, -0.4, Math.sin(a) * r); o.rotation.y = Math.PI / 2 - a }, band)
  b.copies('zari', ball(0.02, 10), p.pearl(), 36, (i, o, e) => { const a = ((i + 0.5) / 36) * TAU, r = R * 1.02 + 0.3 * e; o.position.set(Math.cos(a) * r, i % 2 ? -0.345 : -0.455, Math.sin(a) * r) }, band)
  const cord = b.group(), rope = p.silk('b'), tassels = [-1, 1].map((s) => {
    const g = b.group(cord); g.position.set(s * 0.17, 0.35, 0.12)
    b.add('cord', tube([v3(0, 0, 0), v3(s * 0.12, -0.05, 0.2), v3(s * 0.16, -0.25, 0.42), v3(s * 0.17, -0.42, 0.5)], 0.018), rope, g)
    b.add('cord', ball(0.045, 14), gold, g).position.set(s * 0.17, -0.45, 0.5)
    b.add('cord', surface(60, 8, (u, v, o) => { const a = u * TAU, r = lerp(0.03, 0.075, Math.sqrt(v)) * (1 + 0.14 * Math.cos(a * 15)); o.set(Math.cos(a) * r, -v * 0.2, Math.sin(a) * r) }, true, false), rope, g).position.set(s * 0.17, -0.48, 0.5)
    return g
  })
  b.add('cord', torus(0.2, 0.026, 70, 10).rotateX(Math.PI / 2), rope, cord).position.y = 0.35
  const handle = b.group()
  b.copies('handle', ball(0.034, 14), p.pearl(), 44, (i, o) => { const t = (i / 43) * Math.PI; o.position.set(Math.cos(t) * 0.36, 0.42 + Math.sin(t) * 0.78, 0) }, handle)
  b.anchor('pouch', -0.45, -0.1, 0.4, pouch); b.anchor('frill', 0.38, 0.62, 0.2, frill); b.anchor('cord', 0.17, -0.45, 0.56, tassels[1]); b.anchor('handle', 0, 1.2, 0.03, handle)
  const z = b.anchor('zari', 0.35, -0.4, 0.62)
  return b.done((e) => { frill.position.y = 0.32 * e; cord.position.set(0, 0.1 * e, 0.3 * e); handle.position.y = 0.6 * e; z.position.set(0.35 * (1 + 0.4 * e), -0.4, 0.62 * (1 + 0.4 * e)) },
    (x, zr) => tassels.forEach((t) => t.rotation.set(x * 0.5, 0, zr * 0.5)))
}

export const MODELS = { bangles, kada, jhumka, choker, clip, scrunchie, mirror, attar, lipstick, bindi, kolusu, potli }
export type ModelId = keyof typeof MODELS
/** Resting pose of each piece: pitch, then yaw. */
export const POSE: Record<ModelId, [number, number]> = {
  bangles: [0.3, 0.95], kada: [0.32, 0.72], jhumka: [0.12, 0.3], choker: [0.42, 0.25], clip: [0.35, 0.6], scrunchie: [-0.45, 0.45],
  mirror: [0.1, 0.4], attar: [0.2, 0.3], lipstick: [0.2, 0.25], bindi: [-0.1, 0.45], kolusu: [0.5, 0.3], potli: [0.16, 0.35],
}
