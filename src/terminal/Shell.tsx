import { useCallback, useEffect, useRef, useState } from 'react'
import type { FsRoot } from '../types'
import { commands, suggest } from './commands'
import { complete } from './completion'
import { displayPath } from './fs'
import { parse } from './parser'
import { line, seg, text, toText, type CommandContext, type Line } from './output'
import { tourOutro, tourSteps } from './tour'
import MatrixRain from './MatrixRain'
import Welcome from './Welcome'
import Editor from './Editor'
import CommandPalette from './CommandPalette'
import { hasBeenWelcomed, isTouch, markWelcomed } from '../lib/mode'
import content from '../content/content.json'

interface Props {
  fs: FsRoot
  onExitToGui: () => void
}

const HINTS = ['ls', 'cat ~/about.txt', 'grep incident /var/log/career/*', 'tour', 'startx']
const IDLE_MS = 90_000
const NUDGE_MS = 20_000
const CRT_KEY = 'portfolio.crt'

export default function Shell({ fs, onExitToGui }: Props) {
  const [lines, setLines] = useState<Line[]>(() => motd())
  const [pending, setPending] = useState<Line[]>([])
  const [revealed, setRevealed] = useState(0)
  const [input, setInput] = useState('')
  const [cwd, setCwd] = useState(fs.home)
  const [prevCwd, setPrevCwd] = useState(fs.home)
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState<number | null>(null)
  const [tourStep, setTourStep] = useState<number | null>(null)
  const [crt, setCrt] = useState(true)
  const [overlay, setOverlay] = useState<'none' | 'matrix' | 'idle'>('none')
  const [welcome, setWelcome] = useState(false)
  const [nudge, setNudge] = useState(false)
  const [touch, setTouch] = useState(false)
  const [editor, setEditor] = useState<{ name: string, content: string } | null>(null)

  const inputRef = useRef<HTMLInputElement>(null)
  const endRef = useRef<HTMLDivElement>(null)
  // Refs mirror state so the command context always reads current values
  // without rebuilding every callback on each keystroke.
  const cwdRef = useRef(cwd)
  const prevCwdRef = useRef(prevCwd)
  const historyRef = useRef(history)
  const revealedRef = useRef(0)
  const crtRef = useRef(crt)
  const tourStepRef = useRef(tourStep)
  cwdRef.current = cwd
  prevCwdRef.current = prevCwd
  historyRef.current = history
  crtRef.current = crt
  tourStepRef.current = tourStep

  useEffect(() => {
    const stored = window.localStorage.getItem(CRT_KEY)
    if (stored !== null) setCrt(stored === '1')
    setTouch(isTouch())
    if (!hasBeenWelcomed()) setWelcome(true)
  }, [])

  // Idle nudge — DESIGN.md §6.7. Only while the visitor has run nothing at
  // all; someone already using the shell does not need prompting.
  useEffect(() => {
    if (welcome || history.length > 0) { setNudge(false); return }
    const timer = window.setTimeout(() => setNudge(true), NUDGE_MS)
    return () => window.clearTimeout(timer)
  }, [welcome, history.length, input])

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }) }, [lines, pending, revealed])

  const commit = useCallback((newLines: Line[]) => {
    setLines(prev => [...prev, ...newLines])
  }, [])

  /** Queue output for typewriter reveal (DESIGN.md §8). */
  const reveal = useCallback((newLines: Line[], instant: boolean) => {
    if (instant || newLines.length === 0) { commit(newLines); return }
    setPending(prev => [...prev, ...newLines])
  }, [commit])

  const flush = useCallback(() => {
    setPending(prev => {
      if (prev.length > 0) setLines(l => [...l, ...prev])
      return []
    })
    setRevealed(0)
    revealedRef.current = 0
  }, [])

  // Reveal animation. Short output runs at ~1200 chars/sec; long output is
  // capped near 500ms so a big `tree` never holds the reader hostage.
  useEffect(() => {
    if (pending.length === 0) return
    const total = pending.reduce((n, l) => n + text(l).length + 1, 0)
    const step = Math.max(20, Math.ceil(total / 30))
    let current = revealedRef.current

    const id = window.setInterval(() => {
      current += step
      if (current >= total) {
        window.clearInterval(id)
        setLines(prev => [...prev, ...pending])
        setPending([])
        setRevealed(0)
        revealedRef.current = 0
      } else {
        setRevealed(current)
        revealedRef.current = current
      }
    }, 16)

    return () => window.clearInterval(id)
  }, [pending])

  const execute = useCallback((raw: string) => {
    const trimmed = raw.trim()

    // Clickable equivalent of pressing Enter during the tour.
    if (trimmed === '__tour-next') {
      const step = tourStepRef.current
      if (step === null) return
      const next = step + 1
      if (next >= tourSteps.length) {
        commit([line(''), line(seg(tourOutro, 'text-accent'))])
        setTourStep(null)
      } else {
        setTourStep(next)
      }
      return
    }

    // Pseudo-command emitted by clickable output for real links and assets.
    if (trimmed.startsWith('__open ')) {
      const href = trimmed.slice(7)
      if (href && href !== 'TODO') window.open(href, '_blank', 'noopener')
      return
    }

    // The visitor's own line echoes instantly — only output is animated.
    commit([promptLine(cwdRef.current, fs, trimmed)])

    if (trimmed === '') return

    const repeat = historyRef.current.includes(trimmed)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const instant = repeat || reduced

    setHistory(prev => (prev[prev.length - 1] === trimmed ? prev : [...prev, trimmed]))
    setHistoryIndex(null)

    const pipeline = parse(trimmed)
    let stdin: string | undefined

    for (const [index, stage] of pipeline.entries()) {
      const command = commands.get(stage.name)

      if (!command) {
        const guess = suggest(stage.name)
        commit([
          line(seg(`bash: ${stage.name}: command not found`, 'text-error')),
          guess
            ? line(seg('Did you mean ', 'text-fg-dim'), { text: guess, run: guess, cls: 'text-accent-2 underline' }, seg('?', 'text-fg-dim'))
            : line(seg('Type ', 'text-fg-dim'), { text: 'help', run: 'help', cls: 'text-accent-2 underline' }, seg(' for the command list.', 'text-fg-dim')),
        ])
        return
      }

      const ctx: CommandContext = {
        fs,
        cwd: cwdRef.current,
        prevCwd: prevCwdRef.current,
        history: historyRef.current,
        stdin,
        piped: index < pipeline.length - 1,
        setCwd: (path) => {
          setPrevCwd(cwdRef.current)
          prevCwdRef.current = cwdRef.current
          cwdRef.current = path
          setCwd(path)
        },
        clear: () => { setLines([]); setPending([]); setRevealed(0); revealedRef.current = 0 },
        exitToGui: onExitToGui,
        startTour: () => setTourStep(0),
        run: execute,
        toggleCrt: (on) => {
          const next = on ?? !crtRef.current
          crtRef.current = next
          setCrt(next)
          window.localStorage.setItem(CRT_KEY, next ? '1' : '0')
          return next
        },
        openEditor: (name, content) => setEditor({ name, content }),
        playMatrix: () => {
          setOverlay('matrix')
          window.setTimeout(() => setOverlay(current => (current === 'matrix' ? 'none' : current)), 4000)
        },
      }

      const result = command.run(stage.args, ctx)
      const last = index === pipeline.length - 1

      if (last) reveal(result.lines, instant)
      else stdin = toText(result.lines)
    }
  }, [fs, onExitToGui, commit, reveal])

  const runTourStep = useCallback((step: number) => {
    const current = tourSteps[step]
    if (!current) return

    commit([
      line(''),
      line(seg(`┌─ step ${step + 1} of ${tourSteps.length} `.padEnd(60, '─'), 'text-accent')),
      line(seg('│ ', 'text-accent'), seg(current.caption, 'text-fg')),
      line(seg('└'.padEnd(60, '─'), 'text-accent')),
    ])
    execute(current.command)
    commit([
      line(''),
      line(
        seg('  ▸ ', 'text-accent'),
        { text: '[ Press ENTER for the next step ]', run: '__tour-next', cls: 'bg-accent/20 text-accent font-medium px-1' },
        seg('   or press ', 'text-fg-dim'),
        seg('q', 'text-warn'),
        seg(' to stop the tour', 'text-fg-dim'),
      ),
    ])
  }, [execute, commit])

  useEffect(() => {
    if (tourStep === null) return
    runTourStep(tourStep)
    // Stepping is driven by tourStep alone; re-running on callback identity
    // would replay the current step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourStep])

  // Idle screensaver — DESIGN.md §3. Reset by any interaction.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let timer = window.setTimeout(() => setOverlay('idle'), IDLE_MS)
    const wake = () => {
      setOverlay(current => (current === 'idle' ? 'none' : current))
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setOverlay('idle'), IDLE_MS)
    }

    window.addEventListener('keydown', wake)
    window.addEventListener('mousedown', wake)
    window.addEventListener('touchstart', wake)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', wake)
      window.removeEventListener('mousedown', wake)
      window.removeEventListener('touchstart', wake)
    }
  }, [])

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (editor) return
    // A keypress during reveal finishes it immediately, as impatient people expect.
    if (pending.length > 0 && event.key !== 'Tab') flush()

    if (tourStep !== null) {
      if (event.key === 'Enter') {
        event.preventDefault()
        const next = tourStep + 1
        if (next >= tourSteps.length) {
          commit([line(''), line(seg(tourOutro, 'text-accent'))])
          setTourStep(null)
        } else {
          setTourStep(next)
        }
        return
      }
      if (event.key === 'q' || event.key === 'Escape') {
        event.preventDefault()
        setTourStep(null)
        commit([line(seg('Tour stopped.', 'text-fg-dim'))])
        return
      }
    }

    if (event.key === 'Enter') {
      execute(input)
      setInput('')
      return
    }

    if (event.key === 'Tab') {
      event.preventDefault()
      const result = complete(input, cwd, fs)
      setInput(result.value)
      if (result.candidates.length > 1) {
        commit([
          promptLine(cwd, fs, input),
          result.candidates.flatMap((candidate, i) => [
            seg(candidate, candidate.endsWith('/') ? 'text-accent-2' : ''),
            seg(i === result.candidates.length - 1 ? '' : '  '),
          ]),
        ])
      }
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (history.length === 0) return
      const next = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1)
      setHistoryIndex(next)
      setInput(history[next] ?? '')
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (historyIndex === null) return
      const next = historyIndex + 1
      if (next >= history.length) { setHistoryIndex(null); setInput(''); return }
      setHistoryIndex(next)
      setInput(history[next] ?? '')
      return
    }

    if (event.ctrlKey && event.key === 'l') { event.preventDefault(); setLines([]); return }
    if (event.ctrlKey && event.key === 'u') { event.preventDefault(); setInput(''); return }
    if (event.ctrlKey && event.key === 'c') {
      event.preventDefault()
      commit([promptLine(cwd, fs, input + '^C')])
      setInput('')
    }
  }

  const visiblePending = sliceLines(pending, revealed)

  return (
    <div
      className="min-h-dvh cursor-text px-4 py-6 sm:px-6"
      onClick={e => {
        if ((e.target as HTMLElement).closest('[data-run]')) return
        if (pending.length > 0) flush()
        inputRef.current?.focus()
      }}
    >
      <div className="mx-auto max-w-4xl text-sm leading-relaxed">
        <output aria-live="polite" className="block">
          {lines.map((l, i) => <LineView key={i} line={l} onRun={execute} />)}
          {visiblePending.map((l, i) => <LineView key={`p${i}`} line={l} onRun={execute} />)}
        </output>

        <div className="flex items-baseline">
          <Prompt cwd={cwd} fs={fs} />
          <input
            ref={inputRef}
            autoFocus
            value={input}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            aria-label="Terminal input"
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            className="ml-1 min-w-0 flex-1 bg-transparent caret-accent outline-none"
          />
        </div>

        <div ref={endRef} />

        <p className={`mt-8 text-xs text-fg-dim ${nudge ? 'animate-[pulseHint_1.6s_ease-in-out_infinite]' : ''}`}>
          try:{' '}
          {HINTS.map((hint, i) => (
            <span key={hint}>
              <button data-run className="text-accent-2 hover:underline" onClick={() => execute(hint)}>
                {hint}
              </button>
              {i < HINTS.length - 1 && <span className="text-fg-faint"> · </span>}
            </span>
          ))}
          {nudge && (
            <span className="ml-2 text-accent">
              — stuck? type{' '}
              <button data-run className="underline" onClick={() => execute('tour')}>tour</button>
            </span>
          )}
        </p>

        {touch && <CommandPalette onRun={execute} />}
      </div>

      {editor && (
        <Editor
          name={editor.name}
          content={editor.content}
          onClose={() => { setEditor(null); inputRef.current?.focus() }}
        />
      )}

      {welcome && (
        <Welcome
          onTour={() => { markWelcomed(); setWelcome(false); execute('tour') }}
          onGui={() => { markWelcomed(); setWelcome(false); onExitToGui() }}
          onDismiss={() => { markWelcomed(); setWelcome(false); inputRef.current?.focus() }}
        />
      )}

      {crt && <div className="crt-overlay" />}

      {overlay !== 'none' && (
        <div
          className="pointer-events-none fixed inset-0 z-40"
          style={{ opacity: overlay === 'idle' ? 0.55 : 0.8 }}
        >
          <MatrixRain variant={overlay === 'idle' ? 'ambient' : 'wipe'} />
        </div>
      )}
    </div>
  )
}

/** Reveal only the first `budget` characters across a block of lines. */
function sliceLines(lines: Line[], budget: number): Line[] {
  const out: Line[] = []
  let left = budget

  for (const l of lines) {
    if (left <= 0) break
    const length = text(l).length

    if (length <= left) { out.push(l); left -= length + 1; continue }

    const partial: Line = []
    let remaining = left
    for (const s of l) {
      if (remaining <= 0) break
      if (s.text.length <= remaining) { partial.push(s); remaining -= s.text.length }
      else { partial.push({ ...s, text: s.text.slice(0, remaining) }); remaining = 0 }
    }
    out.push(partial)
    left = 0
  }

  return out
}

function Prompt({ cwd, fs }: { cwd: string, fs: FsRoot }) {
  return (
    <span className="shrink-0 whitespace-nowrap">
      <span className="text-accent">{fs.user}@{fs.host}</span>
      <span className="text-fg-dim">:</span>
      <span className="text-accent-2">{displayPath(cwd, fs.home)}</span>
      <span className="text-fg-dim">$</span>
    </span>
  )
}

function promptLine(cwd: string, fs: FsRoot, command: string): Line {
  return [
    seg(`${fs.user}@${fs.host}`, 'text-accent'),
    seg(':', 'text-fg-dim'),
    seg(displayPath(cwd, fs.home), 'text-accent-2'),
    seg('$ ', 'text-fg-dim'),
    seg(command),
  ]
}

function LineView({ line: l, onRun }: { line: Line, onRun: (command: string) => void }) {
  return (
    <div className="whitespace-pre-wrap break-words">
      {l.length === 0 ? ' ' : l.map((s, i) =>
        s.run
          ? (
              <button
                key={i}
                data-run
                onClick={() => onRun(s.run!)}
                className={`cursor-pointer hover:underline ${s.cls ?? 'text-accent-2'}`}
              >
                {s.text}
              </button>
            )
          : <span key={i} className={s.cls}>{s.text}</span>,
      )}
    </div>
  )
}

function motd(): Line[] {
  const { profile } = content
  return [
    line(seg(`Last login: ${new Date().toLocaleString()}`, 'text-fg-faint')),
    line(''),
    line(seg(profile.name, 'text-accent glow'), seg(` — ${profile.role}`, 'text-fg-dim')),
    line(seg(profile.tagline, 'text-fg-dim')),
    line(''),
    line(
      seg('Type ', 'text-fg-dim'),
      { text: 'help', run: 'help', cls: 'text-accent underline' },
      seg(' for commands, ', 'text-fg-dim'),
      { text: 'tour', run: 'tour', cls: 'text-accent underline' },
      seg(' for a guided walkthrough,', 'text-fg-dim'),
    ),
    line(
      seg('or ', 'text-fg-dim'),
      { text: 'startx', run: 'startx', cls: 'text-accent underline' },
      seg(" if terminals aren't your thing.", 'text-fg-dim'),
    ),
    line(''),
  ]
}
