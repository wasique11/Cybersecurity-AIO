import { useSyncExternalStore } from 'react'

/**
 * Local-only learner state. Nothing leaves the browser. Stored under one
 * versioned key so a reset clears everything, and malformed data is ignored.
 */
const KEY = 'cybersecurity-aio:progress:v1'

export interface Progress {
  completed: Record<string, string>
  answers: Record<string, Record<number, number>>
  last?: string
  motion: 'system' | 'reduce' | 'full'
  theme: 'system' | 'light' | 'dark'
}

const EMPTY: Progress = { completed: {}, answers: {}, motion: 'system', theme: 'system' }

function safeStorage(): Storage | null {
  try {
    const s = window.localStorage
    const probe = '__csaio_probe__'
    s.setItem(probe, '1')
    s.removeItem(probe)
    return s
  } catch {
    return null
  }
}

function load(): Progress {
  const s = typeof window === 'undefined' ? null : safeStorage()
  if (!s) return EMPTY
  try {
    const raw = s.getItem(KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as Partial<Progress>
    return {
      completed: typeof parsed.completed === 'object' && parsed.completed ? parsed.completed : {},
      answers: typeof parsed.answers === 'object' && parsed.answers ? parsed.answers : {},
      last: typeof parsed.last === 'string' ? parsed.last : undefined,
      motion: parsed.motion === 'reduce' || parsed.motion === 'full' ? parsed.motion : 'system',
      theme: parsed.theme === 'light' || parsed.theme === 'dark' ? parsed.theme : 'system',
    }
  } catch {
    return EMPTY
  }
}

let state: Progress = load()
const listeners = new Set<() => void>()

function commit(next: Progress) {
  state = next
  const s = safeStorage()
  if (s) {
    try {
      s.setItem(KEY, JSON.stringify(next))
    } catch {
      /* storage full or blocked: keep in memory */
    }
  }
  listeners.forEach((l) => l())
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      state = load()
      cb()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(cb)
    window.removeEventListener('storage', onStorage)
  }
}

export const useProgress = () => useSyncExternalStore(subscribe, () => state, () => EMPTY)

export const progressActions = {
  setComplete(slug: string, done: boolean) {
    const completed = { ...state.completed }
    if (done) completed[slug] = new Date().toISOString()
    else delete completed[slug]
    commit({ ...state, completed })
  },
  answer(slug: string, q: number, choice: number) {
    commit({ ...state, answers: { ...state.answers, [slug]: { ...(state.answers[slug] ?? {}), [q]: choice } } })
  },
  clearAnswers(slug: string) {
    const answers = { ...state.answers }
    delete answers[slug]
    commit({ ...state, answers })
  },
  visit(slug: string) {
    if (state.last !== slug) commit({ ...state, last: slug })
  },
  setMotion(motion: Progress['motion']) {
    commit({ ...state, motion })
  },
  setTheme(theme: Progress['theme']) {
    commit({ ...state, theme })
  },
  reset() {
    commit({ ...EMPTY, motion: state.motion, theme: state.theme })
  },
  storageAvailable() {
    return safeStorage() !== null
  },
}

/** Reduced motion: explicit learner choice wins, otherwise the OS setting. */
function subscribeMedia(cb: () => void) {
  const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  mq?.addEventListener?.('change', cb)
  return () => mq?.removeEventListener?.('change', cb)
}
const systemReduced = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false)

export function useReducedMotion(): boolean {
  const p = useProgress()
  const sys = useSyncExternalStore(subscribeMedia, systemReduced, () => false)
  if (p.motion === 'reduce') return true
  if (p.motion === 'full') return false
  return sys
}

function subscribeScheme(cb: () => void) {
  const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
  mq?.addEventListener?.('change', cb)
  return () => mq?.removeEventListener?.('change', cb)
}
const systemDark = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)').matches : false)

/** Resolved colour theme: explicit choice wins, otherwise the OS setting. */
export function useTheme(): 'light' | 'dark' {
  const p = useProgress()
  const sys = useSyncExternalStore(subscribeScheme, systemDark, () => false)
  if (p.theme === 'light' || p.theme === 'dark') return p.theme
  return sys ? 'dark' : 'light'
}
