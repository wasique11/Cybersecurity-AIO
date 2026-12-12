import { useSyncExternalStore } from 'react'

/**
 * A tiny History API router. Routes are plain paths so direct loads and
 * refreshes work when the server falls back to index.html.
 */
export type Route =
  | { name: 'home' }
  | { name: 'lesson'; slug: string }
  | { name: 'topic'; id: string }
  | { name: 'sources' }
  | { name: 'about' }
  | { name: 'notfound'; path: string }

const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())

function subscribe(cb: () => void) {
  listeners.add(cb)
  window.addEventListener('popstate', cb)
  return () => {
    listeners.delete(cb)
    window.removeEventListener('popstate', cb)
  }
}

const getPath = () => window.location.pathname + window.location.hash

export function parseRoute(pathname: string): Route {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/') return { name: 'home' }
  if (path === '/sources') return { name: 'sources' }
  if (path === '/about') return { name: 'about' }
  let m = path.match(/^\/learn\/([a-z0-9-]+)$/)
  if (m) return { name: 'lesson', slug: m[1] }
  m = path.match(/^\/topics\/([a-z0-9-]+)$/)
  if (m) return { name: 'topic', id: m[1] }
  return { name: 'notfound', path }
}

export function useRoute(): Route {
  const p = useSyncExternalStore(subscribe, getPath, () => '/')
  return parseRoute(p.split('#')[0])
}

export function navigate(to: string, opts: { replace?: boolean } = {}) {
  if (to === window.location.pathname + window.location.hash) return
  if (opts.replace) window.history.replaceState(null, '', to)
  else window.history.pushState(null, '', to)
  notify()
}

/** Intercept same-origin link clicks so navigation stays client-side. */
export function installLinkInterceptor() {
  const handler = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = (e.target as Element | null)?.closest?.('a')
    if (!a || a.target || a.hasAttribute('download')) return
    const href = a.getAttribute('href')
    if (!href || !href.startsWith('/') || href.startsWith('//')) return
    e.preventDefault()
    const [path, hash] = href.split('#')
    if (path === window.location.pathname && hash) {
      window.history.pushState(null, '', href)
      document.getElementById(hash)?.scrollIntoView()
      return
    }
    navigate(href)
  }
  document.addEventListener('click', handler)
  return () => document.removeEventListener('click', handler)
}

export const lessonHref = (slug: string) => `/learn/${slug}`
export const topicHref = (id: string) => `/topics/${id}`
