import { useEffect, useRef } from 'react'

export default function BreathingOrb({ scale = 0.5, phase }) {
  const canvasRef = useRef(null)
  const scaleRef = useRef(scale)
  const rafRef = useRef(null)

  useEffect(() => {
    scaleRef.current = scale
  }, [scale])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d', { alpha: true })
    const SIZE = 480
    canvas.width = SIZE * devicePixelRatio
    canvas.height = SIZE * devicePixelRatio
    ctx.scale(devicePixelRatio, devicePixelRatio)

    let t = 0
    const cx = SIZE / 2
    const cy = SIZE / 2
    const PETALS = 8

    function draw() {
      t += 0.014
      ctx.clearRect(0, 0, SIZE, SIZE)

      const s = 0.38 + scaleRef.current * 0.62
      const baseR = 110 * s

      const ambient = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseR * 3.2)
      ambient.addColorStop(0,   `rgba(99,91,255,${0.22 * s})`)
      ambient.addColorStop(0.4, `rgba(168,85,247,${0.14 * s})`)
      ambient.addColorStop(0.8, `rgba(232,121,249,${0.06 * s})`)
      ambient.addColorStop(1,   'rgba(0,0,0,0)')
      ctx.fillStyle = ambient
      ctx.beginPath()
      ctx.arc(cx, cy, baseR * 3.2, 0, Math.PI * 2)
      ctx.fill()

      for (let layer = 0; layer < 2; layer++) {
        const layerOffset = layer * Math.PI / PETALS
        const layerScale = layer === 0 ? 1 : 0.72
        for (let p = 0; p < PETALS; p++) {
          const angle = (p / PETALS) * Math.PI * 2 + t * 0.2 + layerOffset
          const dist = baseR * (layer === 0 ? 0.48 : 0.3)
          const px = cx + Math.cos(angle) * dist
          const py = cy + Math.sin(angle) * dist
          const r = baseR * layerScale * (0.78 + Math.sin(t * 1.3 + p * 0.8) * 0.08)

          const grad = ctx.createRadialGradient(px, py, 0, px, py, r)
          if (layer === 0) {
            grad.addColorStop(0,   `rgba(99,91,255,${0.82 * s})`)
            grad.addColorStop(0.45, `rgba(168,85,247,${0.55 * s})`)
            grad.addColorStop(1,   'rgba(232,121,249,0)')
          } else {
            grad.addColorStop(0,   `rgba(139,120,255,${0.6 * s})`)
            grad.addColorStop(0.5, `rgba(200,100,255,${0.35 * s})`)
            grad.addColorStop(1,   'rgba(232,121,249,0)')
          }

          ctx.globalCompositeOperation = 'lighter'
          ctx.beginPath()
          ctx.arc(px, py, r, 0, Math.PI * 2)
          ctx.fillStyle = grad
          ctx.fill()
          ctx.globalCompositeOperation = 'source-over'
        }
      }

      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseR * 0.55)
      core.addColorStop(0,   `rgba(255,255,255,${0.95 * s})`)
      core.addColorStop(0.5, `rgba(210,200,255,${0.5 * s})`)
      core.addColorStop(1,   'rgba(0,0,0,0)')
      ctx.fillStyle = core
      ctx.beginPath()
      ctx.arc(cx, cy, baseR * 0.55, 0, Math.PI * 2)
      ctx.fill()

      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: 480,
        height: 480,
        display: 'block',
        background: 'transparent',
        borderRadius: '50%',
        mixBlendMode: 'screen',
      }}
    />
  )
}