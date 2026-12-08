import { useEffect } from 'react'
import { CATEGORIES, LESSONS, LESSON_BY_SLUG, lessonsIn } from '../content'
import { IconArrowRight, IconFolder } from '../components/Icons'
import { Wordmark } from '../components/Wordmark'
import { lessonHref, topicHref } from '../lib/router'
import { useProgress } from '../lib/store'

const METHOD: { cls: string; title: string; text: string }[] = [
  { cls: '', title: 'Environment', text: 'Meet the fictional system and its trust boundaries.' },
  { cls: '', title: 'Precondition', text: 'Spot the design mistake that makes failure possible.' },
  { cls: 'm-attack', title: 'Action', text: 'Watch harmless tokens stand in for attacker input.' },
  { cls: 'm-attack', title: 'Flow', text: 'Follow the request or data through the system.' },
  { cls: 'm-attack', title: 'Impact', text: 'See which of confidentiality, integrity, or availability breaks.' },
  { cls: 'm-observe', title: 'Observe', text: 'Read what a defender could see in logs and alerts.' },
  { cls: 'm-defend', title: 'Defend', text: 'Replay the corrected design and compare outcomes.' },
]

export function Home() {
  const progress = useProgress()
  useEffect(() => {
    document.title = 'Cybersecurity-AIO'
  }, [])
  const last = progress.last ? LESSON_BY_SLUG[progress.last] : undefined
  const nextUp = LESSONS.find((l) => !progress.completed[l.slug])
  const doneCount = LESSONS.filter((l) => progress.completed[l.slug]).length
  const advanced = LESSONS.filter((l) => l.level === 'Advanced').length

  return (
    <div>
      <header className="hero">
        <h1 style={{ margin: 0 }}>
          <Wordmark large asLink={false} />
        </h1>
        <p className="hero-tagline">
          <span className="a">Understand the attack.</span> <span className="d">See the defense.</span>
        </p>
        <p className="hero-lede">
          A calm, visual course for people new to cybersecurity. {LESSONS.length} short lessons, in the order you need them, from what a request is
          to how request smuggling, cloud permissions, and AI agents fail. Each one animates the real flow, step by step, then replays it with the
          defense in place.
        </p>
        <div className="hero-actions">
          {last && doneCount < LESSONS.length ? (
            <>
              <a className="btn" href={lessonHref(last.slug)}>
                Continue: {last.title} <IconArrowRight />
              </a>
              {nextUp && nextUp.slug !== last.slug && (
                <a className="btn is-quiet" href={lessonHref(nextUp.slug)}>
                  First unfinished: {nextUp.title}
                </a>
              )}
            </>
          ) : (
            <a className="btn" href={lessonHref(LESSONS[0].slug)}>
              Start with lesson one <IconArrowRight />
            </a>
          )}
          <span className="complete-hint">
            {doneCount > 0 ? `${doneCount} of ${LESSONS.length} complete. Go at your own pace.` : 'No account needed. Progress stays in this browser.'}
          </span>
        </div>
      </header>

      <section className="method" aria-labelledby="method-h">
        <h2 id="method-h" style={{ fontSize: 'var(--fs-xl)' }}>
          Every lesson follows the same seven beats
        </h2>
        <ol>
          {METHOD.map((m) => (
            <li key={m.title} className={m.cls}>
              <strong>{m.title}</strong>
              {m.text}
            </li>
          ))}
        </ol>
      </section>

      <section className="section" aria-labelledby="chapters-h">
        <div className="section-head">
          <h2 id="chapters-h">The course, in learning order</h2>
        </div>
        <p className="prose" style={{ color: 'var(--ink-2)' }}>
          Chapters are ordered so each builds on the last, and every lesson’s prerequisites come before it. {advanced} lessons are marked <span className="tag is-advanced">Advanced</span> and assume
          earlier chapters. This is a curated path through core concepts, not a catalogue of every attack ever documented.
        </p>
        <ol className="chapters">
          {CATEGORIES.map((c, i) => {
            const items = lessonsIn(c.id)
            const done = items.filter((l) => progress.completed[l.slug]).length
            const pct = items.length ? Math.round((done / items.length) * 100) : 0
            return (
              <li className="chapter" key={c.id}>
                <span className="chapter-num" aria-hidden="true">
                  <IconFolder size={22} className={`folder c-${i % 11}`} />
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3>
                    <a href={topicHref(c.id)}>{c.title}</a>
                  </h3>
                  <p>{c.intro}</p>
                  {items[0] && <a href={lessonHref(items[0].slug)} style={{ fontSize: "var(--fs-sm)" }}>
                    Begin with {items[0].title}
                  </a>}
                </div>
                <div className="chapter-meta">
                  <span className="mono">
                    {items.length} lessons · {done} done
                  </span>
                  <div className="meter" role="progressbar" aria-label={`${c.title} progress`} aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={done}>
                    <span style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      <section className="section two-col" aria-label="About this site">
        <div className="note">
          <p>
            <strong>Safe by construction.</strong> Every demonstration runs in your browser with fictional systems and harmless tokens. Nothing
            here connects to real systems, sends traffic, or contains working attack payloads. Practice only where you have written permission.
          </p>
        </div>
        <div className="note">
          <p>
            <strong>Grounded in public sources.</strong> Lessons cite OWASP, NIST, CISA, MITRE, IETF, and vendor documentation, with versions and
            a review date. See <a href="/sources">all sources</a> or read <a href="/about">how the curriculum is built</a>.
          </p>
        </div>
      </section>
    </div>
  )
}
