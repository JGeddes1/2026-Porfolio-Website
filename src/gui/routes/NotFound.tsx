import { Link } from 'react-router'

/** Kernel panic 404 — pure text, because a real panic is text (DESIGN.md §10). */
export default function NotFound() {
  return (
    <div className="space-y-6">
      <pre className="overflow-x-auto text-xs leading-relaxed text-error">
{`[  0.000000] Kernel panic - not syncing: no such file or directory
[  0.000000] CPU: 0 PID: 1 Comm: portfolio Not tainted 6.x-jamie
[  0.000000] Call Trace:
[  0.000000]  route_lookup+0x0/0x1
[  0.000000]  ---[ end Kernel panic ]---`}
      </pre>
      <p className="text-sm text-fg-dim">
        That path does not exist.{' '}
        <Link to="/" className="text-accent-2 hover:underline">cd /</Link>
      </p>
    </div>
  )
}
