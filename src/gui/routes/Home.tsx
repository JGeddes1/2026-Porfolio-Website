import { Link } from 'react-router'
import { featured, profile, recentActivity } from '../../lib/content'
import ProjectCard from '../components/ProjectCard'
import SectionHeading from '../components/SectionHeading'
import Availability from '../components/Availability'

const levelClass: Record<string, string> = {
  INFO: 'text-accent-2', WARN: 'text-warn', OK: 'text-ok', ERROR: 'text-error',
}

export default function Home() {
  const activity = recentActivity(5)

  return (
    <div className="space-y-24">
      <section>
        <p className="font-mono text-sm text-accent">{profile.role}</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          {profile.name}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-fg-dim">
          {profile.tagline}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            to="/projects"
            className="rounded border border-accent/60 px-4 py-2 text-sm text-accent transition-colors hover:bg-accent/10"
          >
            See the work
          </Link>
          <Link to="/contact" className="text-sm text-fg-dim transition-colors hover:text-fg">
            Get in touch
          </Link>
          <Availability className="sm:ml-auto" />
        </div>
      </section>

      <section>
        <SectionHeading path="/srv/projects">Selected work</SectionHeading>
        <ul className="grid gap-4 sm:grid-cols-2">
          {featured.map(project => (
            <li key={project.slug}><ProjectCard project={project} /></li>
          ))}
        </ul>
        <Link to="/projects" className="mt-6 inline-block font-mono text-sm text-accent-2 hover:underline">
          ls /srv/projects →
        </Link>
      </section>

      <section>
        <SectionHeading path="/var/log/career">Recent activity</SectionHeading>
        <ul className="space-y-3">
          {activity.map((entry, i) => (
            <li key={i} className="flex flex-col gap-1 border-l-2 border-fg-faint/30 pl-4 sm:flex-row sm:gap-4">
              <span className="shrink-0 font-mono text-xs text-fg-faint sm:w-24">
                {entry.ts.slice(0, 10)}
              </span>
              <span className={`shrink-0 font-mono text-xs ${levelClass[entry.level] ?? 'text-fg-dim'} sm:w-14`}>
                {entry.level}
              </span>
              <span className="text-sm leading-relaxed text-fg-dim">{entry.msg}</span>
            </li>
          ))}
        </ul>
        <Link to="/career" className="mt-6 inline-block font-mono text-sm text-accent-2 hover:underline">
          cat /var/log/career/* →
        </Link>
      </section>
    </div>
  )
}
