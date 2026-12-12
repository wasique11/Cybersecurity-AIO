import type { Step, Viz, VizNode } from '../content/schema'

/**
 * Isometric scene layout.
 *
 * World coordinates are tiles on the ground plane: `gx` runs toward the lower
 * right of the screen, `gy` toward the lower left. Zones are laid out along
 * `gx` from left to right in authored order, so the untrusted side of each
 * scene is drawn first and the trust boundaries read in order. Nodes inside a
 * zone are placed on a small grid inside its platform.
 */

export const TW = 76 // tile width on screen
export const TH = 38 // tile height on screen (2:1 dimetric)

export interface Pt {
  x: number
  y: number
}

/** Project a ground point (and optional height in screen pixels) to screen space. */
export const iso = (gx: number, gy: number, z = 0): Pt => ({
  x: ((gx - gy) * TW) / 2,
  y: ((gx + gy) * TH) / 2 - z,
})

export interface ZoneBox {
  index: number
  label: string
  untrusted: boolean
  gx: number
  gy: number
  w: number
  d: number
}

export interface NodePos {
  node: VizNode
  gx: number
  gy: number
}

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

export interface IsoLayout {
  zones: ZoneBox[]
  nodes: Record<string, NodePos>
  bounds: Box
  /** Ground segments between neighbouring zones where trust changes. */
  boundaries: { a: Pt; b: Pt; label: string }[]
}

const SPACING = 3.5
const PAD = 1.5
const GAP = 2.6
/** How far each zone steps back in gy. Stepping back turns the diagonal strip
 * of zones into a mostly horizontal row on screen, which fills a wide stage. */
const STAIR = 0.45

export function computeIso(viz: Viz): IsoLayout {
  const zones: ZoneBox[] = []
  const nodes: Record<string, NodePos> = {}
  let cursor = 0
  viz.zones.forEach((z, zi) => {
    const members = viz.nodes.filter((n) => n.zone === zi)
    const n = Math.max(1, members.length)
    // One column for up to 2 nodes, two columns above that.
    const cols = n <= 2 ? 1 : 2
    const rows = Math.ceil(n / cols)
    const w = PAD * 2 + (cols - 1) * SPACING + 0.6
    const d = PAD * 2 + (rows - 1) * SPACING + 0.6
    const box: ZoneBox = { index: zi, label: z.label, untrusted: z.untrusted, gx: cursor, gy: 0, w, d }
    zones.push(box)
    members.forEach((m, i) => {
      const c = i % cols
      const r = Math.floor(i / cols)
      nodes[m.id] = { node: m, gx: cursor + PAD + 0.3 + c * SPACING, gy: PAD + 0.3 + r * SPACING }
    })
    cursor += w + GAP
  })

  // Centre zones on the deepest one so platforms line up along a common axis.
  const maxD = Math.max(...zones.map((z) => z.d))
  for (const z of zones) {
    const off = (maxD - z.d) / 2
    const stair = -z.gx * STAIR
    z.gy += off + stair
    for (const p of Object.values(nodes)) if (p.node.zone === z.index) p.gy += off + stair
  }

  const boundaries: IsoLayout['boundaries'] = []
  for (let i = 0; i < zones.length - 1; i++) {
    const a = zones[i]
    const b = zones[i + 1]
    if (a.untrusted === b.untrusted) continue
    const gx = a.gx + a.w + GAP / 2
    boundaries.push({ a: iso(gx, Math.min(a.gy, b.gy) - 0.2), b: iso(gx, Math.max(a.gy + a.d, b.gy + b.d) + 0.2), label: 'Trust boundary' })
  }

  const corners = zones.flatMap((z) => [iso(z.gx, z.gy), iso(z.gx + z.w, z.gy), iso(z.gx, z.gy + z.d), iso(z.gx + z.w, z.gy + z.d)])
  const xs = corners.map((c) => c.x)
  const ys = corners.map((c) => c.y)
  const bounds = pad(
    { x: Math.min(...xs), y: Math.min(...ys) - 85, w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) + 85 },
    10,
  )
  return { zones, nodes, bounds, boundaries }
}

export function pad(b: Box, p: number): Box {
  return { x: b.x - p, y: b.y - p, w: b.w + p * 2, h: b.h + p * 2 }
}

/** Screen anchor of a node: the point above its object where packets attach. */
export const anchor = (p: NodePos, lift = 30): Pt => iso(p.gx, p.gy, lift)
export const ground = (p: NodePos): Pt => iso(p.gx, p.gy)

/**
 * A packet route between two nodes. It runs along the ground grid (first
 * along gx, then gy) so it reads as a wire on the floor, like a cable run.
 */
export function route(a: NodePos, b: NodePos): Pt[] {
  const lift = 6
  const p0 = iso(a.gx, a.gy, lift)
  const mid = iso(b.gx, a.gy, lift)
  const p1 = iso(b.gx, b.gy, lift)
  if (Math.abs(a.gy - b.gy) < 0.01 || Math.abs(a.gx - b.gx) < 0.01) return [p0, p1]
  return [p0, mid, p1]
}

export function polyLength(pts: Pt[]) {
  let L = 0
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)
  return L
}

export function pointAlong(pts: Pt[], t: number): Pt {
  const total = polyLength(pts)
  let d = Math.max(0, Math.min(1, t)) * total
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)
    if (d <= seg || i === pts.length - 1) {
      const k = seg === 0 ? 0 : Math.min(1, d / seg)
      return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * k, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * k }
    }
    d -= seg
  }
  return pts[pts.length - 1]
}

export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
/** Smooth start and stop with an even pace in the middle, for travelling packets. */
export const easeTravel = (t: number) => -(Math.cos(Math.PI * Math.max(0, Math.min(1, t))) - 1) / 2
/** A small overshoot, for things that pop or drop into place. */
export const easeBack = (t: number) => {
  const c1 = 1.5
  const c3 = c1 + 1
  const x = Math.max(0, Math.min(1, t))
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
}

/** Which nodes a step is about: message endpoints plus highlighted nodes. */
export function focusIds(step: Step): string[] {
  return [...new Set([...step.messages.flatMap((m) => [m.from, m.to]), ...step.hot, ...step.bad, ...step.good])]
}

/**
 * Camera framing for a step. Setup steps and steps that involve most of the
 * scene show everything. Other steps lean in on the parts that act in this
 * step, the way a guide points at a diagram, but never closer than a minimum
 * width, and never past the edges of the scene.
 */
export function cameraFor(layout: IsoLayout, step: Step, ratio: number): Box {
  const whole = fit(pad(layout.bounds, 18), ratio)
  const ids = focusIds(step).filter((id) => layout.nodes[id])
  const total = Object.keys(layout.nodes).length
  if (step.phase === 'setup' || ids.length === 0 || ids.length >= Math.max(4, total - 1)) return whole
  const pts = ids.flatMap((id) => {
    const p = layout.nodes[id]
    // Ground footprint, the full width of the label chip below, and the
    // packet label above, so nothing in focus is cut at the frame edge.
    const g = iso(p.gx, p.gy)
    return [iso(p.gx - 1.4, p.gy - 1.4), iso(p.gx + 1.4, p.gy + 1.4), iso(p.gx, p.gy, 150), { x: g.x - 150, y: g.y + 70 }, { x: g.x + 150, y: g.y + 70 }]
  })
  const xs = pts.map((p) => p.x)
  const ys = pts.map((p) => p.y)
  let b: Box = pad({ x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }, 70)
  b = fit(b, ratio)
  const minW = whole.w * 0.72
  if (b.w < minW) {
    const k = minW / b.w
    b = { x: b.x - (b.w * (k - 1)) / 2, y: b.y - (b.h * (k - 1)) / 2, w: b.w * k, h: b.h * k }
  }
  if (b.w >= whole.w) return whole
  // Keep the frame inside the scene.
  b.x = Math.min(Math.max(b.x, whole.x), whole.x + whole.w - b.w)
  b.y = Math.min(Math.max(b.y, whole.y), whole.y + whole.h - b.h)
  return b
}

/** The stage shape for a scene: wide scenes get a wider, shorter stage so the
 * picture fills it instead of floating in empty space. */
export function sceneRatio(layout: IsoLayout, wide: boolean): number {
  if (!wide) return 4 / 3.4
  const b = pad(layout.bounds, 36)
  return Math.min(2.4, Math.max(16 / 9, b.w / b.h))
}

/** Expand a box to the player’s aspect ratio so framing is stable. */
export function fit(b: Box, wide: boolean | number): Box {
  const ratio = typeof wide === 'number' ? wide : wide ? 16 / 9 : 4 / 3.4
  let { x, y, w, h } = b
  if (w / h > ratio) {
    const nh = w / ratio
    y -= (nh - h) / 2
    h = nh
  } else {
    const nw = h * ratio
    x -= (nw - w) / 2
    w = nw
  }
  return { x, y, w, h }
}

export const lerpBox = (a: Box, b: Box, t: number): Box => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  w: a.w + (b.w - a.w) * t,
  h: a.h + (b.h - a.h) * t,
})
