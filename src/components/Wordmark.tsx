import { Monogram } from './Icons'

/** The Cybersecurity-AIO wordmark. The hyphen is the trust boundary, drawn in the attack colour. */
export function Wordmark({ large = false, asLink = true }: { large?: boolean; asLink?: boolean }) {
  const inner = (
    <>
      <Monogram size={large ? 72 : 30} />
      <span className="wordmark-text">
        Cybersecurity<span className="dash">-</span>
        <span className="aio">AIO</span>
      </span>
    </>
  )
  if (!asLink) return <span className={`wordmark ${large ? 'is-large' : ''}`}>{inner}</span>
  return (
    <a href="/" className={`wordmark ${large ? 'is-large' : ''}`} aria-label="Cybersecurity-AIO home">
      {inner}
    </a>
  )
}
