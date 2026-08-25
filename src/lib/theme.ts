export type Theme = 'dark' | 'light'

const KEY = 'portfolio.theme'

/**
 * Theme resolution — an explicit choice wins, otherwise follow the system.
 * The site is dark by identity, so the system is only consulted when it asks
 * for light specifically.
 */
export function resolveTheme(): Theme {
  if (typeof window === 'undefined') return 'dark'
  const stored = window.localStorage.getItem(KEY)
  if (stored === 'dark' || stored === 'light') return stored
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
}

export function setTheme(theme: Theme) {
  window.localStorage.setItem(KEY, theme)
  applyTheme(theme)
}
