import { useEffect } from 'react'
import { LESSONS } from '../content'
import { lessonHref } from '../lib/router'
import { searchLessons } from '../lib/search'
import { CATEGORY_BY_ID } from '../content/categories'

export function NotFound({ path, kind = 'page' }: { path: string; kind?: 'page' | 'lesson' | 'topic' }) {
  useEffect(() => {
    document.title = 'Not found | Cybersecurity-AIO'
  }, [])
  const guess = path.split('/').pop()?.replace(/-/g, ' ') ?? ''
  const suggestions = guess ? searchLessons(guess, LESSONS, CATEGORY_BY_ID).slice(0, 5) : []
  return (
    <div className="state-panel">
      <div style={{ maxWidth: 560 }}>
        <p className="eyebrow">404 · Not found</p>
        <h1 style={{ fontSize: 'var(--fs-3xl)', margin: '8px 0 16px' }}>
          {kind === 'lesson' ? 'That lesson is not in the curriculum.' : kind === 'topic' ? 'That topic does not exist.' : 'This page does not exist.'}
        </h1>
        <p>
          Nothing lives at <code>{path}</code>. The link may be mistyped or out of date.
        </p>
        {suggestions.length > 0 && (
          <>
            <p>Did you mean one of these?</p>
            <ul className="list" style={{ textAlign: 'left', display: 'inline-block' }}>
              {suggestions.map((s) => (
                <li key={s.lesson.slug}>
                  <a href={lessonHref(s.lesson.slug)}>{s.lesson.title}</a>
                </li>
              ))}
            </ul>
          </>
        )}
        <p style={{ marginTop: 24 }}>
          <a className="btn" href="/">
            Go to the curriculum
          </a>
        </p>
      </div>
    </div>
  )
}
