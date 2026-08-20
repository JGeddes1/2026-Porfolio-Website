import { NavLink } from 'react-router'
import { setMode } from '../../lib/mode'

const links = [
  { to: '/', label: 'home', end: true },
  { to: '/about', label: 'about' },
  { to: '/career', label: 'career' },
  { to: '/projects', label: 'projects' },
  { to: '/contact', label: 'contact' },
]

export default function Nav() {
  return (
    <header className="sticky top-0 z-30 border-b border-fg-faint/40 bg-bg/85 backdrop-blur">
      <nav className="mx-auto flex w-full max-w-4xl items-center gap-6 px-6 py-4 text-sm">
        {links.map(l => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) =>
              isActive ? 'text-accent glow' : 'text-fg-dim transition-colors hover:text-fg'}
          >
            {l.label}
          </NavLink>
        ))}
        <button
          onClick={() => { setMode('tty'); window.location.reload() }}
          className="ml-auto rounded border border-fg-faint px-2.5 py-1 text-xs text-fg-dim transition-colors hover:border-accent hover:text-accent"
          title="Switch to terminal mode"
        >
          {'>_'}
        </button>
      </nav>
    </header>
  )
}
