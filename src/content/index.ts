import { CATEGORIES } from './categories'
import type { CategoryId, Lesson } from './schema'
import { SOURCES, REVIEW_DATE } from './sources'
import { foundations } from './lessons/foundations'
import { identity } from './lessons/identity'
import { human } from './lessons/human'
import { webInjection } from './lessons/web-injection'
import { webAccess } from './lessons/web-access'
import { webServer } from './lessons/web-server'
import { webProtocol } from './lessons/web-protocol'
import { webConfig } from './lessons/web-config'
import { network } from './lessons/network'
import { wireless } from './lessons/wireless'
import { malware } from './lessons/malware'
import { cloud } from './lessons/cloud'
import { supply } from './lessons/supply'
import { ai } from './lessons/ai'
import { modern } from './lessons/modern'

const all: Lesson[] = [
  ...foundations,
  ...identity,
  ...human,
  ...webInjection,
  ...webAccess,
  ...webServer,
  ...webProtocol,
  ...webConfig,
  ...network,
  ...wireless,
  ...malware,
  ...cloud,
  ...supply,
  ...ai,
  ...modern,
]

const order = new Map(CATEGORIES.map((c, i) => [c.id, i]))

/** Lessons in curriculum order: category order first, then authored order. */
export const LESSONS: Lesson[] = all
  .map((l, i) => ({ l, i }))
  .sort((a, b) => (order.get(a.l.category)! - order.get(b.l.category)!) || a.i - b.i)
  .map(({ l }) => l)

export const LESSON_BY_SLUG: Record<string, Lesson> = Object.fromEntries(LESSONS.map((l) => [l.slug, l]))

export function lessonsIn(cat: CategoryId) {
  return LESSONS.filter((l) => l.category === cat)
}

export function neighbours(slug: string) {
  const i = LESSONS.findIndex((l) => l.slug === slug)
  return { prev: i > 0 ? LESSONS[i - 1] : undefined, next: i >= 0 && i < LESSONS.length - 1 ? LESSONS[i + 1] : undefined, index: i }
}

/** Reverse index: which lessons each source supports. */
export const SOURCE_USAGE: Record<string, string[]> = (() => {
  const m: Record<string, string[]> = {}
  for (const l of LESSONS) for (const s of l.sources) (m[s] ??= []).push(l.slug)
  return m
})()

export { CATEGORIES, SOURCES, REVIEW_DATE }
