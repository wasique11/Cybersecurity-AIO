import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen, fireEvent, within } from '@testing-library/react'
import { LESSONS } from '../src/content'
import { CATEGORIES, CATEGORY_BY_ID } from '../src/content/categories'
import { parseRoute } from '../src/lib/router'
import { LessonPage } from '../src/pages/LessonPage'
import { TopicPage } from '../src/pages/TopicPage'
import { searchLessons } from '../src/lib/search'

afterEach(cleanup)

describe('route integrity', () => {
  it('parses every lesson and topic route', () => {
    for (const l of LESSONS) expect(parseRoute(`/learn/${l.slug}`)).toEqual({ name: 'lesson', slug: l.slug })
    for (const c of CATEGORIES) expect(parseRoute(`/topics/${c.id}`)).toEqual({ name: 'topic', id: c.id })
    expect(parseRoute('/no/such/page').name).toBe('notfound')
  })

  it.each(LESSONS.map((l) => [l.slug, l] as const))('renders %s with demo, controls, defense, quiz, and sources', (_slug, l) => {
    render(<LessonPage slug={l.slug} />)
    expect(screen.getByRole('heading', { level: 1, name: l.title })).toBeTruthy()
    for (const name of [/^play$/i, /replay step/i, /^back$/i, /next step/i, /^step 1:/i]) {
      expect(screen.getAllByRole('button', { name }).length).toBeGreaterThan(0)
    }
    expect(screen.getAllByRole('button', { name: /defended design/i }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('img').some((n) => n.tagName.toLowerCase() === 'svg')).toBe(true)
    // Step to the end of the attack and switch to the defended flow.
    for (let i = 1; i < l.viz.attack.length; i++) fireEvent.click(screen.getAllByRole('button', { name: /next step/i })[0])
    expect(screen.queryAllByRole('button', { name: /next step/i }).length).toBe(0)
    fireEvent.click(screen.getAllByRole('button', { name: /see the defense/i })[0])
    expect(screen.getAllByRole('button', { name: /defended design/i })[0].getAttribute('aria-pressed')).toBe('true')
    // Quiz and sources sections exist.
    const quiz = screen.getByRole('region', { name: /knowledge check/i })
    expect(within(quiz).getAllByRole('radio').length).toBeGreaterThanOrEqual(6)
    const sources = screen.getByRole('region', { name: /sources/i })
    expect(within(sources).getAllByRole('link').length).toBe(l.sources.length)
  })

  it('renders a not-found state for an unknown lesson', () => {
    render(<LessonPage slug="definitely-not-a-lesson" />)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/not in the curriculum/i)
  })

  it('renders every topic page listing its lessons', () => {
    for (const c of CATEGORIES) {
      render(<TopicPage id={c.id} />)
      const count = LESSONS.filter((l) => l.category === c.id).length
      expect(document.querySelectorAll('a[href^="/learn/"]').length).toBeGreaterThanOrEqual(count)
      cleanup()
    }
  })

  it('finds every lesson by its title through search', () => {
    for (const l of LESSONS) {
      const hits = searchLessons(l.title, LESSONS, CATEGORY_BY_ID)
      expect(hits.slice(0, 3).map((h) => h.lesson.slug)).toContain(l.slug)
    }
  })
})
