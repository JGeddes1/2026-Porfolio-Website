interface Props {
  onRun: (command: string) => void
}

/**
 * Tap targets for touch devices — DESIGN.md §6.6.
 *
 * Typing into a fake shell on a phone keyboard is hostile, so on coarse
 * pointers the common commands become buttons. The input stays available for
 * anyone who wants it.
 */
const COMMANDS: [string, string][] = [
  ['ls', 'list here'],
  ['cd ..', 'go up'],
  ['whoami', 'who I am'],
  ['cat ~/about.txt', 'about me'],
  ['ls /var/log/career', 'jobs'],
  ['ls /srv/projects', 'projects'],
  ['contact', 'contact'],
  ['tour', 'guided tour'],
  ['help', 'all commands'],
  ['startx', 'normal site'],
]

export default function CommandPalette({ onRun }: Props) {
  return (
    <nav aria-label="Common commands" className="mt-6 border-t border-fg-faint/25 pt-4">
      <p className="mb-3 font-mono text-xs text-fg-faint">tap a command</p>
      <ul className="flex flex-wrap gap-2">
        {COMMANDS.map(([command, label]) => (
          <li key={command}>
            <button
              data-run
              onClick={() => onRun(command)}
              className="rounded border border-fg-faint/40 px-2.5 py-1.5 text-left transition-colors active:border-accent active:text-accent"
            >
              <span className="block font-mono text-xs text-accent-2">{command}</span>
              <span className="block text-[11px] text-fg-faint">{label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
