import { Link } from 'react-router'
import content from '../../content/content.json'

export default function Home() {
  const { profile, projects } = content
  const featured = projects.filter(p => p.featured)

  return (
    <div className="space-y-14">
      <section>
        <p className="text-sm text-accent glow">{profile.role}</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">{profile.name}</h1>
        <p className="mt-5 max-w-2xl text-lg text-fg-dim">{profile.tagline}</p>
      </section>

      <section>
        <h2 className="text-sm text-fg-dim">selected work</h2>
        <ul className="mt-5 space-y-3">
          {featured.map(p => (
            <li key={p.slug}>
              <Link
                to={`/projects/${p.slug}`}
                className="block rounded border border-fg-faint/50 p-5 transition-colors hover:border-accent/60"
              >
                <span className="font-medium">{p.title}</span>
                <span className="ml-3 text-xs text-fg-dim">{p.year}</span>
                <p className="mt-2 text-sm text-fg-dim">{p.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/projects" className="mt-5 inline-block text-sm text-accent-2 hover:underline">
          all projects →
        </Link>
      </section>
    </div>
  )
}
