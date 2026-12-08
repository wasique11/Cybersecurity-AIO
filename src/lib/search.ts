import type { Category, Lesson } from '../content/schema'

export interface SearchHit {
  lesson: Lesson
  score: number
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/**
 * Ranks lessons for a query. Every query word must appear somewhere in the
 * lesson's title, alternative names, category, group, or definition. Title
 * matches rank highest.
 */
export function searchLessons(query: string, lessons: Lesson[], cats: Record<string, Category>): SearchHit[] {
  const q = norm(query)
  if (!q) return []
  const words = q.split(' ')
  const hits: SearchHit[] = []
  for (const lesson of lessons) {
    const title = norm(lesson.title)
    const aka = norm(lesson.aka.join(' '))
    const meta = norm(`${cats[lesson.category]?.title ?? ''} ${lesson.group ?? ''} ${lesson.level}`)
    const body = norm(lesson.definition.join(' '))
    const hay = `${title} ${aka} ${meta} ${body}`
    if (!words.every((w) => hay.includes(w))) continue
    let score = 0
    if (title === q) score += 100
    if (title.startsWith(q)) score += 40
    if (title.includes(q)) score += 25
    if (aka.includes(q)) score += 20
    for (const w of words) {
      if (title.split(' ').some((t) => t.startsWith(w))) score += 8
      else if (aka.includes(w)) score += 5
      else if (meta.includes(w)) score += 2
      else score += 1
    }
    hits.push({ lesson, score })
  }
  return hits.sort((a, b) => b.score - a.score)
}
