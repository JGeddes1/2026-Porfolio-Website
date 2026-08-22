import { profile, skillsByCategory } from '../../lib/content'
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
