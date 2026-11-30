import { useEffect, useRef } from 'react'

// Stripe-style flowing gradient ribbons — no mouse interaction
export default function AnimatedThreads({ dark = false, className = '' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let width, height, raf

    function resize() {
      width = canvas.offsetWidth
      height = canvas.offsetHeight
      canvas.width = width * devicePixelRatio
      canvas.height = height * devicePixelRatio
      ctx.scale(devicePixelRatio, devicePixelRatio)
    }
    resize()
    window.addEventListener('resize', resize)

    // Stripe palette: purple → violet → pink → orange
    const COLORS = dark
      ? ['#635bff', '#a855f7', '#ec4899', '#f97316', '#fbbf24', '#38bdf8']
      : ['#635bff', '#a855f7', '#e879f9', '#f97316', '#fb923c', '#fde68a']

    // Each ribbon: a thick, slow-moving bezier band
    const ribbons = [
      { yFrac: 0.25, amp: 0.18, speed: 0.18, phase: 0.0,  colorA: COLORS[0], colorB: COLORS[2], width: 220 },
      { yFrac: 0.45, amp: 0.22, speed: 0.13, phase: 1.2,  colorA: COLORS[1], colorB: COLORS[3], width: 280 },
      { yFrac: 0.62, amp: 0.16, speed: 0.20, phase: 2.5,  colorA: COLORS[2], colorB: COLORS[4], width: 200 },
      { yFrac: 0.78, amp: 0.14, speed: 0.15, phase: 0.8,  colorA: COLORS[3], colorB: COLORS[5], width: 160 },
      { yFrac: 0.35, amp: 0.20, speed: 0.11, phase: 3.8,  colorA: COLORS[4], colorB: COLORS[0], width: 240 },
    ]

    let t = 0

    // Build a smooth curve through anchor points using Catmull-Rom → bezier
    function smoothCurve(pts) {
      ctx.moveTo(pts[0].x, pts[0].y)
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(i - 1, 0)]
        const p1 = pts[i]
        const p2 = pts[i + 1]
        const p3 = pts[Math.min(i + 2, pts.length - 1)]
        const cp1x = p1.x + (p2.x - p0.x) / 6
        const cp1y = p1.y + (p2.y - p0.y) / 6
        const cp2x = p2.x - (p3.x - p1.x) / 6
        const cp2y = p2.y - (p3.y - p1.y) / 6
        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y)
      }
    }

    function getSpinePath(ribbon, time) {
      const SEGS = 10
      const pts = []
      for (let s = 0; s <= SEGS; s++) {
        const nx = s / SEGS
        const baseY = ribbon.yFrac * height
        // Two overlapping slow sines for organic movement
        const dy =
          Math.sin(nx * Math.PI * 1.5 + time * ribbon.speed + ribbon.phase) * ribbon.amp * height +
          Math.sin(nx * Math.PI * 0.8 + time * ribbon.speed * 0.6 + ribbon.phase + 1) * ribbon.amp * 0.4 * height
        pts.push({ x: nx * width, y: baseY + dy })
      }
      return pts
    }

    function draw() {
      ctx.clearRect(0, 0, width, height)
      t += 0.012

      ribbons.forEach((ribbon) => {
        const spine = getSpinePath(ribbon, t)
        const halfW = ribbon.width / 2

        // Upper edge (offset up from spine)
        const upper = spine.map(p => ({ x: p.x, y: p.y - halfW }))
        // Lower edge (offset down)
        const lower = spine.map(p => ({ x: p.x, y: p.y + halfW }))

        // Draw filled band
        ctx.beginPath()
        smoothCurve(upper)
        // Connect to lower edge reversed
        const lowerRev = [...lower].reverse()
        // Line to last lower point
        ctx.lineTo(lowerRev[0].x, lowerRev[0].y)
        smoothCurve(lowerRev)
        ctx.closePath()

        // Gradient from left to right
        const grad = ctx.createLinearGradient(0, 0, width, 0)
        grad.addColorStop(0, ribbon.colorA + '00')      // transparent on left
        grad.addColorStop(0.3, ribbon.colorA + (dark ? '55' : '33'))
        grad.addColorStop(0.6, ribbon.colorB + (dark ? '88' : '55'))
        grad.addColorStop(0.85, ribbon.colorB + (dark ? 'cc' : 'aa'))
        grad.addColorStop(1, ribbon.colorB + (dark ? 'ff' : 'dd'))

        ctx.fillStyle = grad
        ctx.fill()
      })

      raf = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [dark])

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      style={{ display: 'block' }}
    />
  )
}