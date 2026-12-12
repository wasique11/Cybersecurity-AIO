import { useSyncExternalStore } from 'react'

/**
 * The app has three layouts, chosen from the viewport size in CSS pixels.
 * Browser zoom changes that size, so zooming in moves the page to a roomier
 * layout instead of breaking the current one.
 *
 * desktop: course sidebar, lesson sheet, and step guide side by side. The
 *          whole window is drawn on a design canvas and scaled to fit the
 *          viewport, so proportions stay the same on any screen.
 * tablet:  sheet and step guide side by side, course in a drawer.
 * mobile:  one scrolling column with a sticky Back and Next bar.
 */
export type LayoutMode = 'desktop' | 'tablet' | 'mobile'

export interface LayoutState {
  mode: LayoutMode
  /** CSS zoom applied to the desktop canvas. 1 for other layouts. */
  zoom: number
  /** Canvas size in design pixels (desktop only). */
  width: number
  height: number
}

/** Design canvas: the desktop layout is authored for this height. */
const DESIGN_H = 940
/** The narrowest canvas that still fits sidebar, sheet, and guide comfortably. */
const MIN_W = 1440

function compute(): LayoutState {
  if (typeof window === 'undefined') return { mode: 'desktop', zoom: 1, width: 1600, height: 1000 }
  const iw = window.innerWidth
  const ih = window.innerHeight
  if (iw >= 1180 && ih >= 620) {
    const zoom = Math.max(0.66, Math.min(2.4, ih / DESIGN_H, iw / MIN_W))
    return { mode: 'desktop', zoom, width: iw / zoom, height: ih / zoom }
  }
  if (iw >= 900 && ih >= 680) return { mode: 'tablet', zoom: 1, width: iw, height: ih }
  return { mode: 'mobile', zoom: 1, width: iw, height: ih }
}

let state = compute()
const listeners = new Set<() => void>()

function update() {
  const next = compute()
  if (next.mode === state.mode && Math.abs(next.zoom - state.zoom) < 0.001 && Math.abs(next.width - state.width) < 0.5 && Math.abs(next.height - state.height) < 0.5) return
  state = next
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  if (listeners.size === 0 && typeof window !== 'undefined') {
    window.addEventListener('resize', update)
    window.visualViewport?.addEventListener('resize', update)
  }
  listeners.add(l)
  return () => {
    listeners.delete(l)
    if (listeners.size === 0 && typeof window !== 'undefined') {
      window.removeEventListener('resize', update)
      window.visualViewport?.removeEventListener('resize', update)
    }
  }
}

export function useLayout(): LayoutState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  )
}
