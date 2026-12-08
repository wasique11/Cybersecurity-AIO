import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { CATEGORIES, LESSONS } from '../content'
import { CATEGORY_BY_ID } from '../content/categories'
import { lessonHref, navigate } from '../lib/router'
import { searchLessons } from '../lib/search'
import { IconClose, IconSearch } from './Icons'

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const ids = useId()

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      setQ('')
      setActive(0)
      requestAnimationFrame(() => inputRef.current?.focus())
    } else if (!open && d.open) d.close()
  }, [open])

  const hits = useMemo(() => searchLessons(q, LESSONS, CATEGORY_BY_ID).slice(0, 40), [q])

  const go = (slug: string) => {
    onClose()
    navigate(lessonHref(slug))
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(hits.length - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, a - 1))
    } else if (e.key === 'Enter' && hits[active]) {
      e.preventDefault()
      go(hits[active].lesson.slug)
    }
  }

  useEffect(() => {
    document.getElementById(`${ids}-opt-${active}`)?.scrollIntoView({ block: 'nearest' })
  }, [active, ids])

  const catTitle = (id: string) => CATEGORIES.find((c) => c.id === id)?.short ?? id

  return (
    <dialog
      ref={ref}
      className="search-dialog"
      aria-label="Search lessons"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
    >
      <div className="search-box">
        <IconSearch size={20} />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={hits.length > 0}
          aria-controls={`${ids}-list`}
          aria-activedescendant={hits[active] ? `${ids}-opt-${active}` : undefined}
          aria-autocomplete="list"
          aria-label="Search all lessons"
          placeholder="Search all lessons, for example: cookies, SSRF, phishing"
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setActive(0)
          }}
          onKeyDown={onKey}
          autoComplete="off"
          spellCheck={false}
        />
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close search">
          <IconClose size={18} />
        </button>
      </div>
      {q.trim() === '' ? (
        <div className="search-empty">
          <p style={{ margin: 0 }}>
            Search across all {LESSONS.length} lessons by name, alternative name, category, or definition.
          </p>
        </div>
      ) : hits.length === 0 ? (
        <div className="search-empty" role="status">
          <p style={{ margin: 0 }}>
            No lessons match <strong>{q}</strong>. Try a broader word such as <em>injection</em>, <em>session</em>, or <em>cloud</em>.
          </p>
        </div>
      ) : (
        <ul className="search-results" role="listbox" id={`${ids}-list`} aria-label={`${hits.length} results`}>
          {hits.map((h, i) => (
            <li key={h.lesson.slug} id={`${ids}-opt-${i}`} role="option" aria-selected={i === active} onMouseEnter={() => setActive(i)}>
              <a
                href={lessonHref(h.lesson.slug)}
                tabIndex={-1}
                onClick={(e) => {
                  e.preventDefault()
                  go(h.lesson.slug)
                }}
              >
                <span className="r-title">{h.lesson.title}</span>
                <span className="r-meta">
                  {catTitle(h.lesson.category)}
                  {h.lesson.group ? ` · ${h.lesson.group}` : ''} · {h.lesson.level}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <div className="search-foot" aria-hidden="true">
        <span>
          <kbd>{'↑'}</kbd> <kbd>{'↓'}</kbd> to move
        </span>
        <span>
          <kbd>Enter</kbd> to open
        </span>
        <span>
          <kbd>Esc</kbd> to close
        </span>
      </div>
      <div className="visually-hidden" role="status" aria-live="polite">
        {q.trim() ? `${hits.length} lessons found` : ''}
      </div>
    </dialog>
  )
}
