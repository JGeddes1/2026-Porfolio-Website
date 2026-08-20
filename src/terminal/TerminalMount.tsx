import { useEffect, useState } from 'react'
import { defaultMode, setMode, type Mode } from '../lib/mode'
import { loadFs } from './fs'
import Shell from './Shell'
import fsData from '../content/fs.json'

const fs = loadFs(fsData)

/**
 * Decides whether the terminal takes over, and owns the overlay. The shell
 * itself knows nothing about modes (DESIGN.md §2).
 */
export default function TerminalMount() {
  const [mode, setModeState] = useState<Mode>('gui')

  useEffect(() => { setModeState(defaultMode()) }, [])

  useEffect(() => {
    document.body.style.overflow = mode === 'tty' ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mode])

  if (mode !== 'tty') return null

  function exitToGui() {
    setMode('gui')
    setModeState('gui')
  }

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-bg font-mono text-fg">
      <button
        onClick={exitToGui}
        className="fixed top-3 right-3 z-10 rounded border border-fg-faint bg-bg/90 px-3 py-1.5 text-xs text-fg-dim backdrop-blur transition-colors hover:border-accent hover:text-accent"
      >
        startx — normal site
      </button>

      <Shell fs={fs} onExitToGui={exitToGui} />
    </div>
  )
}
