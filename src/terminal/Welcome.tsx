import { useEffect, useRef } from 'react'

interface Props {
  onTour: () => void
  onGui: () => void
  onDismiss: () => void
}

/**
 * First-visit card — DESIGN.md §6.5. Shown once ever, not once per session.
 *
 * The single biggest risk this site carries is a visitor meeting a black box
 * and leaving. This says what the thing is in one line and offers both exits
 * before they have to work anything out.
 */
export default function Welcome({ onTour, onGui, onDismiss }: Props) {
  const firstButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    firstButton.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); onDismiss() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onDismiss])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg/80 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-title"
        className="w-full max-w-md rounded-lg border border-fg-faint/40 bg-bg-panel p-6 shadow-2xl animate-[fadeUp_220ms_ease-out]"
      >
        <h2 id="welcome-title" className="font-mono text-sm text-accent">
          This site is an interactive terminal.
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-fg-dim">
          Type commands, or click anything highlighted — every path on screen is
          a link. My career history lives in <span className="font-mono text-accent-2">/var/log/career</span> and
          can be searched with <span className="font-mono text-accent-2">grep</span>.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-fg-dim">
          Prefer a normal website? That is one click away and loses nothing.
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <button
            ref={firstButton}
            onClick={onTour}
            className="rounded border border-accent/60 px-4 py-2 text-sm text-accent transition-colors hover:bg-accent/10"
          >
            Show me around
          </button>
          <button
            onClick={onGui}
            className="rounded border border-fg-faint/50 px-4 py-2 text-sm text-fg-dim transition-colors hover:border-fg-dim hover:text-fg"
          >
            Use the normal site
          </button>
          <button
            onClick={onDismiss}
            className="px-3 py-2 text-sm text-fg-faint transition-colors hover:text-fg-dim sm:ml-auto"
          >
            I&apos;ll explore
          </button>
        </div>
      </div>
    </div>
  )
}
