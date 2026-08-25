export type Theme = 'dark' | 'light'

const KEY = 'portfolio.theme'

/**
 * Theme resolution — dark unless the visitor has explicitly chosen light via
 * the toggle. The site does not follow the OS preference: it is dark by
 * identity, not by default-until-told-otherwise.
 */
export function resolveTheme(): Theme {
  if (typeof window === 'undefined') return 'dark'
  const stored = window.localStorage.getItem(KEY)
  return stored === 'light' ? 'light' : 'dark'
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
}

export function setTheme(theme: Theme) {
  window.localStorage.setItem(KEY, theme)
  applyTheme(theme)
}
