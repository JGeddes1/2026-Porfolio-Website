/**
 * Mode selection — DESIGN.md §2.
 *
 * Terminal is the default on desktop; GUI is the default on mobile, under
 * reduced-motion, and for anything without JS (prerendered HTML is GUI markup,
 * so crawlers and no-JS visitors never meet a black box).
 */
export type Mode = 'tty' | 'gui'

const KEY = 'portfolio.mode'

export function defaultMode(): Mode {
  if (typeof window === 'undefined') return 'gui'
  const params = new URLSearchParams(window.location.search)
  if (params.get('gui') === '1') return 'gui'
  if (params.get('tty') === '1') return 'tty'

  const stored = window.localStorage.getItem(KEY)
  if (stored === 'tty' || stored === 'gui') return stored

  const coarse = window.matchMedia('(pointer: coarse)').matches
  const narrow = window.matchMedia('(max-width: 767px)').matches
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return coarse || narrow || reduced ? 'gui' : 'tty'
}

export function setMode(mode: Mode) {
  if (typeof window !== 'undefined') window.localStorage.setItem(KEY, mode)
}

export function hasBooted(): boolean {
  return typeof window !== 'undefined' && window.sessionStorage.getItem('portfolio.booted') === '1'
}

export function markBooted() {
  if (typeof window !== 'undefined') window.sessionStorage.setItem('portfolio.booted', '1')
}

/** The welcome card is shown once ever, not once per session. */
export function hasBeenWelcomed(): boolean {
  return typeof window !== 'undefined' && window.localStorage.getItem('portfolio.welcomed') === '1'
}

export function markWelcomed() {
  if (typeof window !== 'undefined') window.localStorage.setItem('portfolio.welcomed', '1')
}

export function isTouch(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
}
