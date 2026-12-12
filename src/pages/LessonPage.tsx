import { useCallback, useEffect, useRef, useState } from 'react'
import { CATEGORIES, LESSON_BY_SLUG, REVIEW_DATE, SOURCES, neighbours, lessonsIn } from '../content'
import type { Lesson } from '../content/schema'
import { Player } from '../components/Player'
import { IconArrowLeft, IconArrowRight, IconBars, IconCheck, IconClock, IconExternal, IconSteps } from '../components/Icons'
import { Quiz } from '../components/Quiz'
import { lessonHref, topicHref } from '../lib/router'
import { progressActions, useProgress } from '../lib/store'
import { NotFound } from './NotFound'

function LessonLink({ slug }: { slug: string }) {
  const l = LESSON_BY_SLUG[slug]
  if (!l) return <span>{slug}</span>
  return <a href={lessonHref(slug)}>{l.title}</a>
}

function Section({ n, title, id, children }: { n: string; title: string; id: string; children: React.ReactNode }) {
  return (
    <section className="section" aria-labelledby={id}>
      <div className="section-head">
        <span className="num" aria-hidden="true">
          {n}
        </span>
        <h2 id={id}>{title}</h2>
      </div>
      {children}
    </section>
  )
}

export function LessonPage({ slug }: { slug: string }) {
  const lesson = LESSON_BY_SLUG[slug]
  if (!lesson) return <NotFound path={`/learn/${slug}`} kind="lesson" />
  return <LessonView key={slug} lesson={lesson} />
}

function LessonView({ lesson }: { lesson: Lesson }) {
  const progress = useProgress()
  const cat = CATEGORIES.find((c) => c.id === lesson.category)!
  const catIndex = CATEGORIES.indexOf(cat)
  const inCat = lessonsIn(cat.id)
  const pos = inCat.findIndex((l) => l.slug === lesson.slug)
  const { prev, next } = neighbours(lesson.slug)
  const done = !!progress.completed[lesson.slug]
  const answers = progress.answers[lesson.slug] ?? {}
  const quizDone = lesson.quiz.every((_, i) => answers[i] !== undefined)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [modelSeen, setModelSeen] = useState({
    attackDone: false,
    defenseSeen: false,
  })
  const onModelProgress = useCallback((p: { attackDone: boolean; defenseSeen: boolean }) => {
    setModelSeen((s) => (s.attackDone === p.attackDone && s.defenseSeen === p.defenseSeen ? s : p))
  }, [])

  useEffect(() => {
    document.title = `${lesson.title} | Cybersecurity-AIO`
    progressActions.visit(lesson.slug)
    window.scrollTo({ top: 0 })
    const sheet = document.querySelector('.sheet')
    if (sheet) sheet.scrollTop = 0
    headingRef.current?.focus({ preventScroll: true })
  }, [lesson])

  const sources = lesson.sources.map((id) => SOURCES[id]).filter(Boolean)
  const reviewed = sources.reduce((max, s) => (s.reviewed > max ? s.reviewed : max), '') || REVIEW_DATE

  const minutes = Math.max(6, Math.round((lesson.viz.attack.length + lesson.viz.defense.length) * 0.6 + lesson.quiz.length + 3))
  const steps = lesson.viz.attack.length + lesson.viz.defense.length
  const learn = [
    {
      label: 'Follow the attack to its last step',
      done: modelSeen.attackDone || done,
    },
    {
      label: 'Compare the defended design',
      done: modelSeen.defenseSeen || done,
    },
    { label: 'Answer the knowledge check', done: quizDone },
    { label: 'Mark the lesson complete', done },
  ]

  const head = (
    <header className="lesson-head">
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href={topicHref(cat.id)}>
          {String(catIndex + 1).padStart(2, '0')}. {cat.short}
        </a>
        <span aria-hidden="true">/</span>
        <span>
          Lesson {pos + 1} of {inCat.length}
        </span>
        {lesson.group && (
          <>
            <span aria-hidden="true">/</span>
            <span>{lesson.group}</span>
          </>
        )}
      </nav>
      <div className="title-row">
        <h1 ref={headingRef} tabIndex={-1}>
          {lesson.title}
        </h1>
        <div className="lesson-tags">
          <span className="pill amber">
            <IconClock /> {minutes} min
          </span>
          <span className={`pill ${lesson.level === 'Advanced' ? 'coral' : 'teal'}`}>
            <IconBars /> {lesson.level}
          </span>
          <span className="pill lilac">
            <IconSteps /> {steps} steps
          </span>
          {done && (
            <span className="pill teal">
              <IconCheck size={12} /> Completed
            </span>
          )}
        </div>
      </div>
      <p className="lesson-sub">{lesson.definition[0]}</p>
    </header>
  )

  const goals = (
    <section className="card goals" aria-labelledby="learn-h">
      <h2 id="learn-h" className="eyebrow">
        You’ll learn
      </h2>
      <ul className="learn">
        {learn.map((l) => (
          <li key={l.label} className={l.done ? 'is-done' : ''}>
            <span className="box" aria-hidden="true">
              {l.done && <IconCheck size={12} />}
            </span>
            {l.label}
            {l.done && <span className="visually-hidden"> (done)</span>}
          </li>
        ))}
      </ul>
    </section>
  )

  return (
    <Player lesson={lesson} onProgress={onModelProgress} head={head} goals={goals}>
      <div className="lesson-body">
        <div className="lesson-grid">
          <section className="panel" aria-labelledby="def-h">
            <h2 id="def-h" className="panel-title">
              What it is
            </h2>
            <div className="prose">
              {lesson.definition.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {lesson.aka.length > 0 && <p className="aka">Also called: {lesson.aka.join(', ')}</p>}
          </section>
          <section className="panel" aria-labelledby="pre-h">
            <h2 id="pre-h" className="panel-title">
              Before you start
            </h2>
            <p className="small">{lesson.prereq}</p>
            {lesson.needs.length > 0 && (
              <ul className="needs">
                {lesson.needs.map((sl) => (
                  <li key={sl}>
                    <span className={`status-dot ${progress.completed[sl] ? 'is-done' : ''}`} aria-hidden="true">
                      {progress.completed[sl] ? <IconCheck /> : <span className="ring" />}
                    </span>
                    <LessonLink slug={sl} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
        <Section n="01" title="Scenario" id="scenario">
          <div className="prose">
            <p>{lesson.scenario}</p>
          </div>
        </Section>

        <Section n="02" title="When this is possible" id="conditions">
          <ul className="prose list">
            {lesson.conditions.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </Section>

        {lesson.relations.length > 0 && (
          <Section n="03" title="How this connects" id="relations">
            <ul className="relations">
              {lesson.relations.map((r) => (
                <li key={r.slug}>
                  <LessonLink slug={r.slug} />
                  <span>{r.note}</span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section n={lesson.relations.length ? '04' : '03'} title="Detect and defend" id="defend">
          <div className="layout-cols">
            <div>
              <h3 className="panel-head">
                <span className="swatch" style={{ background: 'var(--observe)' }} aria-hidden="true" />
                What defenders can observe
              </h3>
              <ul className="log-list">
                {lesson.observe.map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="panel-head">
                <span className="swatch" style={{ background: 'var(--defend)' }} aria-hidden="true" />
                Prevention and mitigation
              </h3>
              <ul className="check-list">
                {lesson.prevent.map((p, i) => (
                  <li key={i}>
                    <IconCheck />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              {lesson.respond.length > 0 && (
                <>
                  <h3 className="panel-head" style={{ marginTop: 'var(--s5)' }}>
                    <span className="swatch" style={{ background: 'var(--ink)' }} aria-hidden="true" />
                    If it happens anyway
                  </h3>
                  <ul className="list" style={{ fontSize: 'var(--fs-sm)' }}>
                    {lesson.respond.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        </Section>

        <Section n={lesson.relations.length ? '05' : '04'} title="Common misconception" id="myth">
          <div className="myth">
            <p className="claim">
              <span className="visually-hidden">Misconception: </span>
              {lesson.myth.claim}
            </p>
            <p className="truth">
              <span className="visually-hidden">Correction: </span>
              {lesson.myth.correction}
            </p>
          </div>
        </Section>

        <Section n={lesson.relations.length ? '06' : '05'} title="Knowledge check" id="quiz">
          <Quiz lesson={lesson} />
        </Section>

        <Section n={lesson.relations.length ? '07' : '06'} title="Sources" id="sources">
          <ul className="sources">
            {sources.map((s) => (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.title} <IconExternal />
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
                <span className="s-meta">
                  {s.publisher}
                  {s.version ? ` · ${s.version}` : ''} · {s.primary ? 'Primary or standards source' : 'Educational reference'} · Reviewed {s.reviewed}
                </span>
              </li>
            ))}
          </ul>
          <p className="note" style={{ marginTop: 'var(--s4)' }}>
            Content reviewed {reviewed} against the sources above. Framework classifications (such as OWASP Top 10 categories or ATT&amp;CK technique IDs) are
            cited as their publishers define them. The general concept taught here may be broader or narrower than any single classification.
          </p>
        </Section>

        <div className="complete-bar">
          <div className="complete-row">
            <p className="complete-msg" aria-live="polite">
              {done
                ? next
                  ? `Marked complete. When you are ready, the next lesson is ${next.title}.`
                  : 'Marked complete. That is the final lesson in the curriculum.'
                : quizDone
                  ? 'You have answered the knowledge check. Mark the lesson complete when it feels clear.'
                  : 'Mark this lesson complete whenever you are ready. Progress stays in this browser only.'}
            </p>
            <button
              type="button"
              className={`btn ${done ? 'is-quiet' : 'is-defend'}`}
              onClick={() => progressActions.setComplete(lesson.slug, !done)}
              aria-pressed={done}
            >
              {done ? (
                'Mark as not complete'
              ) : (
                <>
                  <IconCheck /> Mark lesson complete
                </>
              )}
            </button>
          </div>
          <nav className="pager" aria-label="Lesson navigation">
            {prev && (
              <a href={lessonHref(prev.slug)} rel="prev">
                <span className="eyebrow">
                  <IconArrowLeft size={12} /> Previous
                </span>
                <span className="p-title">{prev.title}</span>
              </a>
            )}
            {next && (
              <a href={lessonHref(next.slug)} rel="next" className="next">
                <span className="eyebrow">
                  Next <IconArrowRight size={12} />
                </span>
                <span className="p-title">{next.title}</span>
              </a>
            )}
          </nav>
        </div>
      </div>
    </Player>
  )
}
