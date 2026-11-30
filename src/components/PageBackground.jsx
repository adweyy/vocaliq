import { useEffect, useRef } from 'react'

/**
 * Stripe-style flowing wave lines background.
 * Renders N thin lines that sweep across the canvas in an S-curve,
 * slowly animating over time. Completely passive — no interactivity.
 *
 * Props:
 *   variant: 'light' (default) | 'dark'
 *   className: extra classes on the wrapper div
 */
export default function PageBackground({ variant = 'light', className = '' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let raf

    function resize() {
      canvas.width = canvas.offsetWidth * devicePixelRatio
      canvas.height = canvas.offsetHeight * devicePixelRatio
      ctx.scale(devicePixelRatio, devicePixelRatio)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const isDark = variant === 'dark'

    // Color stops for the ribbon sweep — left: warm peach/gold, right: purple/violet
    const LINE_GROUPS = [
      { color: isDark ? '#ff9a6c' : '#f97316', alpha: isDark ? 0.55 : 0.18, yBias: 0.52 },
      { color: isDark ? '#e879f9' : '#a855f7', alpha: isDark ? 0.65 : 0.22, yBias: 0.50 },
      { color: isDark ? '#a78bfa' : '#635bff', alpha: isDark ? 0.70 : 0.25, yBias: 0.48 },
      { color: isDark ? '#818cf8' : '#818cf8', alpha: isDark ? 0.50 : 0.15, yBias: 0.54 },
    ]

    const LINE_COUNT = 38   // total thin lines spread across groups
    const SEGMENTS = 80     // smoothness of each line

    let t = 0

    function drawFrame() {
      const W = canvas.offsetWidth
      const H = canvas.offsetHeight
      ctx.clearRect(0, 0, W, H)

      t += 0.004  // very slow drift

      // Draw lines per group
      LINE_GROUPS.forEach((group, gi) => {
        const linesInGroup = Math.floor(LINE_COUNT / LINE_GROUPS.length)
        for (let li = 0; li < linesInGroup; li++) {
          // spread lines across the height within each group
          const spread = 0.22  // fraction of height each group spans
          const localFrac = li / (linesInGroup - 1)  // 0..1 within group
          const baseY = group.yBias + (localFrac - 0.5) * spread

          ctx.beginPath()

          for (let s = 0; s <= SEGMENTS; s++) {
            const px = (s / SEGMENTS) * W

            // S-curve: two sine waves summed — one slow global sweep, one tight local twist
            const nx = s / SEGMENTS  // normalised x 0..1
            const wave1 = Math.sin(nx * Math.PI * 1.6 + t + gi * 0.4) * 0.13
            const wave2 = Math.sin(nx * Math.PI * 3.2 - t * 0.7 + li * 0.15 + gi * 1.1) * 0.045
            const wave3 = Math.sin(nx * Math.PI * 0.8 + t * 0.5 + gi * 0.7) * 0.06

            const py = (baseY + wave1 + wave2 + wave3) * H

            if (s === 0) ctx.moveTo(px, py)
            else ctx.lineTo(px, py)
          }

          // Fade alpha toward edges of screen
          const grad = ctx.createLinearGradient(0, 0, W, 0)
          grad.addColorStop(0,   group.color + '00')
          grad.addColorStop(0.15, group.color + Math.round(group.alpha * 255).toString(16).padStart(2, '0'))
          grad.addColorStop(0.5, group.color + Math.round(group.alpha * 255 * 1.4).toString(16).padStart(2, '0'))
          grad.addColorStop(0.85, group.color + Math.round(group.alpha * 255).toString(16).padStart(2, '0'))
          grad.addColorStop(1,   group.color + '00')

          ctx.strokeStyle = grad
          ctx.lineWidth = isDark ? 1.1 : 0.9
          ctx.stroke()
        }
      })

      raf = requestAnimationFrame(drawFrame)
    }

    raf = requestAnimationFrame(drawFrame)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [variant])

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ display: 'block' }}
      />
    </div>
  )
}