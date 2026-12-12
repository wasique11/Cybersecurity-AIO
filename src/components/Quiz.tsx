import { useId } from 'react'
import type { Lesson } from '../content/schema'
import { progressActions, useProgress } from '../lib/store'

export function Quiz({ lesson }: { lesson: Lesson }) {
  const progress = useProgress()
  const answers = progress.answers[lesson.slug] ?? {}
  const ids = useId()
  const answered = lesson.quiz.filter((_, i) => answers[i] !== undefined).length
  const correct = lesson.quiz.filter((q, i) => answers[i] === q.answer).length

  return (
    <div className="quiz">
      {lesson.quiz.map((q, qi) => {
        const chosen = answers[qi]
        const done = chosen !== undefined
        const right = done && chosen === q.answer
        return (
          <fieldset key={qi}>
            <legend>
              <span className="q-num">Q{qi + 1}</span>
              {q.question}
            </legend>
            {q.options.map((opt, oi) => {
              const cls = done ? (oi === q.answer ? 'is-right' : oi === chosen ? 'is-wrong' : '') : ''
              return (
                <label key={oi} className={`opt ${cls}`}>
                  <input
                    type="radio"
                    name={`${ids}-q${qi}`}
                    checked={chosen === oi}
                    onChange={() => progressActions.answer(lesson.slug, qi, oi)}
                  />
                  <span>
                    {opt}
                    {done && oi === q.answer && <span className="visually-hidden"> (correct answer)</span>}
                  </span>
                </label>
              )
            })}
            <div aria-live="polite">
              {done && (
                <p className={`feedback ${right ? 'is-right' : 'is-wrong'}`}>
                  <strong>{right ? 'Correct.' : 'Not quite.'}</strong> {q.why}
                </p>
              )}
            </div>
          </fieldset>
        )
      })}
      {answered > 0 && (
        <div className="settings-row">
          <p className="complete-msg" style={{ margin: 0 }}>
            {correct} of {lesson.quiz.length} correct. You can change an answer at any time.
          </p>
          <button type="button" className="btn is-quiet" onClick={() => progressActions.clearAnswers(lesson.slug)}>
            Clear answers
          </button>
        </div>
      )}
    </div>
  )
}
