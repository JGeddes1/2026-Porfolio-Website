import content from '../../content/content.json'

export default function About() {
  const { profile, skills } = content
  const byCategory = skills.reduce<Record<string, typeof skills>>((acc, s) => {
    (acc[s.category] ??= []).push(s)
    return acc
  }, {})

  return (
    <div className="space-y-12">
      <section>
        <h1 className="text-3xl font-bold tracking-tight">about</h1>
        <div className="mt-5 max-w-2xl space-y-4 text-fg-dim">
          {profile.about.split('\n\n').map((para, i) => <p key={i}>{para}</p>)}
        </div>
      </section>

      <section>
        <h2 className="text-sm text-fg-dim">skills — /usr/local/bin</h2>
        <div className="mt-5 space-y-8">
          {Object.entries(byCategory).map(([cat, list]) => (
            <div key={cat}>
              <h3 className="text-xs uppercase tracking-widest text-fg-faint">{cat}</h3>
              <ul className="mt-3 space-y-2">
                {list.map(s => (
                  <li key={s.name} className="flex items-center gap-4 text-sm">
                    <span className="w-28 shrink-0">{s.name}</span>
                    {/* df -h style gauge — DESIGN.md §8 */}
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-bg-raised">
                      <span className="block h-full bg-accent" style={{ width: `${s.level}%` }} />
                    </span>
                    <span className="w-10 shrink-0 text-right text-xs text-fg-dim">{s.level}%</span>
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
