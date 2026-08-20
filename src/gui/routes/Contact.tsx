import content from '../../content/content.json'

export default function Contact() {
  const { contact, availability } = content.profile
  const entries = Object.entries(contact).filter(([, v]) => v && v !== 'TODO')

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">contact</h1>
        <p className="mt-2 text-sm text-fg-dim">/etc/contact.conf</p>
      </header>

      <p className="text-sm">
        <span className={availability.status === 'open' ? 'text-ok' : 'text-warn'}>●</span>{' '}
        <span className="text-fg-dim">{availability.note}</span>
      </p>

      <dl className="space-y-3 text-sm">
        {entries.map(([key, value]) => (
          <div key={key} className="flex gap-4">
            <dt className="w-24 shrink-0 text-fg-dim">{key}</dt>
            <dd>
              <a
                href={key === 'email' ? `mailto:${value}` : String(value)}
                className="text-accent-2 hover:underline"
              >
                {value}
              </a>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
