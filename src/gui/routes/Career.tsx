import { formatRange, jobs } from '../../lib/content'
import LogLines from '../components/LogLines'

export default function Career() {
  return (
    <div className="space-y-16">
      <header>
        <p className="font-mono text-xs text-accent">/var/log/career</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Career</h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-fg-dim">
          Written as system logs, because that is what a career is — a sequence of
          events with timestamps. In terminal mode these are real files, and{' '}
          <code className="rounded bg-bg-raised px-1.5 py-0.5 font-mono text-[0.9em] text-accent">grep</code>{' '}
          searches every job at once.
        </p>
      </header>

      <ol className="space-y-14">
        {jobs.map(job => (
          <li key={job.slug} className="relative border-l-2 border-fg-faint/30 pl-6">
            <span
              aria-hidden
              className={`absolute -left-[5px] top-1.5 h-2 w-2 rounded-full ${job.end ? 'bg-fg-faint' : 'bg-accent'}`}
            />

            <div className="flex flex-wrap items-baseline gap-x-3">
              <h2 className="text-lg font-medium text-fg">{job.role}</h2>
              {!job.end && (
                <span className="rounded border border-accent/40 px-1.5 py-0.5 font-mono text-[11px] text-accent">
                  current
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-accent">{job.org}</p>
            <p className="mt-1 font-mono text-xs text-fg-faint">{formatRange(job.start, job.end)}</p>

            <p className="mt-4 max-w-2xl leading-relaxed text-fg-dim">{job.summary}</p>

            {job.stack.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {job.stack.map(item => (
                  <li key={item} className="rounded border border-fg-faint/30 px-2 py-0.5 font-mono text-[11px] text-fg-dim">
                    {item}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-6">
              <LogLines lines={job.logLines} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
