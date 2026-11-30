import { useEffect, useRef } from 'react'

/**
 * Full-screen canvas that renders:
 * - A soft radial glow that follows the mouse
 * - Floating micro-dots that drift toward the cursor
 */
export default function MouseGlow() {
  const canvasRef = useRef(null)
  const mouse = useRef({ x: -9999, y: -9999 })

  // Warm gradient palette from AnimatedThreads
  const COLORS = ['#f97316', '#e879f9', '#a855f7', '#fbbf24']

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let raf

    const DOTS = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.8 + 0.4,
      alpha: Math.random() * 0.5 + 0.2,
      colorIdx: Math.floor(Math.random() * COLORS.length),
    }))

    function resize() {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    function onMove(e) {
      const rect = canvas.getBoundingClientRect()
      mouse.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }
    window.addEventListener('mousemove', onMove)

    // Parse all gradient colors
    const colorRGBs = COLORS.map(c => ({
      r: parseInt(c.slice(1, 3), 16),
      g: parseInt(c.slice(3, 5), 16),
      b: parseInt(c.slice(5, 7), 16),
    }))

    function draw() {
      const W = canvas.width, H = canvas.height
      ctx.clearRect(0, 0, W, H)

      const mx = mouse.current.x, my = mouse.current.y

      // Radial glow around cursor (warm gradient)
      if (mx > 0) {
        const grad = ctx.createRadialGradient(mx, my, 0, mx, my, 300)
        grad.addColorStop(0,   'rgba(249, 115, 22, 0.22)')
        grad.addColorStop(0.4, 'rgba(232, 121, 249, 0.12)')
        grad.addColorStop(1,   'rgba(168, 85, 247, 0)')
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, W, H)
      }

      // Floating dots — gently attracted to mouse
      DOTS.forEach(dot => {
        const dx = mx - dot.x, dy = my - dot.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 320 && mx > 0) {
          dot.vx += (dx / dist) * 0.018
          dot.vy += (dy / dist) * 0.018
        }
        dot.vx *= 0.96
        dot.vy *= 0.96
        dot.x += dot.vx
        dot.y += dot.vy
        // Wrap edges
        if (dot.x < 0) dot.x = W
        if (dot.x > W) dot.x = 0
        if (dot.y < 0) dot.y = H
        if (dot.y > H) dot.y = 0

        // Proximity brightness boost
        const proximity = Math.max(0, 1 - dist / 260)
        const col = colorRGBs[dot.colorIdx]
        const a = dot.alpha + proximity * 0.55

        ctx.beginPath()
        ctx.arc(dot.x, dot.y, dot.r + proximity * 1.4, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${col.r},${col.g},${col.b},${Math.min(a, 0.85)})`
        ctx.fill()
      })

      raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ display: 'block' }}
    />
  )
}