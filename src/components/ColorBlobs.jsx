import { useEffect, useRef } from 'react'

/**
 * Large, bold colorful organic blob shapes — warm orange/peach/purple palette.
 * Renders on canvas with slow drift animation.
 */
export default function ColorBlobs({ className = '' }) {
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

    let t = 0

    // Blob definitions: cx/cy as fraction of W/H, rx/ry as fraction of W, color, alpha
    const BLOBS = [
      { cx: 0.85, cy: 0.15, rx: 0.40, ry: 0.38, color1: '#f97316', color2: '#fb923c', phase: 0.0 },
      { cx: 0.75, cy: 0.55, rx: 0.38, ry: 0.42, color1: '#a855f7', color2: '#c084fc', phase: 1.1 },
      { cx: 0.92, cy: 0.72, rx: 0.32, ry: 0.30, color1: '#fbbf24', color2: '#fde68a', phase: 2.2 },
      { cx: 0.65, cy: 0.25, rx: 0.28, ry: 0.32, color1: '#f472b6', color2: '#fb923c', phase: 0.7 },
    ]

    function drawBlob(cx, cy, rx, ry, color1, color2, t, phase) {
      const W = canvas.offsetWidth, H = canvas.offsetHeight
      const x = cx * W + Math.sin(t * 0.4 + phase) * W * 0.03
      const y = cy * H + Math.cos(t * 0.3 + phase) * H * 0.04

      ctx.save()
      ctx.translate(x, y)

      // Organic shape using bezier curves
      const breathe = 1 + Math.sin(t * 0.6 + phase) * 0.06
      const bx = rx * W * breathe
      const by = ry * H * breathe

      ctx.beginPath()
      // Draw an organic blob using multiple bezier curves
      const wobble = t * 0.5 + phase
      const w1 = Math.sin(wobble) * 0.18
      const w2 = Math.cos(wobble * 0.7) * 0.15
      const w3 = Math.sin(wobble * 1.3) * 0.12

      ctx.moveTo(0, -by)
      ctx.bezierCurveTo(
        bx * (0.8 + w1),  -by * 0.5,
        bx * (0.9 + w2),   by * 0.3,
        0,                  by
      )
      ctx.bezierCurveTo(
        -bx * (0.7 + w3),  by * 0.6,
        -bx * (0.85 + w1), -by * 0.2,
        0,                  -by
      )
      ctx.closePath()

      // Radial gradient fill
      const grad = ctx.createRadialGradient(0, -by * 0.2, 0, 0, 0, Math.max(bx, by))
      grad.addColorStop(0, color1 + 'cc')
      grad.addColorStop(0.5, color2 + '99')
      grad.addColorStop(1, color1 + '00')

      ctx.fillStyle = grad
      ctx.fill()
      ctx.restore()
    }

    function drawFrame() {
      const W = canvas.offsetWidth, H = canvas.offsetHeight
      ctx.clearRect(0, 0, W, H)
      t += 0.012

      BLOBS.forEach(b => {
        drawBlob(b.cx, b.cy, b.rx, b.ry, b.color1, b.color2, t, b.phase)
      })

      raf = requestAnimationFrame(drawFrame)
    }

    raf = requestAnimationFrame(drawFrame)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [])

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