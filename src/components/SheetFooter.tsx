import { REVIEW_DATE } from '../content'

/** Footer at the end of every sheet. It carries the wordmark text required on every page. */
export function SheetFooter() {
  return (
    <footer className="sheet-foot">
      <span>Cybersecurity-AIO · Educational content, sources reviewed {REVIEW_DATE}.</span>
      <span>
        <a href="/about">About</a> · <a href="/sources">Sources</a> · No accounts, no tracking.
      </span>
    </footer>
  )
}
