import type { LogLine } from '../../types'

const levelClass: Record<string, string> = {
  INFO: 'text-accent-2',
  WARN: 'text-warn',
  OK: 'text-ok',
  ERROR: 'text-error',
}

/**
 * Career log lines, rendered as the log file they are. Scrolls inside its own
 * container so a long message never forces the page sideways.
 */
export default function LogLines({ lines }: { lines: LogLine[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-fg-faint/25 bg-bg-panel">
      <pre className="min-w-max p-4 font-mono text-xs leading-loose">
        {lines.map((line, i) => (
          <div key={i}>
            <span className="text-fg-faint">{line.ts.replace('T', ' ')}</span>{' '}
            <span className={levelClass[line.level] ?? 'text-fg-dim'}>
              [{line.level.padEnd(5)}]
            </span>{' '}
            <span className="text-fg-dim">{line.event.padEnd(10)}</span>
            <span className="text-fg">{line.msg}</span>
          </div>
        ))}
      </pre>
    </div>
  )
}
