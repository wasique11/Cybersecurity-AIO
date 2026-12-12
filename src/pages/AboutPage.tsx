import { useEffect, useState } from 'react'
import { LESSONS, REVIEW_DATE } from '../content'
import { progressActions, useProgress } from '../lib/store'

export function AboutPage() {
  const progress = useProgress()
  const [confirming, setConfirming] = useState(false)
  const [status, setStatus] = useState('')
  useEffect(() => {
    document.title = 'About and settings | Cybersecurity-AIO'
  }, [])
  const done = Object.keys(progress.completed).length
  const storage = progressActions.storageAvailable()
  return (
    <div className="prose">
      <header className="page-head">
        <h1>About Cybersecurity-AIO</h1>
        <p>
          Cybersecurity-AIO is a free learning site for people starting out in security. It explains how common weaknesses work, step by step, so you can
          recognise them and design defenses. It is an educational resource, not professional, legal, or medical advice.
        </p>
      </header>

      <h2 style={{ fontSize: 'var(--fs-xl)', marginBottom: 12 }}>Settings</h2>
      <fieldset className="note" style={{ border: '1px solid var(--rule)', marginBottom: 24 }}>
        <legend className="eyebrow">Motion</legend>
        <div className="settings-row" role="radiogroup" aria-label="Motion preference">
          {(
            [
              ['system', 'Follow my device setting'],
              ['reduce', 'Reduce motion'],
              ['full', 'Allow animation'],
            ] as const
          ).map(([v, label]) => (
            <label key={v} className="switch">
              <input type="radio" name="motion" checked={progress.motion === v} onChange={() => progressActions.setMotion(v)} />
              {label}
            </label>
          ))}
        </div>
        <p style={{ marginTop: 12, marginBottom: 0 }}>
          Animations never start on their own and never flash. With reduced motion, the visual models change step by step without moving tokens.
        </p>
      </fieldset>

      <fieldset className="note" style={{ border: '1px solid var(--rule)', marginBottom: 24 }}>
        <legend className="eyebrow">Your progress</legend>
        <p>
          {done} of {LESSONS.length} lessons marked complete.{' '}
          {storage
            ? 'Progress, quiz answers, and your motion and theme settings are stored only in this browser using local storage. Nothing is sent anywhere.'
            : 'This browser is blocking local storage, so progress will be lost when you close the tab.'}
        </p>
        {!confirming ? (
          <button type="button" className="btn is-quiet" onClick={() => setConfirming(true)} disabled={done === 0 && Object.keys(progress.answers).length === 0}>
            Reset progress
          </button>
        ) : (
          <div className="settings-row">
            <span>Clear all completion marks and quiz answers?</span>
            <button
              type="button"
              className="btn"
              onClick={() => {
                progressActions.reset()
                setConfirming(false)
                setStatus('Progress reset.')
              }}
            >
              Yes, reset
            </button>
            <button type="button" className="btn is-quiet" onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </div>
        )}
        <p role="status" style={{ margin: '8px 0 0' }}>
          {status}
        </p>
      </fieldset>

      <h2 style={{ fontSize: 'var(--fs-xl)', margin: '32px 0 12px' }}>How the curriculum is built</h2>
      <ul>
        <li>
          Lessons are ordered by prerequisite knowledge: foundations, networks, identity, web and API, people and places, wireless and mobile, malware, cloud,
          supply chain, AI security, and other modern systems. Every lesson comes after the lessons it builds on, and an automated test checks this.
        </li>
        <li>
          The OWASP Top 10 (2025) is used as a risk overview for prioritisation, not as the lesson list. Detailed topics are checked against the OWASP Web
          Security Testing Guide (v4.2), the OWASP Cheat Sheet Series, MITRE ATT&amp;CK (v20.1), CWE, NIST publications including CSF 2.0 and the NICE
          Framework (Components v2.2.0), CISA guidance, IETF RFCs, and vendor documentation.
        </li>
        <li>Each lesson records its sources with versions and a review date. Sources were last reviewed on {REVIEW_DATE}.</li>
        <li>
          Visual models are simplified on purpose. Each states its assumptions. Real systems vary, and no single defense fixes every instance of a
          weakness.
        </li>
        <li>This is a curated selection of core concepts. It does not attempt to cover every attack ever documented.</li>
      </ul>

      <h2 style={{ fontSize: 'var(--fs-xl)', margin: '32px 0 12px' }}>Ethics and authorization</h2>
      <p>
        Understanding an attack is not permission to perform it. Only test systems you own or have explicit written authorization to test, within an agreed
        scope. The demonstrations here are fictional and contain no working payloads by design.
      </p>

      <h2 style={{ fontSize: 'var(--fs-xl)', margin: '32px 0 12px' }}>Designed for focus</h2>
      <p>
        Short paragraphs, one idea per step, optional motion, and a consistent lesson shape are meant to make the material easier to pick up and put down.
        There are no streaks, timers, or points. Mark lessons complete when they feel clear to you.
      </p>
      <p>
        Keyboard: press <kbd>/</kbd> to search. In a visual model, focus the diagram and use <kbd>{'←'}</kbd> <kbd>{'→'}</kbd> to step and{' '}
        <kbd>Space</kbd> to play or pause, and <kbd>R</kbd> to replay the step.
      </p>
    </div>
  )
}
