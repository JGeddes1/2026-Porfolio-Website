import { Link, useParams } from 'react-router'
import { projects } from '../../lib/content'
import Markdown from '../components/Markdown'

export default function ProjectDetail() {
  const { slug } = useParams()
  const index = projects.findIndex(p => p.slug === slug)
  const project = projects[index]

  if (!project) {
    return (
      <p className="text-fg-dim">
        No such project.{' '}
        <Link to="/projects" className="text-accent-2 hover:underline">Back to /srv/projects</Link>
      </p>
    )
  }

  const previous = projects[index - 1]
  const next = projects[index + 1]

  // Small UI captures sit together on a row; full screenshots stack. Rendering
  // a 173px panel at full column width is what made them blurry.
  const images = project.images ?? []
  const small = images.filter(i => (i.width ?? 9999) < 480)
  const large = images.filter(i => (i.width ?? 9999) >= 480)

  return (
    <article className="space-y-12">
      <header>
        <Link to="/projects" className="font-mono text-xs text-fg-dim transition-colors hover:text-accent">
          ← /srv/projects
        </Link>

        <h1 className="mt-5 text-3xl font-semibold tracking-tight">{project.title}</h1>

        <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs text-fg-faint">
          <div className="flex gap-2"><dt className="sr-only">Year</dt><dd>{project.year}</dd></div>
          <div className="flex gap-2"><dt className="sr-only">Role</dt><dd>{project.role}</dd></div>
          <div className="flex gap-2">
            <dt className="sr-only">Status</dt>
            <dd className={project.status === 'live' ? 'text-ok' : 'text-fg-faint'}>{project.status}</dd>
          </div>
        </dl>

        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-fg-dim">{project.summary}</p>

        <ul className="mt-6 flex flex-wrap gap-1.5">
          {project.stack.map(item => (
            <li key={item} className="rounded border border-fg-faint/30 px-2 py-0.5 font-mono text-[11px] text-fg-dim">
              {item}
            </li>
          ))}
        </ul>

        {(project.repo || project.url) && (
          <div className="mt-6 flex gap-5 text-sm">
            {project.repo && (
              <a href={project.repo} target="_blank" rel="noopener noreferrer"
                 className="text-accent-2 underline underline-offset-2 hover:text-accent">Repository</a>
            )}
            {project.url && (
              <a href={project.url} target="_blank" rel="noopener noreferrer"
                 className="text-accent-2 underline underline-offset-2 hover:text-accent">Live</a>
            )}
          </div>
        )}
      </header>

      <div className="max-w-2xl">
        <Markdown>{project.body}</Markdown>
      </div>

      {small.length > 0 && (
        <ul className="flex flex-wrap items-start gap-6">
          {small.map(image => (
            <li key={image.src}>
              <figure>
                <img
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  loading="lazy"
                  decoding="async"
                  className="h-auto rounded-lg border border-fg-faint/25"
                />
                <figcaption className="mt-2 max-w-[16rem] font-mono text-xs leading-relaxed text-fg-faint">
                  {image.alt}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      )}

      {large.length > 0 && (
        <ul className="space-y-8">
          {large.map(image => (
            <li key={image.src}>
              <figure>
                <img
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  loading="lazy"
                  decoding="async"
                  /* Never scale past the file's own resolution. */
                  style={image.width ? { maxWidth: `${image.width}px` } : undefined}
                  className="h-auto w-full rounded-lg border border-fg-faint/25 saturate-[0.9] transition hover:saturate-100"
                />
                <figcaption className="mt-2 max-w-prose font-mono text-xs text-fg-faint">{image.alt}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      )}

      <nav className="flex flex-col gap-4 border-t border-fg-faint/25 pt-8 sm:flex-row">
        {previous && (
          <Link to={`/projects/${previous.slug}`} className="group text-sm">
            <span className="font-mono text-xs text-fg-faint">← previous</span>
            <span className="mt-1 block text-fg-dim transition-colors group-hover:text-accent">
              {previous.title}
            </span>
          </Link>
        )}
        {next && (
          <Link to={`/projects/${next.slug}`} className="group text-sm sm:ml-auto sm:text-right">
            <span className="font-mono text-xs text-fg-faint">next →</span>
            <span className="mt-1 block text-fg-dim transition-colors group-hover:text-accent">
              {next.title}
            </span>
          </Link>
        )}
      </nav>
    </article>
  )
}
