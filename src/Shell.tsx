import { useCallback, useEffect, useState } from 'react'
import { IconBook, IconGitHub, IconInfo, IconLink, IconMap, IconMenu, IconMoon, IconSearch, IconSun } from './components/Icons'
import { SearchDialog } from './components/SearchDialog'
import { SheetFooter } from './components/SheetFooter'
import { Sidebar } from './components/Sidebar'
import { Wordmark } from './components/Wordmark'
import { AboutPage } from './pages/AboutPage'
import { Home } from './pages/Home'
import { LessonPage } from './pages/LessonPage'
import { NotFound } from './pages/NotFound'
import { SourcesPage } from './pages/SourcesPage'
import { TopicPage } from './pages/TopicPage'
import { LESSONS, LESSON_BY_SLUG } from './content'
import { useLayout } from './lib/layout'
import { installLinkInterceptor, lessonHref, useRoute } from './lib/router'
import { progressActions, useProgress, useReducedMotion, useTheme } from './lib/store'

const CREDIT_URL = 'https://github.com/wasique11'

export default function Shell() {
  const route = useRoute()
  const layout = useLayout()
  const desktop = layout.mode === 'desktop'
  const [navOpen, setNavOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const reduced = useReducedMotion()
  const theme = useTheme()
  const progress = useProgress()

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#121a22' : '#efeee6')
  }, [theme])
  useEffect(() => {
    document.documentElement.dataset.layout = layout.mode
  }, [layout.mode])
  useEffect(() => installLinkInterceptor(), [])
  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? 'reduce' : 'full'
  }, [reduced])

  // Close the course drawer on navigation, and when the layout gains a sidebar.
  const routeKey = JSON.stringify(route) + layout.mode
  const [lastRouteKey, setLastRouteKey] = useState(routeKey)
  if (routeKey !== lastRouteKey) {
    setLastRouteKey(routeKey)
    setNavOpen(false)
  }

  const openSearch = useCallback(() => {
    setNavOpen(false)
    setSearchOpen(true)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      const typing = t.closest('input, textarea, select, [contenteditable="true"]')
      if (!typing && (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'))) {
        e.preventDefault()
        openSearch()
      }
      if (e.key === 'Escape' && navOpen) setNavOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openSearch, navOpen])

  let page: React.ReactNode
  let hasRail = false
  switch (route.name) {
    case 'home':
      page = <Home />
      break
    case 'lesson':
      page = <LessonPage slug={route.slug} />
      hasRail = !!LESSON_BY_SLUG[route.slug]
      break
    case 'topic':
      page = <TopicPage id={route.id} />
      break
    case 'sources':
      page = <SourcesPage />
      break
    case 'about':
      page = <AboutPage />
      break
    default:
      page = <NotFound path={route.path} />
  }

  const resume = progress.last && LESSON_BY_SLUG[progress.last] ? progress.last : LESSONS[0].slug
  const tabs = [
    { href: route.name === 'lesson' ? lessonHref(route.slug) : lessonHref(resume), label: 'Learn', icon: <IconBook />, active: route.name === 'lesson' },
    { href: '/', label: 'Course map', icon: <IconMap />, active: route.name === 'home' || route.name === 'topic' },
    { href: '/sources', label: 'Sources', icon: <IconLink />, active: route.name === 'sources' },
    { href: '/about', label: 'About', icon: <IconInfo />, active: route.name === 'about' },
  ]

  const windowStyle = desktop ? ({ zoom: layout.zoom, width: `${layout.width}px`, height: `${layout.height}px` } as React.CSSProperties) : undefined

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="window" style={windowStyle}>
        <header className="topbar">
          {!desktop && (
            <button
              type="button"
              className="menu-btn"
              aria-label="Course menu"
              aria-expanded={navOpen}
              aria-controls="curriculum-nav"
              onClick={() => setNavOpen(true)}
            >
              <IconMenu />
            </button>
          )}
          <Wordmark />
          {desktop && (
            <nav className="tabs" aria-label="Site">
              {tabs.map((t) => (
                <a key={t.label} href={t.href} className={`tab ${t.active ? 'is-active' : ''}`} aria-current={t.active ? 'page' : undefined}>
                  {t.icon}
                  <span>{t.label}</span>
                </a>
              ))}
            </nav>
          )}
          <div className="topbar-end">
            <button type="button" className="search" onClick={openSearch} aria-haspopup="dialog" aria-label="Search lessons">
              <IconSearch size={16} />
              <span className="search-label" aria-hidden="true">
                Search lessons
              </span>
              <kbd aria-hidden="true">Ctrl K</kbd>
            </button>
            <button
              type="button"
              className="tool-btn"
              onClick={() => progressActions.setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? <IconSun /> : <IconMoon />}
            </button>
            <a className="credit" href={CREDIT_URL} target="_blank" rel="noopener noreferrer" aria-label="Designed by wasique11, GitHub profile (opens in a new tab)">
              <span className="credit-mark" aria-hidden="true">
                <IconGitHub />
              </span>
              <span className="credit-text" aria-hidden="true">
                <small>designed by</small>
                <b>@wasique11</b>
              </span>
            </a>
          </div>
        </header>
        <div className={`body ${desktop ? 'has-sidebar' : ''}`}>
          {navOpen && !desktop && <button type="button" className="scrim" aria-label="Close course menu" onClick={() => setNavOpen(false)} />}
          <Sidebar route={route} open={desktop || navOpen} docked={desktop} onClose={() => setNavOpen(false)} />
          <main className={`workspace ${hasRail ? 'has-rail' : ''}`} id="main" tabIndex={-1}>
            {hasRail ? (
              page
            ) : (
              <div className="sheet is-page">
                <div className="page-inner">{page}</div>
                <SheetFooter />
              </div>
            )}
          </main>
        </div>
      </div>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
