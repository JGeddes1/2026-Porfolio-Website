import { useState } from 'react'
import { NavLink, Link } from 'react-router'
import { setMode } from '../../lib/mode'
import { profile } from '../../lib/content'
import ThemeToggle from './ThemeToggle'

const links = [
  { to: '/about', label: 'About' },
  { to: '/career', label: 'Career' },
  { to: '/projects', label: 'Projects' },
  { to: '/contact', label: 'Contact' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)

  function toTerminal() {
    setMode('tty')
    window.location.reload()
  }

  return (
    <header className="sticky top-0 z-30 border-b border-fg-faint/25 bg-bg/80 backdrop-blur-md">
      <nav className="mx-auto flex w-full max-w-5xl items-center gap-8 px-6 py-4">
        <Link to="/" className="font-mono text-sm text-fg transition-colors hover:text-accent">
          <span className="text-accent">{profile.handle}</span>
          <span className="text-fg-dim">@</span>
          <span>{profile.host}</span>
        </Link>

        <div className="ml-auto hidden items-center gap-7 text-sm sm:flex">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                isActive ? 'text-accent' : 'text-fg-dim transition-colors hover:text-fg'}
            >
              {l.label}
            </NavLink>
          ))}
          <ThemeToggle />
          <button
            onClick={toTerminal}
            title="Browse this site as a terminal"
            className="rounded border border-fg-faint/70 px-2.5 py-1 font-mono text-xs text-fg-dim transition-colors hover:border-accent hover:text-accent"
          >
            {'>_'}
          </button>
        </div>

        <button
          onClick={() => setOpen(v => !v)}
          aria-expanded={open}
          aria-label="Menu"
          className="ml-auto font-mono text-sm text-fg-dim sm:hidden"
        >
          {open ? '[ close ]' : '[ menu ]'}
        </button>
      </nav>

      {open && (
        <div className="border-t border-fg-faint/25 px-6 py-4 sm:hidden">
          <ul className="space-y-3">
            {links.map(l => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => isActive ? 'text-accent' : 'text-fg-dim'}
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
            <li className="flex items-center gap-4 pt-1">
              <button onClick={toTerminal} className="font-mono text-xs text-fg-dim">
                {'>_'} terminal mode
              </button>
              <ThemeToggle />
            </li>
          </ul>
        </div>
      )}
    </header>
  )
}
