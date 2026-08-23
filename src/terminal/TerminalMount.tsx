import { useEffect, useState } from 'react'
import { defaultMode, hasBooted, markBooted, setMode, type Mode } from '../lib/mode'
import { loadFs } from './fs'
import Boot from './Boot'
import Shell from './Shell'
import fsData from '../content/fs.json'

const fs = loadFs(fsData)

/**
 * Decides whether the terminal takes over, runs the boot sequence once per
 * session, and owns the overlay. The shell itself knows nothing about modes
 * (DESIGN.md §2).
 */
export default function TerminalMount() {
  const [mode, setModeState] = useState<Mode>('gui')
  const [booting, setBooting] = useState(false)
  const [ready, setReady] = useState(false)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    const next = defaultMode()
    setModeState(next)
    if (next === 'tty' && !hasBooted()) setBooting(true)
    else if (next === 'tty') setReady(true)
  }, [])

  useEffect(() => {
    document.body.style.overflow = mode === 'tty' ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mode])

  if (mode !== 'tty') return null

  /** Wipe the terminal away rather than cutting, then hand over to the GUI. */
  function exitToGui() {
    setMode('gui')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setModeState('gui')
      return
    }
    setClosing(true)
    window.setTimeout(() => setModeState('gui'), 420)
  }

  function finishBoot() {
    markBooted()
    setBooting(false)
    setReady(true)
  }

  return (
    <div
      className={`fixed inset-0 z-40 overflow-y-auto bg-bg font-mono text-fg ${closing ? 'animate-[screenClose_420ms_ease-in_forwards]' : ''}`}
    >
      {booting && (
        <Boot
          onDone={finishBoot}
          onGui={() => { markBooted(); exitToGui() }}
        />
      )}

      {ready && (
        <>
          <button
            onClick={exitToGui}
            title="Switch to the standard website"
            className="fixed top-3 right-3 z-30 rounded border border-accent/70 bg-bg/90 px-3 py-1.5 text-xs font-medium text-accent backdrop-blur transition-colors hover:border-accent hover:bg-accent/15"
          >
            Normal website →
          </button>

          <Shell fs={fs} onExitToGui={exitToGui} />
        </>
      )}
    </div>
  )
}
