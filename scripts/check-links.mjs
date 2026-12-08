// Checks every external source URL in the registry. Run with: npm run check:links
// Requires network access. Reports status codes; exits non-zero on failures.
import { SOURCES } from '../src/content/sources.ts'

const entries = Object.values(SOURCES)
const results = []
const limit = 8
let i = 0
async function check(s) {
  const opts = { redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (link check)' }, signal: AbortSignal.timeout(20000) }
  try {
    let res = await fetch(s.url, { ...opts, method: 'HEAD' })
    if (res.status >= 400) res = await fetch(s.url, { ...opts, method: 'GET' })
    return { id: s.id, url: s.url, status: res.status, final: res.url }
  } catch (e) {
    return { id: s.id, url: s.url, status: 0, error: String(e.cause?.code ?? e.message) }
  }
}
async function worker() {
  while (i < entries.length) {
    const s = entries[i++]
    results.push(await check(s))
  }
}
await Promise.all(Array.from({ length: limit }, worker))
const bad = results.filter((r) => r.status === 0 || r.status >= 400)
for (const r of results.sort((a, b) => a.id.localeCompare(b.id))) {
  const flag = r.status === 0 || r.status >= 400 ? 'FAIL' : 'ok  '
  console.log(`${flag} ${r.status} ${r.id} ${r.url}${r.final && r.final !== r.url ? ' -> ' + r.final : ''}${r.error ? ' ' + r.error : ''}`)
}
console.log(`\n${results.length - bad.length}/${results.length} reachable`)
process.exit(bad.length ? 1 : 0)
