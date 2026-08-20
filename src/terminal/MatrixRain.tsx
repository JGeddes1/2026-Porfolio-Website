import { useEffect, useRef } from 'react'

const GLYPHS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEF'

interface Props {
  /** `wipe` is the dense boot cascade; `ambient` is the idle screensaver. */
  variant?: 'wipe' | 'ambient'
  className?: string
}

/**
 * Matrix rain — DESIGN.md §3. Canvas rather than a video file: resolution
 * independent, ~2KB, and the hue is read from the live theme token so it can
 * never drift from the palette.
 *
 * Under `prefers-reduced-motion` it paints a single static frame and stops.
 */
export default function MatrixRain({ variant = 'wipe', className = '' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const accent = getComputedStyle(document.documentElement)
      .getPropertyValue('--color-accent').trim() || '#4ade80'
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const fontSize = variant === 'wipe' ? 16 : 14
    let columns = 0
    let drops: number[] = []
    let dpr = 1

    function resize() {
      if (!canvas || !ctx) return
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      const { clientWidth: w, clientHeight: h } = canvas
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.font = `${fontSize}px "JetBrains Mono", monospace`
      ctx.textBaseline = 'top'

      columns = Math.ceil(w / fontSize)
      // Start each column at a random height so the field is never a flat line.
      drops = Array.from({ length: columns }, () =>
        variant === 'wipe'
          ? -Math.random() * (h / fontSize)
          : Math.random() * (h / fontSize))
    }

    const glyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!

    function draw() {
      if (!canvas || !ctx) return
      const { clientWidth: w, clientHeight: h } = canvas

      // Translucent wipe leaves the trailing tail behind each head.
      ctx.fillStyle = `rgba(11, 14, 20, ${variant === 'wipe' ? 0.12 : 0.06})`
      ctx.fillRect(0, 0, w, h)

      for (let i = 0; i < columns; i++) {
        const y = drops[i]!
        if (y > 0) {
          ctx.fillStyle = accent
          ctx.globalAlpha = variant === 'wipe' ? 0.95 : 0.55
          ctx.fillText(glyph(), i * fontSize, y * fontSize)

          // Dimmer glyph a few cells up gives the column depth.
          ctx.globalAlpha = variant === 'wipe' ? 0.35 : 0.2
          ctx.fillText(glyph(), i * fontSize, (y - 2) * fontSize)
          ctx.globalAlpha = 1
        }

        drops[i] = y * fontSize > h && Math.random() > 0.975 ? 0 : y + (variant === 'wipe' ? 1.1 : 0.5)
      }
    }

    resize()
    window.addEventListener('resize', resize)

    if (reduced) {
      // One frame, no animation. Still reads as rain, costs nothing.
      for (let pass = 0; pass < 24; pass++) draw()
      return () => window.removeEventListener('resize', resize)
    }

    let frame = 0
    const loop = () => { draw(); frame = requestAnimationFrame(loop) }
    frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [variant])

  return <canvas ref={canvasRef} aria-hidden className={`h-full w-full ${className}`} />
}
