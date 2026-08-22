import { Link } from 'react-router'
import { setMode } from '../../lib/mode'
import { profile } from '../../lib/content'

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-fg-faint/25">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-6 py-10 text-sm text-fg-dim sm:flex-row sm:items-center">
        <p className="font-mono text-xs">
          {profile.name} · {profile.location}
        </p>

        <div className="flex flex-wrap items-center gap-5 sm:ml-auto">
          <a href={profile.contact.github} className="transition-colors hover:text-accent"
             target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={profile.contact.linkedin} className="transition-colors hover:text-accent"
             target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <Link to="/contact" className="transition-colors hover:text-accent">Contact</Link>
          <button
            onClick={() => { setMode('tty'); window.location.reload() }}
            className="font-mono text-xs transition-colors hover:text-accent"
          >
            {'>_'} open the terminal
          </button>
        </div>
      </div>
    </footer>
  )
}
