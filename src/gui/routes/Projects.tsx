import { Link } from 'react-router'
import content from '../../content/content.json'

export default function Projects() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">projects</h1>
        <p className="mt-2 text-sm text-fg-dim">/srv/projects</p>
      </header>

      <ul className="grid gap-4 sm:grid-cols-2">
        {content.projects.map(p => (
          <li key={p.slug}>
            <Link
              to={`/projects/${p.slug}`}
              className="flex h-full flex-col rounded border border-fg-faint/50 p-5 transition-colors hover:border-accent/60"
            >
              <span className="font-medium">{p.title}</span>
              <span className="mt-1 text-xs text-fg-dim">{p.year} · {p.role}</span>
              <p className="mt-3 text-sm text-fg-dim">{p.summary}</p>
              <span className="mt-auto pt-4 text-xs text-fg-faint">{p.stack.join(' · ')}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
