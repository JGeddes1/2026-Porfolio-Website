import { profile } from '../../lib/content'
import Availability from '../components/Availability'

const labels: Record<string, string> = {
  email: 'Email', github: 'GitHub', linkedin: 'LinkedIn', website: 'Website',
}

export default function Contact() {
  const entries = Object.entries(profile.contact).filter(([, v]) => v && v !== 'TODO')

  return (
    <div className="max-w-2xl space-y-10">
      <header>
        <p className="font-mono text-xs text-accent">/etc/contact.conf</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Contact</h1>
        <div className="mt-4"><Availability /></div>
      </header>

      <ul className="divide-y divide-fg-faint/20 border-y border-fg-faint/20">
        {entries.map(([key, value]) => (
          <li key={key}>
            <a
              href={key === 'email' ? `mailto:${value}` : String(value)}
              target={key === 'email' ? undefined : '_blank'}
              rel={key === 'email' ? undefined : 'noopener noreferrer'}
              className="group flex items-baseline gap-4 py-4 transition-colors"
            >
              <span className="w-24 shrink-0 font-mono text-xs text-fg-faint">{labels[key] ?? key}</span>
              <span className="break-all text-fg-dim transition-colors group-hover:text-accent">
                {String(value).replace(/^https?:\/\//, '')}
              </span>
              <span aria-hidden className="ml-auto text-fg-faint transition-colors group-hover:text-accent">→</span>
            </a>
          </li>
        ))}
      </ul>

      <p className="text-sm leading-relaxed text-fg-dim">
        Based in {profile.location}. Happy to talk about infrastructure, digital
        preservation, or why a backup nobody has restored from is not a backup.
      </p>
    </div>
  )
}
