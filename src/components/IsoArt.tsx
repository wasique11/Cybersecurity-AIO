import type { NodeKind } from '../content/schema'
import { iso, type Pt } from '../engine/iso'

/**
 * Isometric line-art objects for each node kind. Every object is built from
 * a few primitives (prisms, cylinders, flat quads) with an ink outline and
 * three face tones, so lighting stays consistent and themeable through CSS.
 */

type Tone = 'sand' | 'blue' | 'teal' | 'coral' | 'amber' | 'lilac' | 'slate'

const pts = (a: Pt[]) => a.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')

/** Prism with its footprint centred at (cx, cy); w along gx, d along gy, z0 base height, h height (px). */
function Prism({ cx, cy, w, d, h, z0 = 0, tone, className }: { cx: number; cy: number; w: number; d: number; h: number; z0?: number; tone: Tone; className?: string }) {
  const x0 = cx - w / 2
  const y0 = cy - d / 2
  const x1 = x0 + w
  const y1 = y0 + d
  const top = [iso(x0, y0, z0 + h), iso(x1, y0, z0 + h), iso(x1, y1, z0 + h), iso(x0, y1, z0 + h)]
  const right = [iso(x1, y0, z0), iso(x1, y1, z0), iso(x1, y1, z0 + h), iso(x1, y0, z0 + h)]
  const left = [iso(x0, y1, z0), iso(x1, y1, z0), iso(x1, y1, z0 + h), iso(x0, y1, z0 + h)]
  return (
    <g className={`prism tone-${tone} ${className ?? ''}`}>
      <polygon className="f-l" points={pts(left)} />
      <polygon className="f-r" points={pts(right)} />
      <polygon className="f-t" points={pts(top)} />
    </g>
  )
}

/** Upright cylinder centred at (cx, cy). r in tiles, h in px. */
function Cylinder({ cx, cy, r, h, z0 = 0, tone, rings = 0, open = false }: { cx: number; cy: number; r: number; h: number; z0?: number; tone: Tone; rings?: number; open?: boolean }) {
  const c = iso(cx, cy, z0)
  const rx = r * TWH
  const ry = rx / 2
  const topY = c.y - h
  const body = `M ${c.x - rx} ${topY} L ${c.x - rx} ${c.y} A ${rx} ${ry} 0 0 0 ${c.x + rx} ${c.y} L ${c.x + rx} ${topY} Z`
  return (
    <g className={`cyl tone-${tone}`}>
      <path className="f-r" d={body} />
      <path className="f-l" d={`M ${c.x - rx} ${topY} L ${c.x - rx} ${c.y} A ${rx} ${ry} 0 0 0 ${c.x} ${c.y + ry} L ${c.x} ${topY + ry} Z`} />
      {Array.from({ length: rings }, (_, i) => {
        const y = topY + ((i + 1) * h) / (rings + 1)
        return <path key={i} className="ink-line" d={`M ${c.x - rx} ${y} A ${rx} ${ry} 0 0 0 ${c.x + rx} ${y}`} fill="none" />
      })}
      <ellipse className={open ? 'f-hole' : 'f-t'} cx={c.x} cy={topY} rx={rx} ry={ry} />
    </g>
  )
}
const TWH = 38 // half tile width, for circle radii

function Quad({ p, className }: { p: Pt[]; className: string }) {
  return <polygon className={className} points={pts(p)} />
}

function Person({ cx, cy, tone, hood = false }: { cx: number; cy: number; tone: Tone; hood?: boolean }) {
  const base = iso(cx, cy)
  return (
    <g>
      <ellipse className={`disc tone-${tone}`} cx={base.x} cy={base.y} rx={24} ry={12} />
      <Cylinder cx={cx} cy={cy} r={0.34} h={34} z0={4} tone={tone} />
      <circle className="skin" cx={base.x} cy={base.y - 50} r={10.5} />
      {hood && <path className={`hood tone-${tone}`} d={`M ${base.x - 12} ${base.y - 46} Q ${base.x - 13} ${base.y - 64} ${base.x} ${base.y - 64} Q ${base.x + 13} ${base.y - 64} ${base.x + 12} ${base.y - 46}`} />}
    </g>
  )
}

function Screen({ cx, cy, w, h, z0, lines = 3 }: { cx: number; cy: number; w: number; h: number; z0: number; lines?: number }) {
  // A vertical panel on the back edge (constant gy), facing the viewer’s lower left.
  const x0 = cx - w / 2
  const x1 = cx + w / 2
  const y = cy - 0.25
  const quad = [iso(x0, y, z0), iso(x1, y, z0), iso(x1, y, z0 + h), iso(x0, y, z0 + h)]
  const inset = (t: number, z: number) => iso(x0 + w * t, y, z)
  return (
    <g>
      <Quad p={quad} className="bezel" />
      <Quad p={[inset(0.08, z0 + 4), inset(0.92, z0 + 4), inset(0.92, z0 + h - 4), inset(0.08, z0 + h - 4)]} className="glass" />
      {Array.from({ length: lines }, (_, i) => {
        const z = z0 + h - 9 - i * 6
        const a = inset(0.18, z)
        const b = inset(i === lines - 1 ? 0.55 : 0.8, z)
        return <line key={i} className="glass-line" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
      })}
    </g>
  )
}

export function IsoObject({ kind, gx, gy }: { kind: NodeKind; gx: number; gy: number }) {
  switch (kind) {
    case 'user':
      return <Person cx={gx} cy={gy} tone="teal" />
    case 'attacker':
      return <Person cx={gx} cy={gy} tone="coral" hood />
    case 'insider':
      return <Person cx={gx} cy={gy} tone="amber" />
    case 'browser':
    case 'device': {
      return (
        <g>
          <Prism cx={gx} cy={gy + 0.1} w={1.0} d={0.7} h={5} tone="sand" />
          <Screen cx={gx} cy={gy - 0.1} w={1.0} h={38} z0={5} />
        </g>
      )
    }
    case 'phone':
      return (
        <g>
          <Prism cx={gx} cy={gy} w={0.55} d={0.14} h={48} tone="slate" />
          <Screen cx={gx} cy={gy + 0.33} w={0.5} h={42} z0={3} lines={4} />
        </g>
      )
    case 'server':
      return (
        <g>
          {[0, 1, 2].map((i) => (
            <Prism key={i} cx={gx} cy={gy} w={0.9} d={0.9} h={15} z0={i * 16} tone="slate" />
          ))}
          {[0, 1, 2].map((i) => {
            const p = iso(gx + 0.45, gy + 0.15, i * 16 + 8)
            return <circle key={i} className="led" cx={p.x + 6} cy={p.y + 2} r={2} />
          })}
        </g>
      )
    case 'api':
    case 'proxy':
      return (
        <g>
          <Prism cx={gx - 0.38} cy={gy} w={0.24} d={0.6} h={44} tone={kind === 'api' ? 'blue' : 'sand'} />
          <Prism cx={gx + 0.38} cy={gy} w={0.24} d={0.6} h={44} tone={kind === 'api' ? 'blue' : 'sand'} />
          <Prism cx={gx} cy={gy} w={1.1} d={0.6} h={10} z0={44} tone={kind === 'api' ? 'blue' : 'sand'} />
        </g>
      )
    case 'db':
      return <Cylinder cx={gx} cy={gy} r={0.46} h={40} tone="blue" rings={2} />
    case 'storage':
      return <Cylinder cx={gx} cy={gy} r={0.52} h={26} tone="sand" open />
    case 'cache':
      return (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <Prism key={i} cx={gx + (i % 2) * 0.06} cy={gy} w={0.85} d={0.85} h={8} z0={i * 9} tone="amber" />
          ))}
        </g>
      )
    case 'file':
      return (
        <g>
          {[0, 1, 2].map((i) => (
            <Prism key={i} cx={gx + i * 0.05} cy={gy - i * 0.05} w={0.7} d={0.9} h={3} z0={i * 4} tone="sand" />
          ))}
        </g>
      )
    case 'mail': {
      const t = [iso(gx - 0.42, gy - 0.3, 8), iso(gx + 0.42, gy - 0.3, 8), iso(gx + 0.42, gy + 0.3, 8), iso(gx - 0.42, gy + 0.3, 8)]
      const m = iso(gx, gy, 8)
      return (
        <g>
          <Prism cx={gx} cy={gy} w={0.84} d={0.6} h={8} tone="sand" />
          <polyline className="ink-line" points={pts([t[0], m, t[1]])} fill="none" />
          <polyline className="ink-line" points={pts([t[3], m, t[2]])} fill="none" />
        </g>
      )
    }
    case 'network':
    case 'wifi': {
      const a = iso(gx - 0.3, gy - 0.2, 12)
      const b = iso(gx + 0.3, gy - 0.2, 12)
      return (
        <g>
          <Prism cx={gx} cy={gy} w={1.0} d={0.65} h={12} tone="slate" />
          <line className="ink-line" x1={a.x} y1={a.y} x2={a.x} y2={a.y - 22} />
          <line className="ink-line" x1={b.x} y1={b.y} x2={b.x} y2={b.y - 22} />
          {[0, 1, 2].map((i) => {
            const p = iso(gx + 0.5, gy + 0.05 + i * 0.12, 6)
            return <circle key={i} className="led" cx={p.x} cy={p.y} r={1.8} />
          })}
          {kind === 'wifi' &&
            [10, 17, 24].map((r) => {
              const c = iso(gx, gy, 46)
              return <path key={r} className="ink-line wave" d={`M ${c.x - r} ${c.y} Q ${c.x} ${c.y - r * 0.9} ${c.x + r} ${c.y}`} fill="none" />
            })}
        </g>
      )
    }
    case 'cloud': {
      const c = iso(gx, gy, 18)
      return (
        <g className="tone-blue">
          <ellipse className="disc tone-blue" cx={iso(gx, gy).x} cy={iso(gx, gy).y} rx={34} ry={17} />
          <path
            className="f-t cloud"
            d={`M ${c.x - 34} ${c.y + 8} a 14 14 0 0 1 8 -24 a 19 19 0 0 1 34 -6 a 15 15 0 0 1 24 16 a 10 10 0 0 1 2 14 Z`}
          />
        </g>
      )
    }
    case 'key': {
      const c = iso(gx, gy, 30)
      return (
        <g>
          <Prism cx={gx} cy={gy} w={0.7} d={0.7} h={16} tone="sand" />
          <g className="key" transform={`translate(${c.x - 10} ${c.y - 14})`}>
            <circle cx="6" cy="8" r="5.5" />
            <path d="M11 8h12m-4 0v5m-4-5v4" />
          </g>
        </g>
      )
    }
    case 'control': {
      const c = iso(gx, gy, 18)
      return (
        <g>
          <Prism cx={gx} cy={gy} w={0.8} d={0.8} h={12} tone="teal" />
          <path className="shield" d={`M ${c.x} ${c.y - 40} l 16 6 v 12 c 0 12 -8 19 -16 22 c -8 -3 -16 -10 -16 -22 v -12 z`} />
          <path className="shield-mark" d={`M ${c.x - 6} ${c.y - 20} l 4 5 l 9 -10`} fill="none" />
        </g>
      )
    }
    case 'log':
      return (
        <g>
          <Prism cx={gx} cy={gy + 0.15} w={0.5} d={0.4} h={10} tone="sand" />
          <Screen cx={gx} cy={gy} w={1.05} h={34} z0={12} lines={4} />
        </g>
      )
    case 'service':
      return (
        <g>
          <Prism cx={gx} cy={gy} w={0.9} d={0.9} h={30} tone="lilac" />
          <Gear at={iso(gx, gy, 30)} />
        </g>
      )
    case 'pipeline':
      return (
        <g>
          <Prism cx={gx} cy={gy} w={1.4} d={0.5} h={10} tone="slate" />
          <Prism cx={gx - 0.35} cy={gy} w={0.32} d={0.32} h={14} z0={10} tone="amber" />
          <Prism cx={gx + 0.3} cy={gy} w={0.32} d={0.32} h={14} z0={10} tone="sand" />
        </g>
      )
    case 'package': {
      const a = iso(gx - 0.35, gy, 30)
      const b = iso(gx + 0.35, gy, 30)
      return (
        <g>
          <Prism cx={gx} cy={gy} w={0.7} d={0.7} h={30} tone="amber" />
          <line className="ink-line" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
        </g>
      )
    }
    case 'model': {
      const pins = [-0.3, -0.1, 0.1, 0.3]
      return (
        <g>
          {pins.map((p) => {
            const a = iso(gx + 0.46, gy + p, 4)
            const b = iso(gx + 0.62, gy + p, 0)
            const c = iso(gx + p, gy + 0.46, 4)
            const d = iso(gx + p, gy + 0.62, 0)
            return (
              <g key={p}>
                <line className="ink-line" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
                <line className="ink-line" x1={c.x} y1={c.y} x2={d.x} y2={d.y} />
              </g>
            )
          })}
          <Prism cx={gx} cy={gy} w={0.92} d={0.92} h={12} tone="lilac" />
          <Prism cx={gx} cy={gy} w={0.5} d={0.5} h={4} z0={12} tone="slate" />
          {[
            [-0.12, -0.12],
            [0.12, -0.12],
            [0, 0.12],
          ].map(([dx, dy], i) => {
            const p = iso(gx + dx, gy + dy, 16)
            return <circle key={i} className="led" cx={p.x} cy={p.y} r={2} />
          })}
        </g>
      )
    }
    case 'plant': {
      const ch = iso(gx + 0.3, gy - 0.25, 0)
      return (
        <g>
          <Prism cx={gx - 0.1} cy={gy + 0.1} w={0.9} d={0.8} h={22} tone="sand" />
          <Cylinder cx={gx + 0.35} cy={gy - 0.3} r={0.14} h={54} tone="slate" />
          <circle className="steam" cx={ch.x} cy={ch.y - 64} r={6} />
        </g>
      )
    }
    case 'door':
      return (
        <g>
          <Prism cx={gx - 0.45} cy={gy} w={0.14} d={0.3} h={50} tone="slate" />
          <Prism cx={gx + 0.45} cy={gy} w={0.14} d={0.3} h={50} tone="slate" />
          <Prism cx={gx} cy={gy} w={1.04} d={0.3} h={8} z0={50} tone="slate" />
          <Quad p={[iso(gx - 0.38, gy + 0.12, 0), iso(gx + 0.1, gy + 0.45, 0), iso(gx + 0.1, gy + 0.45, 48), iso(gx - 0.38, gy + 0.12, 48)]} className="door-panel" />
        </g>
      )
    case 'directory':
      return (
        <g>
          <Prism cx={gx} cy={gy} w={0.75} d={0.75} h={52} tone="blue" />
          {[14, 26, 38].map((z) => {
            const a = iso(gx + 0.375, gy - 0.3, z)
            const b = iso(gx + 0.375, gy + 0.3, z)
            return <line key={z} className="ink-line" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
          })}
        </g>
      )
    default:
      return <Prism cx={gx} cy={gy} w={0.8} d={0.8} h={24} tone="sand" />
  }
}

function Gear({ at }: { at: Pt }) {
  return (
    <g className="gear" transform={`translate(${at.x} ${at.y}) scale(1 0.5)`}>
      <circle r="9" />
      <circle r="3.5" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <rect key={a} x="-2" y="-13" width="4" height="5" transform={`rotate(${a})`} />
      ))}
    </g>
  )
}

/** Ground platform for a zone, with an optional hatch for untrusted space. */
export function Platform({ gx, gy, w, d, untrusted }: { gx: number; gy: number; w: number; d: number; untrusted: boolean }) {
  const h = 7
  const top = [iso(gx, gy, h), iso(gx + w, gy, h), iso(gx + w, gy + d, h), iso(gx, gy + d, h)]
  const right = [iso(gx + w, gy, 0), iso(gx + w, gy + d, 0), iso(gx + w, gy + d, h), iso(gx + w, gy, h)]
  const left = [iso(gx, gy + d, 0), iso(gx + w, gy + d, 0), iso(gx + w, gy + d, h), iso(gx, gy + d, h)]
  return (
    <g className={`platform ${untrusted ? 'is-untrusted' : ''}`}>
      <polygon className="pl-l" points={pts(left)} />
      <polygon className="pl-r" points={pts(right)} />
      <polygon className="pl-t" points={pts(top)} />
      {untrusted && <polygon className="pl-hatch" points={pts(top)} />}
    </g>
  )
}
