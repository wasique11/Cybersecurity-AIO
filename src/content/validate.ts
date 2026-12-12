import type { Category, Lesson, Phase, Source } from './schema'

/**
 * Runtime validation of curriculum data. Returns a list of human-readable
 * problems. The test suite fails if any are found, so missing fields, unknown
 * sources, broken references, or incomplete visual sequences are caught
 * before a build ships.
 */
const ATTACK_REQUIRED: Phase[] = ['setup', 'precondition', 'action', 'detect']
const DEFENSE_REQUIRED: Phase[] = ['control', 'outcome']

const EM_DASH = '—'

function allText(l: Lesson): string[] {
  const v = l.viz
  return [
    l.title,
    l.prereq,
    ...l.aka,
    ...l.definition,
    l.scenario,
    ...l.conditions,
    ...l.relations.map((r) => r.note),
    ...l.observe,
    ...l.prevent,
    ...l.respond,
    l.myth.claim,
    l.myth.correction,
    ...l.quiz.flatMap((q) => [q.question, q.why, ...q.options]),
    v.assume,
    ...v.zones.map((z) => z.label),
    ...v.nodes.map((n) => n.label),
    ...[...v.attack, ...v.defense].flatMap((s) => [s.caption, s.log ?? '', ...s.messages.map((m) => m.label), ...s.facts.flat()]),
  ]
}

export function validateCurriculum(lessons: Lesson[], categories: Category[], sources: Record<string, Source>): string[] {
  const problems: string[] = []
  const slugs = new Set<string>()
  const catIds = new Set(categories.map((c) => c.id))
  const captionOwner = new Map<string, string>()

  for (const l of lessons) {
    const p = (msg: string) => problems.push(`${l.slug}: ${msg}`)
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(l.slug)) p('slug must be kebab-case')
    if (slugs.has(l.slug)) p('duplicate slug')
    slugs.add(l.slug)
    if (!catIds.has(l.category)) p(`unknown category ${l.category}`)
    const cat = categories.find((c) => c.id === l.category)
    if (cat?.groups && (!l.group || !cat.groups.includes(l.group))) p(`group "${l.group}" not declared in category`)

    if (!l.title.trim()) p('missing title')
    if (!l.prereq.trim()) p('missing prerequisite reminder')
    if (l.definition.length === 0 || l.definition.some((d) => d.length < 40)) p('definition missing or too short')
    if (l.scenario.length < 80) p('scenario too short')
    if (l.conditions.length < 2) p('needs at least 2 conditions')
    if (l.observe.length < 2) p('needs at least 2 defender observations')
    if (l.prevent.length < 3) p('needs at least 3 prevention items')
    if (!l.myth.claim.trim() || !l.myth.correction.trim()) p('missing misconception')

    if (l.quiz.length < 2) p('needs at least 2 quiz questions')
    l.quiz.forEach((q, i) => {
      if (q.options.length < 3) p(`quiz ${i + 1} needs 3+ options`)
      if (q.answer < 0 || q.answer >= q.options.length) p(`quiz ${i + 1} answer out of range`)
      if (!q.why.trim()) p(`quiz ${i + 1} missing feedback`)
      if (new Set(q.options).size !== q.options.length) p(`quiz ${i + 1} has duplicate options`)
    })

    if (l.sources.length < 2) p('needs at least 2 sources')
    if (new Set(l.sources).size !== l.sources.length) p('duplicate source reference')
    for (const s of l.sources) if (!sources[s]) p(`unknown source ${s}`)
    if (!l.sources.some((s) => sources[s]?.primary)) p('needs at least one primary source')

    for (const t of allText(l)) if (t.includes(EM_DASH)) p(`em dash found in "${t.slice(0, 50)}"`)

    // Visual model
    const v = l.viz
    if (v.zones.length < 2) p('visual needs at least 2 zones')
    if (!v.zones.some((z) => z.untrusted)) p('visual needs an untrusted zone (trust boundary)')
    if (!v.assume.trim()) p('visual needs stated assumptions')
    const nodeIds = new Set(v.nodes.map((n) => n.id))
    if (nodeIds.size !== v.nodes.length) p('duplicate node id')
    for (const n of v.nodes) if (n.zone < 0) p(`node ${n.id} not placed in any zone`)
    for (const z of v.zones) for (const id of z.ids) if (!nodeIds.has(id)) p(`zone lists unknown node ${id}`)
    const placed = new Set(v.zones.flatMap((z) => z.ids))
    for (const n of v.nodes) if (!placed.has(n.id) && n.only !== 'defense') p(`node ${n.id} not listed in a zone`)

    const checkSteps = (steps: typeof v.attack, label: string, mode: 'attack' | 'defense') => {
      steps.forEach((s, i) => {
        if (s.caption.length < 20) p(`${label} step ${i + 1} caption too short`)
        for (const m of s.messages) {
          for (const id of [m.from, m.to]) {
            if (!nodeIds.has(id)) p(`${label} step ${i + 1} message references unknown node ${id}`)
            const node = v.nodes.find((n) => n.id === id)
            if (node?.only && node.only !== mode) p(`${label} step ${i + 1} uses ${node.only}-only node ${id}`)
          }
          if (m.from === m.to) p(`${label} step ${i + 1} message to itself`)
          if (!m.label) p(`${label} step ${i + 1} empty message label`)
        }
        for (const id of [...s.hot, ...s.bad, ...s.good]) if (!nodeIds.has(id)) p(`${label} step ${i + 1} references unknown node ${id}`)
        const prev = captionOwner.get(s.caption)
        if (prev && prev !== l.slug) p(`${label} step ${i + 1} caption duplicates lesson ${prev}`)
        captionOwner.set(s.caption, l.slug)
      })
    }
    if (v.attack.length < 6) p('attack sequence needs at least 6 steps')
    if (v.defense.length < 3) p('defense sequence needs at least 3 steps')
    for (const ph of ATTACK_REQUIRED) if (!v.attack.some((s) => s.phase === ph)) p(`attack sequence missing ${ph} step`)
    if (!v.attack.some((s) => s.phase === 'failure' || s.phase === 'impact')) p('attack sequence missing failure or impact step')
    if (!v.attack.some((s) => s.cia.length > 0)) p('attack sequence never names a CIA impact')
    if (!v.attack.some((s) => s.log)) p('attack sequence has no defender observation log')
    if (!v.attack.some((s) => s.messages.some((m) => m.hostile))) p('attack sequence has no attacker-controlled input or action')
    for (const ph of DEFENSE_REQUIRED) if (!v.defense.some((s) => s.phase === ph)) p(`defense sequence missing ${ph} step`)
    if (!v.defense.some((s) => s.good.length > 0)) p('defense sequence never shows a protecting control')
    checkSteps(v.attack, 'attack', 'attack')
    checkSteps(v.defense, 'defense', 'defense')
  }

  // References between lessons
  for (const l of lessons) {
    for (const n of l.needs) if (!slugs.has(n)) problems.push(`${l.slug}: needs unknown lesson ${n}`)
    for (const r of l.relations) if (!slugs.has(r.slug)) problems.push(`${l.slug}: relation to unknown lesson ${r.slug}`)
    for (const r of l.relations) if (r.slug === l.slug) problems.push(`${l.slug}: relation to itself`)
  }

  // Every category has lessons
  for (const c of categories) if (!lessons.some((l) => l.category === c.id)) problems.push(`category ${c.id} has no lessons`)

  return problems
}
