import { projects } from '../../lib/content'
import ProjectCard from '../components/ProjectCard'

export default function Projects() {
  return (
    <div className="space-y-10">
      <header>
        <p className="font-mono text-xs text-accent">/srv/projects</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Projects</h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-fg-dim">
          Infrastructure, automation and the occasional tool built because the
          existing ones did not fit.
        </p>
      </header>

      <ul className="grid gap-4 sm:grid-cols-2">
        {projects.map(project => (
          <li key={project.slug}><ProjectCard project={project} headingLevel={2} /></li>
        ))}
      </ul>
    </div>
  )
}
