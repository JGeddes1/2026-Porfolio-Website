import { useCallback, useEffect, useRef, useState } from 'react'
import type { FsRoot } from '../types'
import { commands, suggest } from './commands'
import { complete } from './completion'
import { displayPath } from './fs'
import { parse } from './parser'
import { line, seg, toText, type CommandContext, type Line } from './output'
import { tourOutro, tourSteps } from './tour'
import content from '../content/content.json'

interface Props {
  fs: FsRoot
  onExitToGui: () => void
}

const HINTS = ['ls', 'cat ~/about.txt', 'grep incident /var/log/career/*', 'tour', 'startx']

export default function Shell({ fs, onExitToGui }: Props) {
  const [lines, setLines] = useState<Line[]>(() => motd())
  const [input, setInput] = useState('')
  const [cwd, setCwd] = useState(fs.home)
  const [prevCwd, setPrevCwd] = useState(fs.home)
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState<number | null>(null)
  const [tourStep, setTourStep] = useState<number | null>(null)

  const inputRef = useRef<HTMLInputElement>(null)
  const endRef = useRef<HTMLDivElement>(null)
  // Kept in refs so the command context always sees current values without
  // rebuilding every callback on each keystroke.
  const cwdRef = useRef(cwd)
  const prevCwdRef = useRef(prevCwd)
  const historyRef = useRef(history)
  cwdRef.current = cwd
  prevCwdRef.current = prevCwd
  historyRef.current = history

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }) }, [lines])

  const write = useCallback((newLines: Line[]) => {
    setLines(prev => [...prev, ...newLines])
  }, [])

  const execute = useCallback((raw: string) => {
    const trimmed = raw.trim()

    // Pseudo-command emitted by clickable output for real links and assets.
    if (trimmed.startsWith('__open ')) {
      const href = trimmed.slice(7)
      if (href && href !== 'TODO') window.open(href, '_blank', 'noopener')
      return
    }

    write([promptLine(cwdRef.current, fs, trimmed)])

    if (trimmed === '') return

    setHistory(prev => (prev[prev.length - 1] === trimmed ? prev : [...prev, trimmed]))
    setHistoryIndex(null)

    const pipeline = parse(trimmed)
    let stdin: string | undefined

    for (const [index, stage] of pipeline.entries()) {
      const command = commands.get(stage.name)

      if (!command) {
        const guess = suggest(stage.name)
        write([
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
        clear: () => setLines([]),
        exitToGui: onExitToGui,
        startTour: () => setTourStep(0),
        run: execute,
      }

      const result = command.run(stage.args, ctx)
      const last = index === pipeline.length - 1

      if (last) write(result.lines)
      else stdin = toText(result.lines)
    }
  }, [fs, onExitToGui, write])

  /** Run the current tour step, then queue the next. */
  const runTourStep = useCallback((step: number) => {
    const current = tourSteps[step]
    if (!current) return

    write([
      line(''),
      line(seg(`[${step + 1}/${tourSteps.length}] `, 'text-accent'), seg(current.caption, 'text-fg')),
    ])
    execute(current.command)
    write([line(seg('Press Enter to continue, or q to quit the tour.', 'text-fg-dim'))])
  }, [execute, write])

  useEffect(() => {
    if (tourStep === null) return
    runTourStep(tourStep)
    // runTourStep is stable per render of execute; stepping is driven by tourStep only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourStep])

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    // While the tour is running, Enter advances and q quits.
    if (tourStep !== null) {
      if (event.key === 'Enter') {
        event.preventDefault()
        const next = tourStep + 1
        if (next >= tourSteps.length) {
          write([line(''), line(seg(tourOutro, 'text-accent'))])
          setTourStep(null)
        } else {
          setTourStep(next)
        }
        return
      }
      if (event.key === 'q' || event.key === 'Escape') {
        event.preventDefault()
        setTourStep(null)
        write([line(seg('Tour stopped.', 'text-fg-dim'))])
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
        write([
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
      write([promptLine(cwd, fs, input + '^C')])
      setInput('')
    }
  }

  return (
    <div
      className="min-h-dvh cursor-text px-4 py-6 sm:px-6"
      onClick={e => {
        // Let clicks on output links through; otherwise return focus to the prompt.
        if ((e.target as HTMLElement).closest('[data-run]')) return
        inputRef.current?.focus()
      }}
    >
      <div className="mx-auto max-w-4xl text-sm leading-relaxed">
        <output aria-live="polite" className="block">
          {lines.map((l, i) => <LineView key={i} line={l} onRun={execute} />)}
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

        <p className="mt-8 text-xs text-fg-dim">
          try:{' '}
          {HINTS.map((hint, i) => (
            <span key={hint}>
              <button data-run className="text-accent-2 hover:underline" onClick={() => execute(hint)}>
                {hint}
              </button>
              {i < HINTS.length - 1 && <span className="text-fg-faint"> · </span>}
            </span>
          ))}
        </p>
      </div>
    </div>
  )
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
      {l.length === 0 ? ' ' : l.map((s, i) =>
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
