import { useEffect, useRef } from 'react'

interface Props {
  name: string
  content: string
  onClose: () => void
}

/**
 * A working nano. Read-only, because the filesystem is, but it opens real files
 * with real chrome and — the important part — it exits.
 *
 * `vim`'s joke is that you cannot leave. `nano` should therefore actually work,
 * or the pair is just two jokes.
 */
export default function Editor({ name, content, onClose }: Props) {
  const paneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    paneRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      // ^X exits, as it says on the footer. Escape and q for anyone who did not
      // grow up with this.
      if ((event.ctrlKey && event.key.toLowerCase() === 'x') || event.key === 'Escape' || event.key === 'q') {
        event.preventDefault()
        onClose()
      }
      if (event.ctrlKey && event.key.toLowerCase() === 'o') event.preventDefault()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  const lines = content === '' ? [''] : content.replace(/\n$/, '').split('\n')

  return (
    <div
      ref={paneRef}
      tabIndex={-1}
      role="dialog"
      aria-label={`nano: ${name}`}
      className="fixed inset-0 z-50 flex flex-col bg-bg font-mono text-sm outline-none"
    >
      <div className="flex shrink-0 items-baseline gap-4 bg-fg-dim px-3 py-1 text-bg">
        <span className="font-medium">GNU nano 7.2</span>
        <span className="flex-1 truncate text-center">{name}</span>
        <span className="hidden sm:inline">Read Only</span>
      </div>

      <div className="flex-1 overflow-auto px-3 py-2">
        {lines.map((l, i) => (
          <div key={i} className="flex gap-3">
            <span className="w-8 shrink-0 select-none text-right text-fg-faint">{i + 1}</span>
            <span className="whitespace-pre-wrap break-words text-fg">{l === '' ? ' ' : l}</span>
          </div>
        ))}
      </div>

      <div className="shrink-0 px-3 py-2 text-xs text-fg-dim">
        <button onClick={onClose} className="mr-4 hover:text-accent">
          <span className="bg-fg-dim px-1 text-bg">^X</span> Exit
        </button>
        <span className="mr-4">
          <span className="bg-fg-dim px-1 text-bg">^O</span> Write Out
        </span>
        <span className="text-fg-faint">read-only file system</span>
      </div>
    </div>
  )
}
