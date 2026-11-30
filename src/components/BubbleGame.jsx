import { useEffect, useRef, useState } from 'react'

const FILLERS = ['um', 'uh', 'like', 'you know', 'so', 'basically', 'literally', 'right?', 'actually', 'kind of', 'sort of', 'I mean']

const PALETTE = [
  ['#635bff', '#818cf8'],
  ['#a78bfa', '#c4b5fd'],
  ['#e879f9', '#f0abfc'],
  ['#ec4899', '#f9a8d4'],
  ['#60a5fa', '#93c5fd'],
  ['#a855f7', '#d8b4fe'],
]

function rand(a, b) { return a + Math.random() * (b - a) }

function makeBubble(id, w, h) {
  const r = rand(24, 46)
  const cp = PALETTE[Math.floor(Math.random() * PALETTE.length)]
  return {
    id,
    word: FILLERS[Math.floor(Math.random() * FILLERS.length)],
    r, cp,
    x: rand(r + 20, w - r - 20),
    y: h + r + rand(0, 60),
    vy: rand(0.45, 0.9),           // smooth gentle rise
    wobbleFreq: rand(0.012, 0.03),
    wobbleAmp: rand(10, 22),
    wobblePhase: Math.random() * Math.PI * 2,
    age: 0,
    scale: 0,                       // animate in
    alive: true,
  }
}

export default function BubbleGame({ onScore }) {
  const canvasRef = useRef(null)
  const bubblesRef = useRef([])
  const idRef = useRef(0)
  const lastSpawnRef = useRef(0)
  const frameRef = useRef(null)
  const scoreRef = useRef(0)
  const [score, setScore] = useState(0)
  const [popFlashes, setPopFlashes] = useState([]) // brief DOM flash on pop

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let running = true

    function resize() {
      canvas.width = canvas.offsetWidth * devicePixelRatio
      canvas.height = canvas.offsetHeight * devicePixelRatio
      ctx.scale(devicePixelRatio, devicePixelRatio)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    function tick(ts) {
      if (!running) return
      const W = canvas.offsetWidth
      const H = canvas.offsetHeight

      // Spawn
      if (ts - lastSpawnRef.current > 1100) {
        lastSpawnRef.current = ts
        const n = Math.random() < 0.3 ? 2 : 1
        for (let i = 0; i < n; i++) bubblesRef.current.push(makeBubble(++idRef.current, W, H))
      }

      // Update
      bubblesRef.current = bubblesRef.current
        .map(b => ({
          ...b,
          age: b.age + 1,
          y: b.y - b.vy,
          x: b.x + Math.sin(b.age * b.wobbleFreq + b.wobblePhase) * b.wobbleAmp * 0.025,
          scale: Math.min(1, b.scale + 0.04), // pop-in ease
        }))
        .filter(b => b.y + b.r > -20)

      // Draw
      ctx.clearRect(0, 0, W, H)

      bubblesRef.current.forEach(b => {
        // Opacity: fade in at bottom, fade out near top
        const fadeIn = Math.min(1, (H - b.y) / (H * 0.12))
        const fadeOut = Math.min(1, b.y / (H * 0.12))
        const alpha = Math.min(fadeIn, fadeOut, 1) * 0.82

        ctx.save()
        ctx.globalAlpha = alpha
        ctx.translate(b.x, b.y)
        ctx.scale(b.scale, b.scale)

        // Bubble fill — radial gradient
        const grad = ctx.createRadialGradient(-b.r * 0.3, -b.r * 0.3, b.r * 0.05, 0, 0, b.r)
        grad.addColorStop(0, b.cp[1] + '55')
        grad.addColorStop(0.6, b.cp[0] + '33')
        grad.addColorStop(1, b.cp[0] + '22')

        ctx.beginPath()
        ctx.arc(0, 0, b.r, 0, Math.PI * 2)
        ctx.fillStyle = grad
        ctx.fill()

        // Border
        ctx.strokeStyle = b.cp[0] + '60'
        ctx.lineWidth = 1.2
        ctx.stroke()

        // Specular highlight
        const shine = ctx.createRadialGradient(-b.r * 0.35, -b.r * 0.38, 0, -b.r * 0.35, -b.r * 0.38, b.r * 0.45)
        shine.addColorStop(0, 'rgba(255,255,255,0.45)')
        shine.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.beginPath()
        ctx.arc(0, 0, b.r, 0, Math.PI * 2)
        ctx.fillStyle = shine
        ctx.fill()

        // Text
        const fontSize = b.r < 32 ? 9 : b.r < 40 ? 10 : 12
        ctx.font = `600 ${fontSize}px Inter, sans-serif`
        ctx.fillStyle = b.cp[0]
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(b.word, 0, 0)

        ctx.restore()
      })

      frameRef.current = requestAnimationFrame(tick)
    }

    frameRef.current = requestAnimationFrame(tick)
    return () => {
      running = false
      cancelAnimationFrame(frameRef.current)
      ro.disconnect()
    }
  }, [])

  function handleClick(e) {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const cx = e.clientX - rect.left
    const cy = e.clientY - rect.top

    // Hit-test in reverse (top bubble first)
    const hit = [...bubblesRef.current].reverse().find(b => {
      const dx = b.x - cx, dy = b.y - cy
      return Math.sqrt(dx * dx + dy * dy) <= b.r
    })

    if (hit) {
      bubblesRef.current = bubblesRef.current.filter(b => b.id !== hit.id)
      scoreRef.current += 1
      setScore(scoreRef.current)
      onScore?.(scoreRef.current)

      // Brief DOM flash
      const flashId = Date.now() + Math.random()
      setPopFlashes(prev => [...prev, { id: flashId, x: cx, y: cy, color: hit.cp[0] }])
      setTimeout(() => setPopFlashes(prev => prev.filter(f => f.id !== flashId)), 500)
    }
  }

  return (
    <div className="absolute inset-0 pointer-events-none select-none">
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        className="absolute inset-0 w-full h-full pointer-events-auto"
        style={{ cursor: 'default' }}
      />

      {/* Pop flash particles */}
      {popFlashes.map(f => (
        <div key={f.id} className="absolute pointer-events-none" style={{ left: f.x, top: f.y, transform: 'translate(-50%,-50%)' }}>
          {[...Array(8)].map((_, i) => {
            const angle = (i / 8) * 360
            return (
              <div key={i} style={{
                position: 'absolute',
                width: 5, height: 5,
                borderRadius: '50%',
                background: f.color,
                left: 0, top: 0,
                transform: `translate(-50%,-50%) rotate(${angle}deg) translateY(-18px)`,
                animation: 'popParticle 0.45s ease-out forwards',
              }} />
            )
          })}
        </div>
      ))}

      {/* Score badge */}
      {score > 0 && (
        <div className="absolute top-4 right-4 pointer-events-none z-10 flex items-center gap-1.5 bg-white/70 backdrop-blur-sm border border-[#e6ebf1] rounded-full px-3 py-1 shadow-sm">
          <div className="w-1.5 h-1.5 rounded-full bg-[#635bff]" />
          <span className="text-xs font-semibold text-[#635bff]">{score} popped</span>
        </div>
      )}

      <style>{`
        @keyframes popParticle {
          0%   { opacity: 1; transform: translate(-50%,-50%) rotate(var(--a,0deg)) translateY(0px) scale(1); }
          100% { opacity: 0; transform: translate(-50%,-50%) rotate(var(--a,0deg)) translateY(-28px) scale(0); }
        }
      `}</style>
    </div>
  )
}