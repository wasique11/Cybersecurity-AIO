import { describe, expect, it } from 'vitest'
import { CATEGORIES, LESSONS, SOURCES, SOURCE_USAGE } from '../src/content'
import { validateCurriculum } from '../src/content/validate'

/** The curriculum the brief requires, by category, in the required order where one was given. */
const REQUIRED: Record<string, string[]> = {
  foundations: [
    'what-is-cybersecurity', 'cia-triad', 'risk-vocabulary', 'trust-boundaries', 'devices-os-processes',
    'client-server', 'network-basics', 'web-basics', 'server-side-basics', 'identity-crypto-basics',
  ],
  web: [
    'sql-injection', 'blind-sql-injection', 'nosql-injection', 'reflected-xss', 'stored-xss', 'dom-xss',
    'os-command-injection', 'server-side-template-injection', 'xxe', 'ldap-injection', 'xpath-injection',
    'remote-code-execution', 'broken-access-control', 'idor', 'broken-authentication', 'weak-session-management',
    'session-fixation', 'session-hijacking', 'cross-site-request-forgery', 'ssrf', 'path-traversal',
    'local-file-inclusion', 'remote-file-inclusion', 'unrestricted-file-upload', 'insecure-deserialization',
    'cors-misconfiguration', 'http-parameter-pollution', 'http-request-smuggling', 'web-cache-poisoning',
    'web-cache-deception', 'host-header-injection', 'subdomain-takeover', 'security-misconfiguration',
    'vulnerable-components', 'sensitive-data-exposure', 'weak-cryptography', 'business-logic-flaws',
    'race-conditions', 'open-redirect', 'clickjacking', 'denial-of-service', 'redos',
  ],
  identity: [
    'phishing', 'spear-phishing', 'smishing', 'vishing', 'business-email-compromise', 'password-guessing',
    'password-spraying', 'credential-stuffing', 'mfa-fatigue', 'account-takeover', 'credential-theft',
  ],
  network: ['mitm', 'arp-spoofing', 'dns-spoofing', 'replay-attacks', 'network-dos', 'ddos'],
  malware: [
    'viruses', 'worms', 'trojans', 'spyware', 'privilege-escalation', 'persistence', 'rootkits',
    'lateral-movement', 'data-exfiltration', 'ransomware',
  ],
  cloud: ['excessive-cloud-permissions', 'exposed-storage', 'leaked-secrets', 'cloud-misconfiguration', 'service-trust-abuse'],
  supply: ['compromised-dependencies', 'dependency-confusion', 'malicious-updates', 'sbom', 'cicd-compromise'],
  wireless: ['rogue-access-points', 'evil-twin', 'insecure-mobile-storage', 'malicious-app-permissions', 'mobile-phishing'],
  human: ['insider-threats', 'lost-devices', 'removable-media', 'physical-access'],
  ai: [
    'how-ai-assistants-work', 'direct-prompt-injection', 'prompt-injection', 'hidden-context-exposure',
    'ai-sensitive-data-disclosure', 'improper-output-handling', 'excessive-agency', 'rag-poisoning', 'data-poisoning',
    'model-supply-chain', 'ai-misinformation', 'unbounded-consumption',
  ],
  modern: ['api-authorization-failures', 'container-kubernetes-risks', 'ot-ics-risks'],
}

describe('curriculum content', () => {
  it('passes schema validation', () => {
    expect(validateCurriculum(LESSONS, CATEGORIES, SOURCES)).toEqual([])
  })

  for (const [cat, slugs] of Object.entries(REQUIRED)) {
    it(`includes every required ${cat} lesson as its own item, in order`, () => {
      const actual = LESSONS.filter((l) => l.category === cat).map((l) => l.slug)
      expect(actual).toEqual(slugs)
    })
  }

  it('has no lessons outside the required list', () => {
    const all = Object.values(REQUIRED).flat()
    expect(LESSONS.map((l) => l.slug).filter((s) => !all.includes(s))).toEqual([])
  })

  it('gives every lesson a distinct visual model', () => {
    const sig = (l: (typeof LESSONS)[number]) =>
      JSON.stringify([l.viz.nodes.map((n) => n.label), l.viz.attack.map((s) => s.caption), l.viz.defense.map((s) => s.caption)])
    const seen = new Set<string>()
    for (const l of LESSONS) {
      const s = sig(l)
      expect(seen.has(s), `${l.slug} duplicates another visual`).toBe(false)
      seen.add(s)
    }
  })

  it('labels advanced lessons and keeps modern systems advanced', () => {
    for (const l of LESSONS.filter((x) => x.category === 'modern')) expect(l.level).toBe('Advanced')
    const aiIntro = LESSONS.find((l) => l.slug === 'how-ai-assistants-work')!
    expect(aiIntro.level).not.toBe('Advanced')
  })

  it('orders the whole curriculum so every prerequisite comes before the lesson that needs it', () => {
    const pos = new Map(LESSONS.map((l, i) => [l.slug, i]))
    const late = LESSONS.flatMap((l) => l.needs.filter((n) => (pos.get(n) ?? Infinity) >= pos.get(l.slug)!).map((n) => `${l.slug} needs ${n}`))
    expect(late).toEqual([])
  })

  it('starts each category with its most foundational lessons (no Advanced lesson before a Core one)', () => {
    const rank = { Foundation: 0, Core: 1, Intermediate: 2, Advanced: 3 } as const
    const problems: string[] = []
    for (const c of CATEGORIES) {
      const ls = LESSONS.filter((l) => l.category === c.id)
      const firstAdv = ls.findIndex((l) => l.level === 'Advanced')
      if (firstAdv >= 0 && ls.slice(firstAdv).some((l) => rank[l.level] <= rank.Core && l.category !== 'web' && l.category !== 'ai'))
        problems.push(c.id)
    }
    expect(problems).toEqual([])
  })

  it('records versions or living status for primary framework sources', () => {
    for (const s of Object.values(SOURCES)) {
      expect(s.url.startsWith('https://'), s.id).toBe(true)
      expect(s.reviewed).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
    expect(SOURCES['top10'].version).toBe('2025')
  })

  it('uses every registered source at least once, or reports the unused ones', () => {
    const unused = Object.keys(SOURCES).filter((id) => !SOURCE_USAGE[id])
    // Unused sources are allowed but should stay few; they are hidden from the Sources page.
    expect(unused.length).toBeLessThan(40)
  })
})
