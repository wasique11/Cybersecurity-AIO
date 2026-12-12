import { useEffect } from 'react'
import { CATEGORIES, lessonsIn } from '../content'
import type { CategoryId } from '../content/schema'
import { lessonHref } from '../lib/router'
import { useProgress } from '../lib/store'
import { IconCheck } from '../components/Icons'
import { NotFound } from './NotFound'

export function TopicPage({ id }: { id: string }) {
  const cat = CATEGORIES.find((c) => c.id === id)
  const progress = useProgress()
  useEffect(() => {
    if (cat) document.title = `${cat.title} | Cybersecurity-AIO`
    window.scrollTo({ top: 0 })
  }, [cat])
  if (!cat) return <NotFound path={`/topics/${id}`} kind="topic" />
  const items = lessonsIn(cat.id as CategoryId)
  const idx = CATEGORIES.indexOf(cat)
  const rows: [string, string[]][] = [
    ['Attacker goals', cat.goals],
    ['Likely consequences', cat.consequences],
    ['Prevent', cat.prevent],
    ['Detect', cat.detect],
    ['Respond and recover', cat.respond],
  ]
  return (
    <div>
      <header className="page-head">
        <p className="eyebrow" style={{ margin: 0 }}>
          Chapter {String(idx + 1).padStart(2, '0')} · {items.length} lessons
        </p>
        <h1>{cat.title}</h1>
        <p className="hero-lede" style={{ fontSize: 'var(--fs-md)' }}>
          {cat.intro}
        </p>
      </header>
      <section aria-labelledby="map-h">
        <div className="section-head">
          <h2 id="map-h">From attacker goal to defender response</h2>
        </div>
        <table className="cat-table">
          <tbody>
            {rows.map(([k, v]) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                <td>
                  <ul>
                    {v.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="note" style={{ marginTop: 'var(--s4)' }}>
          The Prevent, Detect, and Respond rows echo the Functions of the NIST Cybersecurity Framework 2.0. They summarise themes from this chapter and are not an official mapping.
        </p>
      </section>
      <section className="section" aria-labelledby="lessons-h">
        <div className="section-head">
          <h2 id="lessons-h">Lessons in order</h2>
        </div>
        <ol className="lesson-index">
          {items.map((l, i) => (
            <li key={l.slug}>
              <span className="idx">{String(i + 1).padStart(2, '0')}</span>
              <a href={lessonHref(l.slug)}>{l.title}</a>
              {l.level === 'Advanced' && <span className="tag is-advanced">Advanced</span>}
              {progress.completed[l.slug] && (
                <span style={{ color: 'var(--defend)' }}>
                  <IconCheck />
                  <span className="visually-hidden">completed</span>
                </span>
              )}
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
