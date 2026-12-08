import { useEffect, useRef, useState } from 'react'
import { CATEGORIES, LESSONS, lessonsIn } from '../content'
import type { CategoryId } from '../content/schema'
import { lessonHref, topicHref, type Route } from '../lib/router'
import { useProgress } from '../lib/store'
import { IconCheck, IconChevron, IconClose, IconDoc, IconFolder } from './Icons'

const OPEN_KEY = 'cybersecurity-aio:nav-open:v1'

function loadOpen(): Record<string, boolean> {
  try {
    return JSON.parse(sessionStorage.getItem(OPEN_KEY) ?? '{}') as Record<string, boolean>
  } catch {
    return {}
  }
}

export function Sidebar({ route, open, docked = false, onClose }: { route: Route; open: boolean; docked?: boolean; onClose: () => void }) {
  const progress = useProgress()
  const currentSlug = route.name === 'lesson' ? route.slug : undefined
  const currentCat: CategoryId | undefined =
    route.name === 'lesson'
      ? LESSONS.find((l) => l.slug === route.slug)?.category
      : route.name === 'topic'
        ? (route.id as CategoryId)
        : undefined
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => loadOpen())

  // Always reveal the category that holds the current lesson. Adjusting
  // state during render (instead of in an effect) avoids a second pass.
  const [revealed, setRevealed] = useState<CategoryId | undefined>(undefined)
  if (currentCat !== revealed) {
    setRevealed(currentCat)
    if (currentCat && !expanded[currentCat]) setExpanded((e) => ({ ...e, [currentCat]: true }))
  }

  useEffect(() => {
    try {
      sessionStorage.setItem(OPEN_KEY, JSON.stringify(expanded))
    } catch {
      /* ignore */
    }
  }, [expanded])

  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (open && !docked) closeRef.current?.focus()
  }, [open, docked])

  // Keep the active lesson visible in the scroll area.
  useEffect(() => {
    if (!currentSlug) return
    const el = document.querySelector(`.sidebar [data-slug="${currentSlug}"]`)
    el?.scrollIntoView({ block: 'nearest' })
  }, [currentSlug, expanded])

  const doneCount = LESSONS.filter((l) => progress.completed[l.slug]).length
  const pct = Math.round((doneCount / LESSONS.length) * 100)

  return (
    <nav className={`sidebar ${open ? 'is-open' : ''} ${docked ? 'is-docked' : ''}`} aria-label="Curriculum" id="curriculum-nav" inert={!open}>
      <div className="sidebar-head">
        <span className="sh-title">
          <IconFolder size={18} className="folder-ink" /> Course
        </span>
        <span className="sh-count">{LESSONS.length} lessons</span>
        {!docked && (
          <button type="button" className="drawer-close" onClick={onClose} aria-label="Close course menu" ref={closeRef}>
            <IconClose size={16} />
          </button>
        )}
      </div>
      <div className="sidebar-scroll">
        {CATEGORIES.map((cat, ci) => {
          const items = lessonsIn(cat.id)
          const done = items.filter((l) => progress.completed[l.slug]).length
          const isOpen = !!expanded[cat.id]
          const listId = `nav-${cat.id}`
          let lastGroup: string | undefined
          return (
            <div className="nav-cat" key={cat.id}>
              <div className="nav-cat-head">
                <button
                  type="button"
                  className="nav-cat-toggle"
                  aria-expanded={isOpen}
                  aria-controls={listId}
                  aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${cat.title}`}
                  onClick={() => setExpanded((e) => ({ ...e, [cat.id]: !isOpen }))}
                >
                  <IconChevron />
                </button>
                <IconFolder size={18} className={`folder c-${ci % 11}`} />
                <a className="nav-cat-link" href={topicHref(cat.id)} aria-current={route.name === 'topic' && route.id === cat.id ? 'page' : undefined}>
                  <span>
                    <span className="num">{String(ci + 1).padStart(2, '0')}</span>
                    {cat.short}
                  </span>
                  <span className="count" aria-label={`${done} of ${items.length} complete`}>
                    {done}/{items.length}
                  </span>
                </a>
              </div>
              <ul className="nav-list" id={listId} hidden={!isOpen}>
                {items.map((l) => {
                  const groupHead = l.group && l.group !== lastGroup ? l.group : undefined
                  lastGroup = l.group
                  const isDone = !!progress.completed[l.slug]
                  return [
                    groupHead ? (
                      <li key={`g-${groupHead}`} className="nav-group" aria-hidden="true">
                        {groupHead}
                      </li>
                    ) : null,
                    <li className="nav-item" key={l.slug}>
                      <a href={lessonHref(l.slug)} data-slug={l.slug} aria-current={currentSlug === l.slug ? 'page' : undefined}>
                        <span className={`doc ${isDone ? 'is-done' : ''}`} aria-hidden="true">
                          {isDone ? <IconCheck size={12} /> : <IconDoc />}
                        </span>
                        <span>
                          {l.title}
                          {isDone && <span className="visually-hidden"> (completed)</span>}
                        </span>
                        {l.level === 'Advanced' && (
                          <span className="adv-tag" title="Advanced lesson">
                            ADV<span className="visually-hidden">anced</span>
                          </span>
                        )}
                      </a>
                    </li>,
                  ]
                })}
              </ul>
            </div>
          )
        })}
      </div>
      <div className="sidebar-foot">
        <div className="overall">
          <div className="overall-row">
            <span>Progress</span>
            <span className="mono">
              {doneCount} / {LESSONS.length}
            </span>
          </div>
          <div className="meter" role="progressbar" aria-label="Lessons completed" aria-valuemin={0} aria-valuemax={LESSONS.length} aria-valuenow={doneCount} aria-valuetext={`${doneCount} of ${LESSONS.length} lessons completed (${pct}%)`}>
            <span style={{ width: `${pct}%` }} />
          </div>
        </div>
        <div className="sf-links">
          <a href="/about">About and settings</a>
          <a href="/sources">Sources</a>
        </div>
      </div>
    </nav>
  )
}
