import content from '../../content/content.json'

const levelColor: Record<string, string> = {
  INFO: 'text-accent-2',
  WARN: 'text-warn',
  OK: 'text-ok',
  ERROR: 'text-error',
}

export default function Career() {
  const { jobs } = content.career

  return (
    <div className="space-y-12">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">career</h1>
        <p className="mt-2 text-sm text-fg-dim">/var/log/career — every entry is a real log line</p>
      </header>

      {jobs.map(job => (
        <article key={job.slug} className="border-l-2 border-fg-faint/50 pl-6">
          <h2 className="text-lg font-medium">{job.role}</h2>
          <p className="text-sm text-accent">{job.org}</p>
          <p className="mt-1 text-xs text-fg-dim">
            {job.start} → {job.end ?? 'present'}
          </p>
          <p className="mt-4 max-w-2xl text-sm text-fg-dim">{job.summary}</p>

          <div className="mt-5 overflow-x-auto rounded border border-fg-faint/40 bg-bg-panel p-4">
            <pre className="text-xs leading-relaxed">
              {job.logLines.map((l, i) => (
                <div key={i}>
                  <span className="text-fg-faint">{l.ts.replace('T', ' ')}</span>{' '}
                  <span className={levelColor[l.level] ?? 'text-fg-dim'}>
                    [{l.level.padEnd(5)}]
                  </span>{' '}
                  <span className="text-fg-dim">{l.event.padEnd(9)}</span>{' '}
                  <span>{l.msg}</span>
                </div>
              ))}
            </pre>
          </div>
        </article>
      ))}
    </div>
  )
}
