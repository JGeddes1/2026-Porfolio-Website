import { Link, useParams } from 'react-router'
import content from '../../content/content.json'

export default function ProjectDetail() {
  const { slug } = useParams()
  const project = content.projects.find(p => p.slug === slug)

  if (!project) {
    return (
      <p className="text-fg-dim">
        No such project. <Link to="/projects" className="text-accent-2 hover:underline">Back to /srv/projects</Link>
      </p>
    )
  }

  return (
    <article className="space-y-8">
      <header>
        <Link to="/projects" className="text-sm text-fg-dim hover:text-accent">← projects</Link>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">{project.title}</h1>
        <p className="mt-2 text-sm text-fg-dim">{project.year} · {project.role} · {project.status}</p>
        <p className="mt-4 max-w-2xl text-lg text-fg-dim">{project.summary}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {project.stack.map(s => (
            <li key={s} className="rounded border border-fg-faint/50 px-2 py-0.5 text-xs text-fg-dim">{s}</li>
          ))}
        </ul>
      </header>

      {/* P5 swaps this for the markdown renderer + lightbox (DESIGN.md §10). */}
      <div className="max-w-2xl whitespace-pre-wrap text-sm leading-relaxed text-fg-dim">
        {project.body}
      </div>

      {project.images?.map(img => (
        <img
          key={img.src}
          src={img.src}
          alt={img.alt}
          loading="lazy"
          decoding="async"
          className="w-full rounded border border-fg-faint/40 saturate-75 transition hover:saturate-100"
        />
      ))}
    </article>
  )
}
