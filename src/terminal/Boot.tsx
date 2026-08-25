import { useEffect, useRef, useState } from 'react'
import MatrixRain from './MatrixRain'
import { bootScript, WIPE_MS } from './bootScript'

interface Props {
  onDone: () => void
  onGui: () => void
}

type Phase = 'log' | 'wipe'

/**
 * Runs once per browser session. Any key, click or tap jumps straight to the
 * prompt, and the skip hint is visible from the first frame (DESIGN.md §3).
 */
export default function Boot({ onDone, onGui }: Props) {
  const [shown, setShown] = useState(0)
  const [phase, setPhase] = useState<Phase>('log')
  const doneRef = useRef(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Skip on any input. Registered before the timers so it is live immediately.
  useEffect(() => {
    const finish = (event: Event) => {
      if (doneRef.current) return
      // Clicking the escape hatch must not also count as "skip into the shell".
      const target = event.target as HTMLElement | null
      if (target?.closest('[data-gui-switch]')) return
      doneRef.current = true
      onDone()
    }
    window.addEventListener('keydown', finish)
    window.addEventListener('mousedown', finish)
    window.addEventListener('touchstart', finish)
    return () => {
      window.removeEventListener('keydown', finish)
      window.removeEventListener('mousedown', finish)
      window.removeEventListener('touchstart', finish)
    }
  }, [onDone])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) { onDone(); return }

    const timers: number[] = []
    let elapsed = 0

    bootScript.forEach((entry, i) => {
      elapsed += entry.delay
      timers.push(window.setTimeout(() => setShown(i + 1), elapsed))
    })

    timers.push(window.setTimeout(() => setPhase('wipe'), elapsed))
    timers.push(window.setTimeout(() => {
      if (!doneRef.current) { doneRef.current = true; onDone() }
    }, elapsed + WIPE_MS))

    return () => timers.forEach(clearTimeout)
  }, [onDone])

  useEffect(() => { scrollRef.current?.scrollIntoView({ block: 'end' }) }, [shown])

  return (
    <div className="force-dark fixed inset-0 z-50 overflow-hidden bg-bg">
      <div className="h-full overflow-y-auto px-4 py-6 font-mono text-sm leading-relaxed sm:px-6">
        <div className="mx-auto max-w-4xl">
          {bootScript.slice(0, shown).map((entry, i) => (
            <div key={i} className={entry.cls}>
              {entry.text === '' ? ' ' : renderBootLine(entry.text)}
            </div>
          ))}
          <span className="inline-block h-4 w-2 translate-y-0.5 bg-fg animate-blink" />
          <div ref={scrollRef} />
        </div>
      </div>

      {phase === 'wipe' && (
        <div className="pointer-events-none absolute inset-0 animate-[fadeIn_120ms_ease-out]">
          <MatrixRain variant="wipe" />
        </div>
      )}

      {/*
        The escape hatch is on screen from the first frame of the boot, not just
        once the prompt appears (DESIGN.md §6.4). Someone who did not want a
        terminal should never have to wait to find out they can leave.
      */}
      <button
        data-gui-switch
        onClick={onGui}
        className="absolute top-3 right-3 z-10 rounded border border-accent/70 bg-bg/90 px-3 py-1.5 text-xs font-medium text-accent backdrop-blur transition-colors hover:border-accent hover:bg-accent/15"
      >
        Skip to the normal website →
      </button>

      <p className="absolute bottom-4 left-0 right-0 text-center text-xs text-fg-faint">
        [press any key to skip] · or use the normal website, top right
      </p>
    </div>
  )
}

/** Colour the `[  OK  ]` tag without splitting the script into segments. */
function renderBootLine(text: string) {
  const match = /^\[\s*(OK|FAILED)\s*\]\s(.*)$/.exec(text)
  if (!match) return text
  return (
    <>
      <span className="text-fg-dim">[  </span>
      <span className={match[1] === 'OK' ? 'text-ok' : 'text-error'}>{match[1]}</span>
      <span className="text-fg-dim">  ] </span>
      <span className="text-fg-dim">{match[2]}</span>
    </>
  )
}
