import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { PHASE_LABEL, type Lesson, type Message, type Step, type VizNode } from '../content/schema'
import { cameraFor, computeIso, fit, focusIds, sceneRatio, ground, type Box } from '../engine/iso'
import { useReducedMotion } from '../lib/store'
import { IconArrowLeft, IconArrowRight, IconBell, IconExpand, IconEye, IconLock, IconPause, IconPlay, IconPulse, IconRestart, IconShrink } from './Icons'
import { SheetFooter } from './SheetFooter'
import { Scene, stepDuration, tone } from './SceneView'

type Mode = 'attack' | 'defense'
type View = 'scene' | 'sequence'

const SPEEDS = [0.5, 0.75, 1, 1.5, 2]

const PHASE_KIND: Record<Step['phase'], { label: string; tone: string }> = {
  setup: { label: 'Setup', tone: 'neutral' },
  precondition: { label: 'Weak spot', tone: 'amber' },
  action: { label: 'Attack', tone: 'coral' },
  flow: { label: 'Data flow', tone: 'blue' },
  failure: { label: 'Failure', tone: 'coral' },
  impact: { label: 'Impact', tone: 'coral' },
  detect: { label: 'Defender view', tone: 'amber' },
  control: { label: 'Control', tone: 'teal' },
  outcome: { label: 'Outcome', tone: 'teal' },
}

const dwell = (s: Step) => Math.max(3200, 1400 + s.caption.length * 38)

export function Player({
  lesson,
  onProgress,
  head,
  goals,
  children,
}: {
  lesson: Lesson
  onProgress?: (p: { attackDone: boolean; defenseSeen: boolean }) => void
  head?: React.ReactNode
  goals?: React.ReactNode
  children?: React.ReactNode
}) {
  const viz = lesson.viz
  const reduced = useReducedMotion()
  const [mode, setMode] = useState<Mode>('attack')
  const [view, setView] = useState<View>('scene')
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [announce, setAnnounce] = useState('')
  // When the current step's animation started, and when the scene last
  // dropped in. Null means draw the final state without motion.
  const [stamp, setStamp] = useState<number | null>(() => (reduced || typeof performance === 'undefined' ? null : performance.now()))
  const [intro, setIntro] = useState<number | null>(() => (reduced || typeof performance === 'undefined' ? null : performance.now()))
  const [camFrom, setCamFrom] = useState<Box | null>(null)
  const [stageRatio, setStageRatio] = useState<number | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const ids = useId()
  const seen = useRef({ attackDone: false, defenseSeen: false })

  const layout = useMemo(() => computeIso(viz), [viz])
  const steps = mode === 'attack' ? viz.attack : viz.defense
  const step = steps[Math.min(index, steps.length - 1)]
  const nodes = useMemo(() => viz.nodes.filter((n) => !n.only || (n.only === 'attack') === (mode === 'attack')), [viz.nodes, mode])
  const ratio = useMemo(() => sceneRatio(layout, true), [layout])
  // Frame the camera to the stage's real shape, so the scene uses all of it.
  const camRatio = stageRatio ?? ratio
  const target = useMemo(() => cameraFor(layout, step, camRatio), [layout, step, camRatio])

  useEffect(() => {
    const el = stageRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => {
      const svg = el.querySelector('svg.scene')
      const box = (svg ?? el).getBoundingClientRect()
      if (box.width > 40 && box.height > 40) {
        const r = box.width / box.height
        setStageRatio((prev) => (prev !== null && Math.abs(prev - r) < 0.01 ? prev : r))
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // On narrow screens the stage scrolls sideways: bring this step's parts into view.
  useEffect(() => {
    const el = stageRef.current
    if (!el || el.scrollWidth <= el.clientWidth + 4) return
    const pts = focusIds(step).map((id) => layout.nodes[id]).filter(Boolean).map((p) => ground(p).x)
    if (!pts.length) return
    const mid = (Math.min(...pts) + Math.max(...pts)) / 2
    const left = ((mid - target.x) / target.w) * el.scrollWidth - el.clientWidth / 2
    el.scrollTo({ left: Math.max(0, left), behavior: reduced ? 'auto' : 'smooth' })
  }, [step, layout, target, reduced])

  useEffect(() => {
    if (mode === 'attack' && index === steps.length - 1) seen.current.attackDone = true
    if (mode === 'defense') seen.current.defenseSeen = true
    onProgress?.({ ...seen.current })
  }, [mode, index, steps.length, onProgress])

  const begin = useCallback(() => {
    setCamFrom(target)
    setStamp(reduced ? null : performance.now())
  }, [reduced, target])

  const goTo = useCallback(
    (i: number, announceIt = true) => {
      const c = Math.max(0, Math.min(steps.length - 1, i))
      setIndex(c)
      begin()
      if (announceIt) {
        const s = steps[c]
        setAnnounce(`Step ${c + 1} of ${steps.length}. ${PHASE_KIND[s.phase].label}. ${s.caption}`)
      }
    },
    [steps, begin],
  )

  // Autoplay: wait for the step's motion to finish, then give time to read.
  const visibleIds = useMemo(() => new Set(nodes.map((n) => n.id)), [nodes])
  useEffect(() => {
    if (!playing) return
    const total = ((reduced ? 0 : stepDuration(layout, step, visibleIds)) + dwell(step)) / speed
    const spent = stamp === null ? 0 : performance.now() - stamp
    const id = window.setTimeout(
      () => {
        if (index < steps.length - 1) goTo(index + 1)
        else {
          setPlaying(false)
          setAnnounce(mode === 'attack' ? 'Attack sequence complete. Switch to the defended design to compare.' : 'Defended sequence complete.')
        }
      },
      Math.max(200, total - spent),
    )
    return () => window.clearTimeout(id)
  }, [playing, stamp, step, speed, reduced, layout, visibleIds, index, steps.length, goTo, mode])

  const switchMode = (m: Mode) => {
    if (m === mode) return
    setMode(m)
    setIndex(0)
    setPlaying(false)
    setCamFrom(target)
    const t = reduced ? null : performance.now()
    setStamp(t)
    setIntro(t)
    const first = (m === 'attack' ? viz.attack : viz.defense)[0]
    setAnnounce(`${m === 'attack' ? 'Vulnerable design' : 'Defended design'}. Step 1. ${first.caption}`)
  }

  const togglePlay = () => {
    if (playing) {
      setPlaying(false)
      setAnnounce('Paused.')
      return
    }
    if (index >= steps.length - 1) goTo(0)
    else begin()
    setPlaying(true)
    setAnnounce('Playing.')
  }

  const onKey = (e: React.KeyboardEvent) => {
    const k = e.key
    if (k === 'ArrowRight' || k === 'ArrowLeft') {
      e.preventDefault()
      setPlaying(false)
      goTo(index + (k === 'ArrowRight' ? 1 : -1))
    } else if (k === 'Home' || k === 'End') {
      e.preventDefault()
      setPlaying(false)
      goTo(k === 'Home' ? 0 : steps.length - 1)
    } else if (k === ' ' || k === 'k') {
      e.preventDefault()
      togglePlay()
    } else if (k === 'r' || k === 'R') {
      e.preventDefault()
      setPlaying(false)
      goTo(index)
    }
  }

  // Accumulated state up to the current step.
  const acc = useMemo(() => {
    const cia = new Set<string>()
    let alerts = 0
    let hostile = 0
    let blocked = 0
    const bad = new Set<string>()
    const good = new Set<string>()
    steps.slice(0, index + 1).forEach((s) => {
      s.cia.forEach((c) => cia.add(c))
      if (s.log) alerts++
      s.messages.forEach((m) => {
        if (m.hostile && !m.blocked) hostile++
        if (m.blocked) blocked++
      })
      s.bad.forEach((b) => bad.add(b))
      s.good.forEach((g) => {
        good.add(g)
        bad.delete(g)
      })
    })
    return { cia, alerts, hostile, blocked, bad, good }
  }, [steps, index])

  const nextStep = steps[index + 1]
  const kind = PHASE_KIND[step.phase]
  const nodeName = (id: string) => viz.nodes.find((n) => n.id === id)?.label ?? id

  const stageCardRef = useRef<HTMLElement>(null)
  const [fullscreen, setFullscreen] = useState(false)
  useEffect(() => {
    const on = () => setFullscreen(document.fullscreenElement === stageCardRef.current && !!stageCardRef.current)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])
  const canFullscreen = typeof document !== 'undefined' && !!document.fullscreenEnabled
  const toggleFullscreen = () => {
    const el = stageCardRef.current
    if (!el) return
    if (document.fullscreenElement) void document.exitFullscreen()
    else void el.requestFullscreen?.().catch(() => undefined)
  }

  const statIcon = { C: <IconEye />, I: <IconLock />, A: <IconPulse /> } as const
  const back = () => (setPlaying(false), goTo(index - 1))
  const forward = () => (setPlaying(false), goTo(index + 1))
  const navButtons = (where: 'guide' | 'bar') => (
    <>
      <button type="button" className="btn btn-back" onClick={back} disabled={index === 0}>
        <IconArrowLeft /> Back
      </button>
      {nextStep ? (
        <button type="button" className="btn btn-next" onClick={forward} aria-label={`Next step: ${PHASE_KIND[nextStep.phase].label}`}>
          <span>Next: {PHASE_KIND[nextStep.phase].label}</span> <IconArrowRight />
        </button>
      ) : mode === 'attack' ? (
        <button type="button" className="btn btn-next is-defend" onClick={() => switchMode('defense')} data-where={where}>
          <span>See the defense</span> <IconArrowRight />
        </button>
      ) : (
        <button type="button" className="btn btn-next is-quiet" onClick={() => switchMode('attack')}>
          <span>Replay the attack</span> <IconRestart />
        </button>
      )}
    </>
  )

  return (
    <>
      <div className="sheet">
        <div className="fold">
          {head}
          <section className="card stage-card" ref={stageCardRef} aria-labelledby={`${ids}-h`} style={{ '--scene-ratio': String(ratio) } as React.CSSProperties}>
            <h2 id={`${ids}-h`} className="visually-hidden">
              Interactive model: {mode === 'attack' ? 'how the attack works' : 'how the defense changes it'}
            </h2>
            <div className="stage-top">
              <div className="hud" role="list" aria-label="State of the system so far">
                {(['C', 'I', 'A'] as const).map((c) => {
                  const name = c === 'C' ? 'Confidentiality' : c === 'I' ? 'Integrity' : 'Availability'
                  const hit = acc.cia.has(c)
                  const value = mode === 'defense' ? (hit ? 'protected' : 'intact') : hit ? 'broken' : 'intact'
                  return (
                    <div key={c} role="listitem" className={`hud-stat ${mode === 'attack' && hit ? 'is-bad' : ''} ${mode === 'defense' && hit ? 'is-good' : ''}`}>
                      <span className="hud-k">
                        {statIcon[c]} {name}
                      </span>
                      <span className="hud-v">{value}</span>
                    </div>
                  )
                })}
                <div role="listitem" className={`hud-stat ${mode === 'attack' && acc.alerts ? 'is-obs' : ''} ${mode === 'defense' && acc.blocked ? 'is-good' : ''}`}>
                  <span className="hud-k">
                    <IconBell /> {mode === 'attack' ? 'Defender alerts' : 'Blocked'}
                  </span>
                  <span className="hud-v">{mode === 'attack' ? acc.alerts : acc.blocked}</span>
                </div>
              </div>
              <div className="stage-tools">
                <div className="seg" role="group" aria-label="Design">
                  <button type="button" aria-pressed={mode === 'attack'} onClick={() => switchMode('attack')}>
                    <span className="dot coral" aria-hidden="true" /> Vulnerable design
                  </button>
                  <button type="button" aria-pressed={mode === 'defense'} onClick={() => switchMode('defense')}>
                    <span className="dot teal" aria-hidden="true" /> Defended design
                  </button>
                </div>
                <div className="seg" role="group" aria-label="View">
                  <button type="button" aria-pressed={view === 'scene'} onClick={() => setView('scene')}>
                    Scene
                  </button>
                  <button type="button" aria-pressed={view === 'sequence'} onClick={() => setView('sequence')}>
                    Sequence
                  </button>
                </div>
              </div>
            </div>

            <div
              className={`stage is-${view}`}
              ref={stageRef}
              tabIndex={0}
              onKeyDown={onKey}
              aria-label="Diagram. Left and right arrows step, Space plays or pauses, R replays the step."
              aria-describedby={`${ids}-desc`}
            >
              {view === 'scene' ? (
                <Scene layout={layout} nodes={nodes} step={step} stamp={stamp} intro={intro} speed={speed} from={camFrom ? fit(camFrom, camRatio) : null} target={target} bad={acc.bad} good={acc.good} titleId={`${ids}-t`} title={lesson.title} />
              ) : (
                <Sequence nodes={nodes} steps={steps} index={index} />
              )}
              <p id={`${ids}-desc`} className="visually-hidden">
                {viz.zones.map((z) => `${z.label}${z.untrusted ? ' (untrusted)' : ''}: ${nodes.filter((n) => n.zone === viz.zones.indexOf(z)).map((n) => n.label).join(', ')}`).join('. ')}
              </p>
            </div>

            <div className="stage-foot">
              <ul className="legend" aria-label="Legend">
                <li>
                  <span className="lg pkt-normal" aria-hidden="true" /> data
                </li>
                <li>
                  <span className="lg pkt-hostile" aria-hidden="true" /> attacker input
                </li>
                <li>
                  <span className="lg pkt-safe" aria-hidden="true" /> checked or blocked
                </li>
                <li>
                  <span className="lg zone-untrusted" aria-hidden="true" /> untrusted zone
                </li>
              </ul>
              <div className="mini-controls">
                <label className="speed">
                  <span className="visually-hidden">Playback speed</span>
                  <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
                    {SPEEDS.map((s) => (
                      <option key={s} value={s}>
                        {s}×
                      </option>
                    ))}
                  </select>
                </label>
                <button type="button" className="tool-btn" onClick={() => (setPlaying(false), goTo(index))} aria-label="Replay step">
                  <IconRestart />
                </button>
                <button type="button" className="tool-btn is-primary" onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
                  {playing ? <IconPause /> : <IconPlay />}
                </button>
                {canFullscreen && (
                  <button type="button" className="tool-btn" onClick={toggleFullscreen} aria-label={fullscreen ? 'Exit full screen' : 'Full screen'}>
                    {fullscreen ? <IconShrink /> : <IconExpand />}
                  </button>
                )}
              </div>
            </div>
          </section>

          <section className="card timeline" aria-label={mode === 'attack' ? 'Attack sequence' : 'Defended sequence'}>
            <div className="timeline-head">
              <span className="eyebrow">{mode === 'attack' ? 'Attack sequence' : 'Defended sequence'}</span>
              <span className="muted">
                Step {index + 1} of {steps.length}
              </span>
            </div>
            <ol className="rail">
              {steps.map((s, i) => (
                <li key={i} className={`${i < index ? 'done' : ''} ${i === index ? 'current' : ''}`}>
                  <button type="button" onClick={() => (setPlaying(false), goTo(i))} aria-current={i === index ? 'step' : undefined} aria-label={`Step ${i + 1}: ${PHASE_KIND[s.phase].label}`}>
                    {i + 1}
                  </button>
                  <span className="rail-label" aria-hidden="true">
                    {PHASE_KIND[s.phase].label}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <EventLog steps={steps} index={index} nodeName={nodeName} mode={mode} />

        <details className="card transcript">
          <summary>Assumptions and text version of both sequences</summary>
          <p>
            <strong>Assumptions.</strong> {viz.assume} Everything shown is fictional. Nothing here sends traffic or runs attack code.
          </p>
          {(['attack', 'defense'] as const).map((m) => (
            <div key={m}>
              <h3>{m === 'attack' ? 'Vulnerable design' : 'Defended design'}</h3>
              <ol>
                {(m === 'attack' ? viz.attack : viz.defense).map((s, i) => (
                  <li key={i}>
                    <strong>{PHASE_KIND[s.phase].label}.</strong> {s.caption}{' '}
                    {s.messages.map((msg) => `${nodeName(msg.from)} to ${nodeName(msg.to)}: ${msg.label}${msg.hostile ? ' (attacker-controlled)' : ''}${msg.blocked ? ' (blocked)' : ''}.`).join(' ')}
                    {s.log ? ` Defender sees: ${s.log}` : ''}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </details>

        {children}
        <SheetFooter />
      </div>

      <div className="rail-col">
        <section className="card guide" aria-labelledby={`${ids}-g`}>
          <div className="guide-top">
            <span className="guide-n">
              Step {index + 1} / {steps.length}
            </span>
            <span className={`kind tone-${kind.tone}`}>{kind.label}</span>
          </div>
          <div className="guide-body" tabIndex={0} aria-label="Step explanation">
            <h2 className="guide-title" id={`${ids}-g`}>
              {PHASE_LABEL[step.phase]}
            </h2>
            <p className="guide-caption">{step.caption}</p>
            {step.messages.length > 0 && (
              <>
                <p className="guide-sub">What moves</p>
                <ul className="pkt-cards">
                  {step.messages.map((m, i) => (
                    <li key={i} className={`pkt-card ${m.hostile ? 'is-hostile' : ''} ${m.blocked || m.safe ? 'is-safe' : ''}`}>
                      <span className="pkt-tag">{m.blocked ? 'Blocked' : m.hostile ? 'Attacker input' : m.safe ? 'Allowed' : 'Message'}</span>
                      <span className="pkt-route">
                        {nodeName(m.from)} <span aria-hidden="true">→</span>
                        <span className="visually-hidden"> to </span> {nodeName(m.to)}
                      </span>
                      <span className="pkt-label">{m.label}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {step.facts.length > 0 && (
              <>
                <p className="guide-sub">In real systems</p>
                <dl className="facts">
                  {step.facts.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
            {step.log && (
              <div className="callout obs">
                <span className="callout-k">Defender sees</span>
                <code>{step.log}</code>
              </div>
            )}
          </div>
          <div className="guide-nav">{navButtons('guide')}</div>
          <p className="kbd-hint" aria-hidden="true">
            <kbd>←</kbd>
            <kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> play
          </p>
        </section>
        {goals}
      </div>

      <div className="mobile-bar">{navButtons('bar')}</div>

      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {announce}
      </div>
    </>
  )
}

function Sequence({ nodes, steps, index }: { nodes: VizNode[]; steps: Step[]; index: number }) {
  const used = nodes.filter((n) => steps.some((s) => s.messages.some((m) => m.from === n.id || m.to === n.id)))
  const lanes = used.length ? used : nodes
  const laneW = 170
  const rowH = 46
  const rows = steps.flatMap((s, si) => (s.messages.length ? s.messages.map((m) => ({ s, si, m })) : [{ s, si, m: undefined as Message | undefined }]))
  const W = Math.max(640, lanes.length * laneW)
  const H = 70 + rows.length * rowH + 20
  const x = (id: string) => 80 + lanes.findIndex((n) => n.id === id) * ((W - 120) / Math.max(1, lanes.length - 1 || 1))
  return (
    <svg className="sequence" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Sequence diagram of the messages in each step">
      {lanes.map((n) => (
        <g key={n.id}>
          <text className="lane-label" x={x(n.id)} y={24} textAnchor="middle">
            {n.label.length > 22 ? n.label.slice(0, 21) + '…' : n.label}
          </text>
          <line className="lane" x1={x(n.id)} y1={36} x2={x(n.id)} y2={H - 10} />
        </g>
      ))}
      {rows.map(({ s, si, m }, r) => {
        const y = 66 + r * rowH
        const state = si < index ? 'past' : si === index ? 'now' : 'future'
        return (
          <g key={r} className={`seq-row ${state}`}>
            <text className="seq-step" x={8} y={y + 4}>
              {si + 1}
            </text>
            {m ? (
              <>
                <line className={`seq-arrow ${tone(m)}`} x1={x(m.from)} y1={y} x2={m.blocked ? (x(m.from) + x(m.to)) / 2 : x(m.to)} y2={y} markerEnd={m.blocked ? undefined : `url(#arrow-${tone(m)})`} />
                {m.blocked && (
                  <path className="seq-x" d={`M${(x(m.from) + x(m.to)) / 2 - 5} ${y - 5} l10 10 m0 -10 l-10 10`} />
                )}
                <text className="seq-label" x={(x(m.from) + x(m.to)) / 2} y={y - 8} textAnchor="middle">
                  {m.label.length > 34 ? m.label.slice(0, 33) + '…' : m.label}
                </text>
              </>
            ) : (
              <text className="seq-note" x={x(lanes[0].id)} y={y + 4}>
                {PHASE_KIND[s.phase].label}: no message, state only
              </text>
            )}
          </g>
        )
      })}
      <defs>
        {(['normal', 'hostile', 'safe'] as const).map((t) => (
          <marker key={t} id={`arrow-${t}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" className={`mk ${t}`} />
          </marker>
        ))}
      </defs>
    </svg>
  )
}

function EventLog({ steps, index, nodeName, mode }: { steps: Step[]; index: number; nodeName: (id: string) => string; mode: Mode }) {
  const rows = steps.slice(0, index + 1).flatMap((s, si) => [
    ...s.messages.map((m) => ({ si, kind: m.blocked ? 'Blocked' : m.hostile ? 'Attacker' : 'Message', from: nodeName(m.from), to: nodeName(m.to), what: m.label, cls: tone(m) })),
    ...(s.log ? [{ si, kind: 'Alert', from: 'Monitoring', to: 'Defender', what: s.log, cls: 'obs' }] : []),
  ])
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (el) el.scrollTop = el.scrollHeight
  }, [rows.length])
  return (
    <section className="card log-card" aria-label="Event log">
      <div className="log-head">
        <h3 className="eyebrow">Event log</h3>
        <ul className="legend small" aria-hidden="true">
          <li>
            <span className="lg pkt-normal" /> message
          </li>
          <li>
            <span className="lg pkt-hostile" /> attacker
          </li>
          <li>
            <span className="lg pkt-safe" /> blocked
          </li>
          <li>
            <span className="lg obs" /> alert
          </li>
        </ul>
      </div>
      <div className="log-scroll" ref={ref} tabIndex={0} aria-label={`Event log for the ${mode === 'attack' ? 'vulnerable' : 'defended'} design`}>
        <table>
          <thead>
            <tr>
              <th scope="col">No.</th>
              <th scope="col">Step</th>
              <th scope="col">Type</th>
              <th scope="col">From</th>
              <th scope="col">To</th>
              <th scope="col">What</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="muted">
                  Nothing on the wire yet.
                </td>
              </tr>
            ) : (
              rows.map((r, i) => (
                <tr key={i} className={`${r.cls} ${r.si === index ? 'is-new' : ''}`}>
                  <td>
                    <span className={`no ${r.cls}`}>{i + 1}</span>
                  </td>
                  <td>{r.si + 1}</td>
                  <td>{r.kind}</td>
                  <td>{r.from}</td>
                  <td>{r.to}</td>
                  <td className="what">{r.what}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
