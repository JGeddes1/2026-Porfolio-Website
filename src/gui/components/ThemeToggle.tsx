import { useEffect, useState } from 'react'
import { resolveTheme, setTheme, type Theme } from '../../lib/theme'

export default function ThemeToggle({ className = '' }: { className?: string }) {
  const [theme, setThemeState] = useState<Theme>('dark')

  // Read after mount: the inline head script has already painted the right
  // theme, this only syncs the button's own state.
  useEffect(() => { setThemeState(resolveTheme()) }, [])

  function toggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    setThemeState(next)
  }

  return (
    <button
      onClick={toggle}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      className={`rounded border border-fg-faint/70 px-2 py-1 font-mono text-xs text-fg-dim transition-colors hover:border-accent hover:text-accent ${className}`}
    >
      {theme === 'dark' ? '☾' : '☀'}
    </button>
  )
}
