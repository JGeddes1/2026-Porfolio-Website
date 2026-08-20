import { useEffect, useState, type ReactNode } from 'react'

/**
 * Renders children only after hydration. The terminal has no meaningful static
 * representation, so it must never appear in prerendered HTML (DESIGN.md §9).
 */
export default function ClientOnly({ children }: { children: () => ReactNode }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])
  return mounted ? <>{children()}</> : null
}
