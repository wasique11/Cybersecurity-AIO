/**
 * Content schema for Cybersecurity-AIO.
 *
 * Lessons are authored with a compact, typed format (see `LessonInput`) and
 * normalised by `defineLesson` into the richer `Lesson` shape used by the UI.
 * Runtime validation lives in `validate.ts` and runs in the test suite, so a
 * missing field, unknown source, or broken visual reference fails the build.
 */

export type Level = 'Foundation' | 'Core' | 'Intermediate' | 'Advanced'

export type CategoryId =
  | 'foundations'
  | 'identity'
  | 'human'
  | 'web'
  | 'network'
  | 'wireless'
  | 'malware'
  | 'cloud'
  | 'supply'
  | 'ai'
  | 'modern'

export type NodeKind =
  | 'user'
  | 'attacker'
  | 'insider'
  | 'browser'
  | 'server'
  | 'api'
  | 'db'
  | 'file'
  | 'control'
  | 'log'
  | 'cache'
  | 'proxy'
  | 'cloud'
  | 'device'
  | 'network'
  | 'mail'
  | 'phone'
  | 'service'
  | 'pipeline'
  | 'package'
  | 'wifi'
  | 'model'
  | 'plant'
  | 'door'
  | 'storage'
  | 'key'
  | 'directory'

/** Attack sequence phases. Defense sequences reuse some of these plus `control` and `outcome`. */
export type Phase =
  | 'setup'
  | 'precondition'
  | 'action'
  | 'flow'
  | 'failure'
  | 'impact'
  | 'detect'
  | 'control'
  | 'outcome'

export const PHASE_LABEL: Record<Phase, string> = {
  setup: 'Environment',
  precondition: 'Precondition',
  action: 'Attacker action',
  flow: 'Data flow',
  failure: 'Failure',
  impact: 'Impact',
  detect: 'Defender view',
  control: 'Control',
  outcome: 'Outcome',
}

export type Cia = 'C' | 'I' | 'A'

export interface StepOpts {
  /** Messages: "from>to:label". Prefix label with "!" for attacker-controlled. Suffix " #x" when blocked, " #ok" when verified safe. */
  m?: string[]
  /** Space-separated node ids to highlight. */
  hot?: string
  /** Space-separated node ids shown as compromised or failing. */
  bad?: string
  /** Space-separated node ids shown as actively protecting. */
  good?: string
  /** A defender-visible log line or warning sign. */
  log?: string
  /** Security properties affected at this step. */
  cia?: string
  /** Concrete details shown beside the step, "Key=Value; Key=Value". Values are fictional and non-operational. */
  kv?: string
}

export type StepInput = [Phase, string] | [Phase, string, StepOpts]

export interface VizInput {
  /** Zones, left to right, separated by "|". "Label: id id". Prefix label with "~" for an untrusted zone. */
  zones: string
  /** Nodes separated by ";". "id=Label:kind". Suffix kind with "?" for defense-only nodes, "!" for attack-only nodes. */
  nodes: string
  /** Simplifications and assumptions stated to the learner. */
  assume: string
  attack: StepInput[]
  defense: StepInput[]
}

export type QuizInput = [question: string, options: string[], answer: number, why: string]

export interface LessonInput {
  slug: string
  title: string
  cat: CategoryId
  /** Optional sidebar sub-group within a category. */
  group?: string
  level: Level
  /** Alternative names used by search. */
  aka?: string[]
  /** Short prerequisite reminder. */
  prereq: string
  /** Lesson slugs a learner should know first. */
  needs?: string[]
  /** Plain-language definition. One or two short paragraphs separated by a blank line. */
  def: string
  /** Fictional, realistic scenario. */
  scenario: string
  /** Conditions that make the weakness exploitable, variations, and limits. */
  conditions: string[]
  /** How this lesson relates to others: [slug, explanation]. */
  relations?: [string, string][]
  /** Defender observations, logs, warning signs. */
  observe: string[]
  /** Prevention and mitigation guidance. */
  prevent: string[]
  /** Response steps when it happens anyway. */
  respond?: string[]
  myth: [misconception: string, correction: string]
  quiz: QuizInput[]
  /** Source ids from the registry. */
  src: string[]
  viz: VizInput
}

export interface VizNode {
  id: string
  label: string
  kind: NodeKind
  zone: number
  only?: 'attack' | 'defense'
}

export interface VizZone {
  label: string
  untrusted: boolean
  ids: string[]
}

export interface Message {
  from: string
  to: string
  label: string
  hostile: boolean
  blocked: boolean
  safe: boolean
}

export interface Step {
  phase: Phase
  caption: string
  messages: Message[]
  hot: string[]
  bad: string[]
  good: string[]
  log?: string
  cia: Cia[]
  facts: [string, string][]
}

export interface Viz {
  zones: VizZone[]
  nodes: VizNode[]
  assume: string
  attack: Step[]
  defense: Step[]
}

export interface QuizItem {
  question: string
  options: string[]
  answer: number
  why: string
}

export interface Lesson {
  slug: string
  title: string
  category: CategoryId
  group?: string
  level: Level
  aka: string[]
  prereq: string
  needs: string[]
  definition: string[]
  scenario: string
  conditions: string[]
  relations: { slug: string; note: string }[]
  observe: string[]
  prevent: string[]
  respond: string[]
  myth: { claim: string; correction: string }
  quiz: QuizItem[]
  sources: string[]
  viz: Viz
}

export interface Source {
  id: string
  title: string
  publisher: string
  url: string
  /** Version or edition, when the source is versioned. */
  version?: string
  /** Whether this is a primary or standards source, as opposed to an educational secondary source. */
  primary: boolean
  /** ISO date when the link and version were checked. */
  reviewed: string
}

export interface Category {
  id: CategoryId
  title: string
  short: string
  intro: string
  goals: string[]
  consequences: string[]
  prevent: string[]
  detect: string[]
  respond: string[]
  groups?: string[]
}

const parseIds = (s?: string) => (s ? s.trim().split(/\s+/).filter(Boolean) : [])

export function parseMessage(raw: string): Message {
  const arrow = raw.indexOf('>')
  const colon = raw.indexOf(':', arrow)
  if (arrow < 1 || colon < 0) throw new Error(`Bad message "${raw}"`)
  const from = raw.slice(0, arrow).trim()
  const to = raw.slice(arrow + 1, colon).trim()
  let label = raw.slice(colon + 1).trim()
  let blocked = false
  let safe = false
  if (label.endsWith('#x')) {
    blocked = true
    label = label.slice(0, -2).trim()
  } else if (label.endsWith('#ok')) {
    safe = true
    label = label.slice(0, -3).trim()
  }
  const hostile = label.startsWith('!')
  if (hostile) label = label.slice(1).trim()
  return { from, to, label, hostile, blocked, safe }
}

function parseStep([phase, caption, opts]: StepInput): Step {
  const o = opts ?? {}
  return {
    phase,
    caption,
    messages: (o.m ?? []).map(parseMessage),
    hot: parseIds(o.hot),
    bad: parseIds(o.bad),
    good: parseIds(o.good),
    log: o.log,
    cia: (o.cia ?? '').split('').filter((c): c is Cia => c === 'C' || c === 'I' || c === 'A'),
    facts: (o.kv ?? '')
      .split(';')
      .map((f) => f.trim())
      .filter(Boolean)
      .map((f) => {
        const i = f.indexOf('=')
        return [f.slice(0, i).trim(), f.slice(i + 1).trim()] as [string, string]
      }),
  }
}

export function parseViz(v: VizInput): Viz {
  const zones: VizZone[] = v.zones.split('|').map((z) => {
    const [rawLabel, ids = ''] = z.split(':')
    const label = rawLabel.trim()
    const untrusted = label.startsWith('~')
    return { label: untrusted ? label.slice(1).trim() : label, untrusted, ids: parseIds(ids) }
  })
  const nodes: VizNode[] = v.nodes
    .split(';')
    .map((n) => n.trim())
    .filter(Boolean)
    .map((n) => {
      const eq = n.indexOf('=')
      const lastColon = n.lastIndexOf(':')
      const id = n.slice(0, eq).trim()
      const label = n.slice(eq + 1, lastColon).trim()
      let kind = n.slice(lastColon + 1).trim()
      let only: VizNode['only']
      if (kind.endsWith('?')) {
        only = 'defense'
        kind = kind.slice(0, -1)
      } else if (kind.endsWith('!')) {
        only = 'attack'
        kind = kind.slice(0, -1)
      }
      const zone = zones.findIndex((z) => z.ids.includes(id))
      return { id, label, kind: kind as NodeKind, zone, only }
    })
  const attack = v.attack.map(parseStep)
  const defense = v.defense.map(parseStep)
  // Nodes not listed in any zone (usually defense-only controls) are placed
  // next to the first trusted node they exchange messages with, otherwise in
  // the first trusted zone.
  const firstTrusted = Math.max(0, zones.findIndex((z) => !z.untrusted))
  for (const n of nodes) {
    if (n.zone >= 0) continue
    let zone = -1
    for (const st of [...attack, ...defense]) {
      for (const m of st.messages) {
        const other = m.from === n.id ? m.to : m.to === n.id ? m.from : undefined
        const oz = other ? nodes.find((x) => x.id === other)?.zone ?? -1 : -1
        if (oz >= 0 && !zones[oz].untrusted) {
          zone = oz
          break
        }
      }
      if (zone >= 0) break
    }
    n.zone = zone >= 0 ? zone : firstTrusted
  }
  return {
    zones,
    nodes,
    assume: v.assume,
    attack,
    defense,
  }
}

export function defineLesson(input: LessonInput): Lesson {
  return {
    slug: input.slug,
    title: input.title,
    category: input.cat,
    group: input.group,
    level: input.level,
    aka: input.aka ?? [],
    prereq: input.prereq,
    needs: input.needs ?? [],
    definition: input.def.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
    scenario: input.scenario,
    conditions: input.conditions,
    relations: (input.relations ?? []).map(([slug, note]) => ({ slug, note })),
    observe: input.observe,
    prevent: input.prevent,
    respond: input.respond ?? [],
    myth: { claim: input.myth[0], correction: input.myth[1] },
    quiz: input.quiz.map(([question, options, answer, why]) => ({ question, options, answer, why })),
    sources: input.src,
    viz: parseViz(input.viz),
  }
}
