import { useEffect, useMemo, useState } from 'react'
import { LESSON_BY_SLUG, REVIEW_DATE, SOURCES, SOURCE_USAGE } from '../content'
import { IconExternal } from '../components/Icons'
import { lessonHref } from '../lib/router'

export function SourcesPage() {
  useEffect(() => {
    document.title = 'Sources | Cybersecurity-AIO'
  }, [])
  const [filter, setFilter] = useState('')
  const list = useMemo(() => {
    const f = filter.toLowerCase()
    return Object.values(SOURCES)
      .filter((s) => (SOURCE_USAGE[s.id]?.length ?? 0) > 0)
      .filter((s) => !f || `${s.title} ${s.publisher}`.toLowerCase().includes(f))
      .sort((a, b) => a.publisher.localeCompare(b.publisher) || a.title.localeCompare(b.title))
  }, [filter])
  return (
    <div>
      <header className="page-head">
        <p className="eyebrow" style={{ margin: 0 }}>
          Reviewed {REVIEW_DATE}
        </p>
        <h1>Sources</h1>
        <p className="prose">
          Every source cited in the curriculum, with its version where one exists, the date it was checked, and the lessons it supports. Primary and
          standards sources are preferred. Educational references are labelled as such.
        </p>
        <label className="search-trigger" style={{ maxWidth: 420, cursor: 'text' }}>
          <span className="visually-hidden">Filter sources</span>
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by title or publisher"
            style={{ border: 0, background: 'transparent', font: 'inherit', color: 'var(--ink)', width: '100%' }}
          />
        </label>
      </header>
      {list.length === 0 ? (
        <p className="search-empty">No sources match that filter.</p>
      ) : (
        <ul className="sources" style={{ gap: 'var(--s4)' }}>
          {list.map((s) => (
            <li key={s.id} style={{ borderBottom: '1px dotted var(--rule-strong)', paddingBottom: 'var(--s3)' }}>
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {s.title} <IconExternal />
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
              <span className="s-meta">
                {s.publisher}
                {s.version ? ` · ${s.version}` : ''} · {s.primary ? 'Primary or standards source' : 'Educational reference'} · Reviewed {s.reviewed}
              </span>
              <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--ink-2)' }}>
                Supports:{' '}
                {SOURCE_USAGE[s.id].map((slug, i) => (
                  <span key={slug}>
                    {i > 0 && ', '}
                    <a href={lessonHref(slug)}>{LESSON_BY_SLUG[slug]?.title ?? slug}</a>
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
