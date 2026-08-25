import { Link } from 'react-router'
import type { Project } from '../../types'

interface Props {
  project: Project
  /** Match the surrounding document outline; 3 under a section, 2 under an h1. */
  headingLevel?: 2 | 3
}

export default function ProjectCard({ project, headingLevel = 3 }: Props) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'

  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group flex h-full flex-col rounded-lg border border-fg-faint/25 bg-bg-panel/50 p-6 transition-colors hover:border-accent/50 hover:bg-bg-panel"
    >
      <div className="flex items-baseline gap-3">
        <Heading className="font-medium text-fg transition-colors group-hover:text-accent">
          {project.title}
        </Heading>
        <span className="ml-auto font-mono text-xs text-fg-faint">{project.year}</span>
      </div>

      <p className="mt-3 flex-1 text-sm leading-relaxed text-fg-dim">{project.summary}</p>

      <ul className="mt-5 flex flex-wrap gap-1.5">
        {project.stack.slice(0, 5).map(item => (
          <li key={item} className="rounded border border-fg-faint/30 px-2 py-0.5 font-mono text-[11px] text-fg-dim">
            {item}
          </li>
        ))}
        {project.stack.length > 5 && (
          <li className="px-1 py-0.5 font-mono text-[11px] text-fg-faint">
            +{project.stack.length - 5}
          </li>
        )}
      </ul>
    </Link>
  )
}
