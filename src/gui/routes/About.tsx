import { certifications, education, formatKnownDate, profile, skillsByCategory, talks } from '../../lib/content'
import SectionHeading from '../components/SectionHeading'

const categoryLabel: Record<string, string> = {
  systems: 'Systems', lang: 'Languages', data: 'Data',
  platform: 'Platforms', tooling: 'Tooling', config: 'Configuration',
}

export default function About() {
  const categories = Object.entries(skillsByCategory)
    .map(([key, list]) => [key, [...list].sort((a, b) => b.level - a.level)] as const)
    .sort((a, b) => b[1][0]!.level - a[1][0]!.level)

  return (
    <div className="space-y-20">
      <section>
        <p className="font-mono text-xs text-accent">~/about.txt</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">About</h1>
        <div className="mt-8 max-w-2xl space-y-5">
          {profile.about.split('\n\n').map((para, i) => (
            <p key={i} className="leading-relaxed text-fg-dim">{para}</p>
          ))}
        </div>
      </section>

      {talks.length > 0 && (
        <section>
          <SectionHeading path="/opt/talks">Talks and conferences</SectionHeading>
          <ol className="space-y-6">
            {talks.map(talk => (
              <li key={talk.slug} className="border-l-2 border-fg-faint/30 pl-5">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <h3 className="font-medium text-fg">{talk.title}</h3>
                  <span className="ml-auto font-mono text-xs text-fg-faint">
                    {formatKnownDate(talk.date, talk.precision)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-accent">{talk.event}</p>
                <p className="mt-1 font-mono text-xs text-fg-faint">
                  {talk.role}{talk.location ? ` · ${talk.location}` : ''}
                </p>
                {talk.organiser && (
                  <p className="mt-1 text-xs text-fg-faint">{talk.organiser}</p>
                )}
                <div className="mt-3 space-y-3">
                  {talk.summary.split('\n\n').map((para, i) => (
                    <p key={i} className="text-sm leading-relaxed text-fg-dim">{para}</p>
                  ))}
                </div>
                {talk.url && (
                  <a href={talk.url} target="_blank" rel="noopener noreferrer"
                     className="mt-3 inline-block text-sm text-accent-2 underline underline-offset-2 hover:text-accent">
                    Write-up of the event →
                  </a>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      {education.length > 0 && (
        <section>
          <SectionHeading path="/opt/education">Education</SectionHeading>
          <ol className="space-y-5">
            {education.map(entry => (
              <li key={entry.slug} className="border-l-2 border-fg-faint/30 pl-5">
                <h3 className="font-medium text-fg">
                  {entry.qualification} {entry.subject}
                </h3>
                <p className="mt-1 text-sm text-accent">{entry.institution}</p>
                <p className="mt-1 font-mono text-xs text-fg-faint">
                  {entry.start ? `${entry.start.slice(0, 4)}–` : ''}{entry.end?.slice(0, 4) ?? ''}
                  {entry.grade && <span className="ml-3 text-fg-dim">{entry.grade}</span>}
                </p>
                {entry.note && <p className="mt-2 text-sm leading-relaxed text-fg-dim">{entry.note}</p>}

                {entry.subjects && entry.subjects.length > 0 && (
                  <ul className="mt-4 space-y-1.5">
                    {entry.subjects.map(item => (
                      <li key={item} className="flex gap-2.5 text-sm text-fg-dim">
                        <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {entry.dissertation && (
                  <div className="mt-5 rounded-lg border border-fg-faint/25 bg-bg-panel/50 p-4">
                    <p className="font-mono text-[11px] uppercase tracking-widest text-fg-faint">Dissertation</p>
                    <p className="mt-1.5 font-medium text-fg">{entry.dissertation.title}</p>
                    <div className="mt-2 space-y-3">
                      {entry.dissertation.summary.split('\n\n').map((para, i) => (
                        <p key={i} className="text-sm leading-relaxed text-fg-dim">{para}</p>
                      ))}
                    </div>
                  </div>
                )}

                {entry.modules && entry.modules.length > 0 && (
                  <details className="group mt-4">
                    <summary className="cursor-pointer font-mono text-xs text-fg-faint transition-colors hover:text-accent">
                      modules ({entry.modules.length}) <span className="group-open:hidden">▸</span><span className="hidden group-open:inline">▾</span>
                    </summary>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {entry.modules.map(item => (
                        <li key={item} className="rounded border border-fg-faint/30 px-2 py-0.5 font-mono text-[11px] text-fg-dim">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      {certifications.length > 0 && (
        <section>
          <SectionHeading path="/opt/certifications">Certifications</SectionHeading>
          <ul className="space-y-4">
            {certifications.map(cert => (
              <li key={cert.slug} className="rounded-lg border border-fg-faint/25 bg-bg-panel/50 p-5">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <h3 className="font-medium text-fg">{cert.name}</h3>
                  {cert.code && (
                    <span className="rounded border border-fg-faint/30 px-1.5 py-0.5 font-mono text-[11px] text-fg-dim">
                      {cert.code}
                    </span>
                  )}
                  {cert.earned && (
                    <span className="ml-auto font-mono text-xs text-fg-faint">
                      {cert.precision === 'year'
                        ? new Date(cert.earned).getUTCFullYear()
                        : new Date(cert.earned).toLocaleDateString('en-GB', {
                            month: 'short', year: 'numeric', timeZone: 'UTC',
                          })}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-fg-dim">{cert.blurb}</p>
                <p className="mt-1 font-mono text-xs text-fg-faint">{cert.issuer}</p>
                {cert.image && (
                  <a href={cert.image} target="_blank" rel="noopener noreferrer"
                     className="mt-3 inline-block text-sm text-accent-2 underline underline-offset-2 hover:text-accent">
                    View certificate →
                  </a>
                )}
                {!cert.url && cert.credentialId && (
                  <p className="mt-2 break-all font-mono text-[11px] text-fg-faint">
                    id {cert.credentialId}
                  </p>
                )}
                {cert.url && (
                  <a
                    href={cert.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-sm text-accent-2 underline underline-offset-2 hover:text-accent"
                  >
                    Verify credential →
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <SectionHeading path="/usr/local/bin">Skills</SectionHeading>
        <p className="mb-8 max-w-2xl text-sm text-fg-dim">
          Levels are self-assessed and deliberately uneven — the low numbers are
          as informative as the high ones.
        </p>

        <div className="space-y-10">
          {categories.map(([category, list]) => (
            <div key={category}>
              <h3 className="font-mono text-xs uppercase tracking-widest text-fg-faint">
                {categoryLabel[category] ?? category}
              </h3>
              <ul className="mt-4 space-y-4">
                {list.map(skill => (
                  <li key={skill.name}>
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-sm text-fg">{skill.name}</span>
                      <span className="ml-auto font-mono text-xs text-fg-faint">{skill.level}%</span>
                    </div>
                    {/* df -h style gauge — DESIGN.md §8 */}
                    <div
                      role="meter"
                      aria-valuenow={skill.level}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${skill.name} proficiency`}
                      className="mt-1.5 h-1 overflow-hidden rounded-full bg-bg-raised"
                    >
                      <div className="h-full rounded-full bg-accent" style={{ width: `${skill.level}%` }} />
                    </div>
                    <p className="mt-1.5 text-sm text-fg-dim">{skill.blurb}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
