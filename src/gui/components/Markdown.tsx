import { Fragment, type ReactNode } from 'react'

/**
 * Deliberately small markdown renderer for project bodies.
 *
 * The content is ours and uses a known subset — headings, paragraphs, lists,
 * bold, inline code and links — so a full parser would be ~30KB of dependency
 * to render text we control. Anything outside the subset renders as plain text
 * rather than silently disappearing.
 */
export default function Markdown({ children }: { children: string }) {
  return <div className="space-y-5">{renderBlocks(children)}</div>
}

function renderBlocks(source: string): ReactNode[] {
  const out: ReactNode[] = []
  const lines = source.split('\n')
  let paragraph: string[] = []
  let list: string[] = []

  const flushParagraph = () => {
    if (paragraph.length === 0) return
    out.push(
      <p key={out.length} className="leading-relaxed text-fg-dim">
        {inline(paragraph.join(' '))}
      </p>,
    )
    paragraph = []
  }

  const flushList = () => {
    if (list.length === 0) return
    out.push(
      <ul key={out.length} className="space-y-2 pl-1">
        {list.map((item, i) => (
          <li key={i} className="flex gap-3 leading-relaxed text-fg-dim">
            <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
            <span>{inline(item)}</span>
          </li>
        ))}
      </ul>,
    )
    list = []
  }

  for (const raw of lines) {
    const line = raw.trimEnd()

    if (line.trim() === '') { flushParagraph(); flushList(); continue }

    const heading = /^(#{2,4})\s+(.*)$/.exec(line)
    if (heading) {
      flushParagraph(); flushList()
      const level = heading[1]!.length
      const text = heading[2]!
      out.push(
        level === 2
          ? <h2 key={out.length} className="pt-4 font-mono text-sm tracking-wide text-accent uppercase">{inline(text)}</h2>
          : <h3 key={out.length} className="pt-2 font-medium text-fg">{inline(text)}</h3>,
      )
      continue
    }

    // List items may wrap onto following indented lines.
    const item = /^[-*]\s+(.*)$/.exec(line)
    if (item) { flushParagraph(); list.push(item[1]!); continue }
    if (list.length > 0 && /^\s+\S/.test(raw)) { list[list.length - 1] += ' ' + line.trim(); continue }

    flushList()
    paragraph.push(line.trim())
  }

  flushParagraph()
  flushList()
  return out
}

/** Bold, inline code and links, applied in one pass so they cannot nest wrongly. */
function inline(text: string): ReactNode {
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g
  const parts = text.split(pattern).filter(Boolean)

  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-semibold text-fg">{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} className="rounded bg-bg-raised px-1.5 py-0.5 font-mono text-[0.9em] text-accent">
          {part.slice(1, -1)}
        </code>
      )
    }
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
    if (link) {
      return (
        <a key={i} href={link[2]} className="text-accent-2 underline underline-offset-2 hover:text-accent"
           target="_blank" rel="noopener noreferrer">
          {link[1]}
        </a>
      )
    }
    return <Fragment key={i}>{part}</Fragment>
  })
}
