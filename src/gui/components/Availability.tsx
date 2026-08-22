import { profile } from '../../lib/content'

/** Availability as a live status, mirroring /proc/status in the terminal. */
export default function Availability({ className = '' }: { className?: string }) {
  const open = profile.availability.status === 'open'
  return (
    <p className={`inline-flex items-center gap-2 font-mono text-xs ${className}`}>
      <span className={`relative flex h-2 w-2 ${open ? 'text-ok' : 'text-warn'}`}>
        {open && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-60" />
        )}
        <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
      </span>
      <span className="text-fg-dim">{profile.availability.note}</span>
    </p>
  )
}
