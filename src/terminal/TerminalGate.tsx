import { lazy, Suspense, useEffect, useState } from 'react'
import { defaultMode, type Mode } from '../lib/mode'

/**
 * Decides whether the terminal is needed before any of it is downloaded.
 *
 * The shell, boot sequence, matrix canvas, editor, command set and the virtual
 * filesystem are a large share of the bundle and are useless to a visitor in
 * GUI mode. Reading the mode is cheap; the rest loads only if it is `tty`.
 */
const TerminalMount = lazy(() => import('./TerminalMount'))

export default function TerminalGate() {
  const [mode, setMode] = useState<Mode | null>(null)

  useEffect(() => { setMode(defaultMode()) }, [])

  if (mode !== 'tty') return null

  return (
    <Suspense fallback={null}>
      <TerminalMount />
    </Suspense>
  )
}
