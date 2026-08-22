import type { ReactNode } from 'react'

/** Section label styled as a filesystem path, tying the GUI back to the shell. */
export default function SectionHeading({ path, children }: { path: string, children: ReactNode }) {
  return (
    <div className="mb-6">
      <p className="font-mono text-xs text-accent">{path}</p>
      <h2 className="mt-1 text-xl font-semibold tracking-tight text-fg">{children}</h2>
    </div>
  )
}
