import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import Logo from '../components/Logo'
import BreathingOrb from '../components/BreathingOrb'


// Phases: inhale 4s → hold 2s → exhale 4s → hold 2s = 12s cycle
const CYCLE = [
  { label: 'Breathe in',  duration: 4000, scale: 1.0 },
  { label: 'Hold',        duration: 2000, scale: 1.0 },
  { label: 'Breathe out', duration: 4000, scale: 0.0 },
  { label: 'Hold',        duration: 2000, scale: 0.0 },
]

export default function CalmDown() {
  const navigate = useNavigate()
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [progress, setProgress] = useState(0)
  const [rounds, setRounds] = useState(0)
  const [visible, setVisible] = useState(false)
  const startRef = useRef(null)
  const rafRef = useRef(null)
  const audioRef = useRef(null)

  // Fade in on mount
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 60)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    audioRef.current = new Audio('https://cdn.pixabay.com/audio/2022/10/16/audio_a1da6f7b99.mp3')
    audioRef.current.loop = true
    audioRef.current.volume = 0.35
    audioRef.current.play().catch(() => {})
    return () => {
      audioRef.current.pause()
    }
  }, [])

  useEffect(() => {
    let phase = phaseIdx
    let localRounds = rounds
    startRef.current = performance.now()

    function tick(now) {
      const elapsed = now - startRef.current
      const phaseDur = CYCLE[phase].duration
      const p = Math.min(elapsed / phaseDur, 1)
      setProgress(p)

      if (p >= 1) {
        phase = (phase + 1) % CYCLE.length
        if (phase === 0) localRounds++
        setPhaseIdx(phase)
        setRounds(localRounds)
        startRef.current = performance.now()
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  // Compute orb scale 0.35 → 1.0 based on phase + progress
  function getOrbScale() {
    const cur = CYCLE[phaseIdx]
    const next = CYCLE[(phaseIdx + 1) % CYCLE.length]

    if (cur.label === 'Breathe in')  return 0.35 + progress * 0.65
    if (cur.label === 'Breathe out') return 1.0 - progress * 0.65
    // hold phases: stay at start scale
    return cur.scale === 1.0 ? 1.0 : 0.35
  }

  const orbScale = getOrbScale()

  return (
    <div
      className="min-h-screen bg-[#0a0a14] flex flex-col relative overflow-hidden"
      style={{ opacity: visible ? 1 : 0, transition: 'opacity 0.9s ease' }}
    >
      {/* Subtle radial bg */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_60%,rgba(99,91,255,0.22)_0%,transparent_70%)] pointer-events-none" />

      <nav className="flex items-center justify-between px-6 md:px-10 py-4 border-b border-white/10 relative z-10">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <Logo size={36} />
          <span className="text-sm font-semibold text-white/80">VocalIQ</span>
        </div>
        <button
          onClick={() => navigate('/record')}
          className="text-sm font-medium text-white/70 hover:text-white border border-white/20 hover:border-white/50 bg-white/5 hover:bg-white/10 rounded-lg px-4 py-2 transition-all duration-200"
        >
          Skip →
        </button>
      </nav>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-12 gap-12">
        {/* Instruction text */}
        <div className="text-center">
          <p className="text-white/40 text-xs uppercase tracking-widest mb-2">Breathing exercise</p>
          <h1 className="text-2xl font-semibold text-white/90">Take a moment to settle in</h1>
        </div>

        {/* Orb */}
        <div className="flex items-center justify-center">
          <BreathingOrb scale={orbScale} phase={CYCLE[phaseIdx].label} />
        </div>

        {/* Phase label */}
        <div className="text-center">
          <p className="text-3xl font-light text-white/90 tracking-wide mb-1">
            {CYCLE[phaseIdx].label}
          </p>
          <p className="text-sm text-white/35">
            {CYCLE[phaseIdx].duration / 1000}s
          </p>
        </div>

        {/* Progress dots */}
        <div className="flex gap-2">
          {CYCLE.map((_, i) => (
            <div
              key={i}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${i === phaseIdx ? 'bg-white scale-125' : 'bg-white/25'}`}
            />
          ))}
        </div>

        {/* CTA after 1+ rounds */}
        <button
          onClick={() => navigate('/record')}
          className={`btn-primary py-3 px-8 transition-opacity duration-700 ${rounds >= 1 ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        >
          I'm ready — start recording
        </button>
      </div>
    </div>
  )
}