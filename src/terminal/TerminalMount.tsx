import { useEffect, useState } from 'react'
import { defaultMode, setMode, type Mode } from '../lib/mode'
import fsData from '../content/fs.json'

/**
 * P1 placeholder. P2 replaces the body with the real shell:
 * tokenizer, filesystem walker, command registry, history ring, completion trie.
 * The mount/overlay contract and the mode switch stay as they are here.
 */
export default function TerminalMount() {
  const [mode, setModeState] = useState<Mode>('gui')

  useEffect(() => { setModeState(defaultMode()) }, [])

  useEffect(() => {
    document.body.style.overflow = mode === 'tty' ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mode])

  function toGui() {
    setMode('gui')
    setModeState('gui')
  }

  if (mode !== 'tty') return null

  return (
    <div className="fixed inset-0 z-40 overflow-auto bg-bg p-6 font-mono text-sm leading-relaxed">
      <button
        onClick={toGui}
        className="fixed top-4 right-4 z-10 rounded border border-fg-faint px-3 py-1.5 text-xs text-fg-dim transition-colors hover:border-accent hover:text-accent"
      >
        startx — normal site
      </button>

      <pre className="text-accent glow">{`  PortfolioOS 2026.1  —  terminal shell lands in P2`}</pre>
      <p className="mt-4 text-fg-dim">
        filesystem loaded: <span className="text-accent-2">{countNodes(fsData.root)}</span> nodes,
        mounted at <span className="text-accent-2">{fsData.home}</span>
      </p>
      <p className="mt-6">
        <span className="text-accent">{fsData.user}@{fsData.host}</span>
        <span className="text-fg-dim">:</span>
        <span className="text-accent-2">~</span>
        <span className="text-fg-dim">$ </span>
        <span className="inline-block h-4 w-2 translate-y-0.5 bg-fg animate-blink" />
      </p>
    </div>
  )
}

function countNodes(node: { type: string, children?: unknown[] }): number {
  if (node.type !== 'dir') return 1
  return 1 + ((node.children ?? []) as typeof node[]).reduce((a, c) => a + countNodes(c), 0)
}
