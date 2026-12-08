import { useEffect, useState } from 'react'
import type { Message, Step, VizNode } from '../content/schema'
import { TH, TW, anchor, ease, easeBack, easeTravel, ground, iso, lerpBox, pointAlong, polyLength, route, type Box, type IsoLayout, type Pt } from '../engine/iso'
import { Glyph } from './Icons'
import { IsoObject, Platform } from './IsoArt'

/*
 * Motion model for a step, in milliseconds at 1x speed.
 *
 *   0 ............ CAM_MS   the camera glides to the parts this step is about
 *   ROUTE_IN ..            the paths this step uses fade and draw in
 *   INTRO_MS                the first packet pops out of its sender
 *   each packet             pop in, travel at an even pace, arrive, pause
 *
 * Packets travel one after another, never on top of each other, so each
 * message can be followed with the eye. A blocked packet stops at the control,
 * shakes, and is crossed out. With reduced motion every step is drawn in its
 * final state.
 */
export const CAM_MS = 1000
const ROUTE_IN = 380
export const INTRO_MS = 1050
const POP_MS = 280
const ARRIVE_MS = 260
const GAP_MS = 480
const SPEED_UNITS_PER_MS = 0.2
const PING_MS = 700
const DROP_MS = 560
const DROP_STAGGER = 45

const travelMs = (len: number) => Math.max(950, Math.min(2800, len / SPEED_UNITS_PER_MS))
const clamp01 = (x: number) => Math.max(0, Math.min(1, x))

export const tone = (m: Message) => (m.blocked || m.safe ? 'safe' : m.hostile ? 'hostile' : 'normal')

interface Slot {
  m: Message
  pts: Pt[]
  start: number
  travel: number
  stop: number
}

export function schedule(layout: IsoLayout, msgs: Message[]): { slots: Slot[]; end: number } {
  let t = INTRO_MS
  const slots: Slot[] = []
  for (const m of msgs) {
    const a = layout.nodes[m.from]
    const b = layout.nodes[m.to]
    if (!a || !b) continue
    const pts = route(a, b)
    const stop = m.blocked ? 0.55 : 1
    const travel = travelMs(polyLength(pts) * stop)
    slots.push({ m, pts, start: t, travel, stop })
    t += POP_MS + travel + ARRIVE_MS + GAP_MS
  }
  return { slots, end: slots.length ? t - GAP_MS : INTRO_MS }
}

/** Length of a step's animation at 1x speed, used for autoplay timing. */
export function stepDuration(layout: IsoLayout, step: Step, visible: Set<string>): number {
  return schedule(
    layout,
    step.messages.filter((m) => visible.has(m.from) && visible.has(m.to)),
  ).end
}

/** A clock that ticks with the display while something is moving. */
function useClock(stamp: number | null, until: number, speed: number) {
  const [now, setNow] = useState(() => (typeof performance === 'undefined' ? 0 : performance.now()))
  useEffect(() => {
    if (stamp === null || typeof requestAnimationFrame === 'undefined') return
    let raf = 0
    const tick = () => {
      const t = performance.now()
      setNow(t)
      if ((t - stamp) * speed < until) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [stamp, until, speed])
  return now
}

export function Scene(props: {
  layout: IsoLayout
  nodes: VizNode[]
  step: Step
  stamp: number | null
  intro: number | null
  speed: number
  from: Box | null
  target: Box
  bad: Set<string>
  good: Set<string>
  titleId: string
  title: string
}) {
  const { layout, nodes, step, stamp, intro, speed, from, target, bad, good } = props
  const visible = new Set(nodes.map((n) => n.id))
  const msgs = step.messages.filter((m) => visible.has(m.from) && visible.has(m.to))
  const { slots, end } = schedule(layout, msgs)
  const rests = restSpots(layout, nodes, slots)
  const ordered = [...nodes]
    .filter((n) => layout.nodes[n.id])
    .sort((a, b) => {
      const pa = layout.nodes[a.id]
      const pb = layout.nodes[b.id]
      return pa.gx + pa.gy - (pb.gx + pb.gy)
    })
  const introEnd = ordered.length * DROP_STAGGER + DROP_MS
  const now = useClock(stamp, Math.max(end, CAM_MS, intro === null ? 0 : introEnd) + PING_MS + 50, speed)
  const elapsed = stamp === null ? Number.POSITIVE_INFINITY : Math.max(0, (now - stamp) * speed)
  const introAge = intro === null ? Number.POSITIVE_INFINITY : Math.max(0, (now - intro) * speed)

  const cam = from && elapsed < CAM_MS ? lerpBox(from, target, ease(clamp01(elapsed / CAM_MS))) : target
  const hot = new Set(step.hot)
  const focus = new Set([...msgs.flatMap((m) => [m.from, m.to]), ...step.hot, ...step.bad, ...step.good])

  // Rings that expand from a node when a packet leaves or lands there.
  const pings: { at: Pt; age: number; kind: string; key: string }[] = []
  for (const [i, s] of slots.entries()) {
    const a = layout.nodes[s.m.from]
    const b = layout.nodes[s.m.to]
    const leave = elapsed - s.start
    if (leave > 0 && leave < PING_MS) pings.push({ at: ground(a), age: leave, kind: tone(s.m), key: `l${i}` })
    const land = elapsed - (s.start + POP_MS + s.travel)
    const where = s.stop < 1 ? pointAlong(s.pts, s.stop) : ground(b)
    if (land > 0 && land < PING_MS) pings.push({ at: where, age: land, kind: s.m.blocked ? 'safe' : tone(s.m), key: `a${i}` })
  }
  // Nodes marked as failing or protected pulse once when the step starts.
  for (const id of [...step.bad, ...step.good]) {
    const p = layout.nodes[id]
    const age = elapsed - 450
    if (p && age > 0 && age < PING_MS) pings.push({ at: ground(p), age, kind: step.bad.includes(id) ? 'hostile' : 'safe', key: `s${id}` })
  }

  return (
    <svg className="scene" viewBox={`${cam.x} ${cam.y} ${cam.w} ${cam.h}`} role="img" aria-labelledby={props.titleId} preserveAspectRatio="xMidYMid meet">
      <title id={props.titleId}>{`Isometric model for ${props.title}`}</title>
      <defs>
        <pattern id="iso-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <line x1="0" y1="0" x2="0" y2="10" className="hatch-line" />
        </pattern>
        <pattern id="iso-grid" width={TW} height={TH} patternUnits="userSpaceOnUse">
          <path d={`M0 ${TH / 2} L${TW / 2} 0 L${TW} ${TH / 2} L${TW / 2} ${TH} Z`} className="grid-line" fill="none" />
        </pattern>
      </defs>
      <rect x={layout.bounds.x - 900} y={layout.bounds.y - 600} width={layout.bounds.w + 1800} height={layout.bounds.h + 1200} fill="url(#iso-grid)" />
      {layout.zones.map((z) => (
        <Platform key={z.index} gx={z.gx} gy={z.gy} w={z.w} d={z.d} untrusted={z.untrusted} />
      ))}
      {layout.boundaries.map((b, i) => (
        <g key={i} className="boundary">
          <line x1={b.a.x} y1={b.a.y} x2={b.b.x} y2={b.b.y} />
        </g>
      ))}

      {slots.map((s, i) => (
        <Route key={`r-${i}`} slot={s} elapsed={elapsed} />
      ))}

      {pings.map((p) => {
        const k = p.age / PING_MS
        return <ellipse key={p.key} className={`ping ${p.kind}`} cx={p.at.x} cy={p.at.y} rx={22 + 40 * ease(k)} ry={11 + 20 * ease(k)} opacity={0.6 * (1 - k)} />
      })}

      {ordered.map((n, i) => {
        const p = layout.nodes[n.id]
        const g = ground(p)
        const state = bad.has(n.id) ? 'bad' : good.has(n.id) ? 'good' : ''
        const dim = focus.size > 0 && !focus.has(n.id)
        // Drop-in when the scene or design changes.
        const d = clamp01((introAge - i * DROP_STAGGER) / DROP_MS)
        const dy = d >= 1 ? 0 : -30 * (1 - easeBack(d))
        // A small lift when a packet lands on this node.
        let bump = 0
        for (const s of slots) {
          if (s.m.to !== n.id || s.stop < 1) continue
          const land = elapsed - (s.start + POP_MS + s.travel)
          if (land > 0 && land < 360) bump = -5 * Math.sin((land / 360) * Math.PI)
        }
        const style = d < 1 ? { opacity: Math.min(1, d * 2.2) } : undefined
        return (
          <g key={n.id} transform={dy || bump ? `translate(0 ${(dy + bump).toFixed(2)})` : undefined} style={style}>
            <g className={`obj ${state} ${hot.has(n.id) || focus.has(n.id) ? 'is-focus' : ''} ${dim ? 'is-dim' : ''} ${n.only === 'defense' ? 'is-control' : ''}`}>
              <ellipse className="ring" cx={g.x} cy={g.y} rx={46} ry={23} />
              <IsoObject kind={n.kind} gx={p.gx} gy={p.gy} />
              {state && <Badge at={anchor(p, 80)} state={state} age={step.bad.includes(n.id) || step.good.includes(n.id) ? elapsed - 450 : Number.POSITIVE_INFINITY} />}
            </g>
          </g>
        )
      })}

      {layout.zones.map((z) => {
        const p = iso(z.gx + 0.2, z.gy + z.d, 7)
        const edge = (z.d - 0.4) * Math.hypot(TW / 2, TH / 2)
        const fitLen = z.label.length * 7.6 > edge ? edge : undefined
        return (
          <text key={z.index} className={`zone-label ${z.untrusted ? 'is-untrusted' : ''}`} x={p.x} y={p.y + 16} transform={`rotate(-26.565 ${p.x} ${p.y + 16})`} textLength={fitLen} lengthAdjust={fitLen ? 'spacingAndGlyphs' : undefined}>
            {z.label.toUpperCase()}
          </text>
        )
      })}

      {ordered.map((n, i) => {
        const p = layout.nodes[n.id]
        const g = ground(p)
        const text = n.label.length > 28 ? n.label.slice(0, 27) + '…' : n.label
        const w = text.length * 8 + 38
        const d = clamp01((introAge - i * DROP_STAGGER - 160) / DROP_MS)
        return (
          <g
            key={`l-${n.id}`}
            className={`chip ${focus.size > 0 && !focus.has(n.id) ? 'is-dim' : ''}`}
            transform={`translate(${g.x - w / 2} ${g.y + 24 + (d < 1 ? 8 * (1 - ease(d)) : 0)})`}
            style={d < 1 ? { opacity: d } : undefined}
          >
            <rect width={w} height={26} rx={13} />
            <g transform="translate(8 5) scale(0.66)" className="chip-glyph">
              <Glyph kind={n.kind} />
            </g>
            <text x={29} y={17.5}>
              {text}
            </text>
          </g>
        )
      })}

      {slots.map((s, i) => (
        <Packet key={`p-${i}`} slot={s} elapsed={elapsed} rest={rests[i]} />
      ))}
    </svg>
  )
}

function Badge({ at, state, age }: { at: Pt; state: string; age: number }) {
  const k = clamp01(age / 420)
  const s = age === Number.POSITIVE_INFINITY || k >= 1 ? 1 : easeBack(k)
  return (
    <g className={`badge ${state}`} transform={`translate(${at.x + 24} ${at.y}) scale(${s.toFixed(3)})`}>
      <circle r="10" />
      {state === 'bad' ? <path d="M0 -5 V1.5 M0 4.5 V5" /> : <path d="M-4.5 0 L-1.2 3.6 L4.6 -3.6" />}
    </g>
  )
}

function pathD(pts: Pt[]) {
  return pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
}

/** The path a message takes: faint as soon as the step starts, then filled in behind the packet. */
function Route({ slot, elapsed }: { slot: Slot; elapsed: number }) {
  const { m, pts, start, travel, stop } = slot
  const appear = clamp01((elapsed - ROUTE_IN) / 450)
  if (appear <= 0) return null
  const u = clamp01((elapsed - start - POP_MS) / travel)
  const done = easeTravel(u) * stop
  const d = pathD(pts)
  return (
    <g className={`route-g ${tone(m)}`}>
      <path className="route" d={d} pathLength={1} style={{ opacity: appear, strokeDasharray: '1', strokeDashoffset: 1 - appear }} />
      {done > 0 && <path className="route-done" d={d} pathLength={1} style={{ strokeDasharray: `${done} 1` }} />}
    </g>
  )
}

type Rest = { at: Pt; up: boolean }
type Rect = { x: number; y: number; w: number; h: number }

const labelW = (label: string) => (label.length > 30 ? 30 : label.length) * 7.9 + 38
const overlap = (a: Rect, b: Rect) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))

/**
 * Where each delivered message label rests. It tries points along the path,
 * above and below, and keeps the one that covers the least of the node art,
 * the node name chips and the labels already placed, so nothing gets cramped.
 */
function restSpots(layout: IsoLayout, nodes: VizNode[], slots: Slot[]): Rest[] {
  const taken: Rect[] = []
  for (const n of nodes) {
    const p = layout.nodes[n.id]
    if (!p) continue
    const g = ground(p)
    const cw = (n.label.length > 28 ? 28 : n.label.length) * 8 + 38
    taken.push({ x: g.x - 54, y: g.y - 116, w: 108, h: 146 }, { x: g.x - cw / 2 - 12, y: g.y + 12, w: cw + 24, h: 48 })
  }
  const tries = [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74]
  return slots.map((s) => {
    const w = labelW(s.m.label) + 8
    let best: Rest = { at: pointAlong(s.pts, 0.5 * s.stop), up: true }
    let bestScore = Number.POSITIVE_INFINITY
    let bestRect: Rect | null = null
    for (const up of [true, false])
      for (const t of tries) {
        const at = pointAlong(s.pts, t * s.stop)
        const r = { x: at.x - w / 2 - 6, y: up ? at.y - 72 : at.y + 28, w: w + 12, h: 44 }
        // Small bias toward the middle and above, so placement is predictable.
        const score = taken.reduce((sum, o) => sum + overlap(r, o), 0) + Math.abs(t - 0.5) * 40 + (up ? 0 : 30)
        if (score < bestScore) {
          bestScore = score
          best = { at, up }
          bestRect = r
        }
      }
    if (bestRect) taken.push(bestRect)
    return best
  })
}

function Packet({ slot, elapsed, rest }: { slot: Slot; elapsed: number; rest: Rest }) {
  const { m, pts, start, travel, stop } = slot
  const lt = elapsed - start
  if (lt <= 0) return null
  const pos = (t: number) => pointAlong(pts, easeTravel(clamp01((t - POP_MS) / travel)) * stop)
  const arrivedAt = POP_MS + travel
  const settled = lt >= arrivedAt + ARRIVE_MS
  const text = m.label.length > 30 ? m.label.slice(0, 29) + '…' : m.label
  const w = labelW(m.label)

  if (settled) {
    // Once delivered, the message label rests on its path, in the clearest spot.
    const mid = rest.at
    const fade = elapsed === Number.POSITIVE_INFINITY ? 1 : clamp01((lt - arrivedAt - ARRIVE_MS) / 260)
    const end = pointAlong(pts, stop)
    return (
      <g className={`packet ${tone(m)} is-settled`} style={{ opacity: 0.35 + 0.65 * fade }}>
        <line className="pkt-stem" x1={mid.x} y1={mid.y} x2={mid.x} y2={rest.up ? mid.y - 36 : mid.y + 36} />
        <Label x={mid.x - w / 2} y={rest.up ? mid.y - 62 : mid.y + 36} w={w} text={text} />
        {m.blocked && <Blocked at={end} age={Number.POSITIVE_INFINITY} />}
      </g>
    )
  }

  const at = pos(lt)
  const popK = clamp01(lt / POP_MS)
  let scale = lt < POP_MS ? 0.5 + 0.5 * easeBack(popK) : 1
  if (lt > arrivedAt) scale = 1 - 0.18 * clamp01((lt - arrivedAt) / ARRIVE_MS)
  // A blocked packet shakes against the control before it is stopped.
  const shake = m.blocked && lt > arrivedAt ? 4 * Math.sin(((lt - arrivedAt) / ARRIVE_MS) * Math.PI * 4) * (1 - clamp01((lt - arrivedAt) / ARRIVE_MS)) : 0
  const trail = [1, 2, 3].map((k) => pos(lt - k * 55))
  const x = at.x + shake
  return (
    <g className={`packet ${tone(m)}`}>
      {lt > POP_MS &&
        trail.map((p, k) => <circle key={k} className="pkt-trail" cx={p.x} cy={p.y} r={4.2 - k * 1.1} opacity={0.5 - k * 0.13} />)}
      <g transform={`translate(${x.toFixed(2)} ${at.y.toFixed(2)}) scale(${scale.toFixed(3)})`}>
        <circle className="pkt-dot" r={6} />
        <line className="pkt-stem" x1={0} y1={-6} x2={0} y2={-34} />
        <Label x={-w / 2} y={-60} w={w} text={text} />
      </g>
      {m.blocked && lt > arrivedAt && <Blocked at={pointAlong(pts, stop)} age={lt - arrivedAt} />}
    </g>
  )
}

function Label({ x, y, w, text }: { x: number; y: number; w: number; text: string }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
      <rect width={w} height={26} rx={6} />
      <g transform="translate(9 8)" className="env">
        <rect width="14" height="10" rx="1.5" />
        <path d="M0.5 1 L7 6 L13.5 1" />
      </g>
      <text x={30} y={17.5}>
        {text}
      </text>
    </g>
  )
}

function Blocked({ at, age }: { at: Pt; age: number }) {
  const s = age === Number.POSITIVE_INFINITY ? 1 : easeBack(clamp01(age / 320))
  return (
    <g className="blocked" transform={`translate(${at.x.toFixed(2)} ${at.y.toFixed(2)}) scale(${s.toFixed(3)})`}>
      <circle r={12} />
      <path d="M-5 -5 L5 5 M5 -5 L-5 5" />
    </g>
  )
}
