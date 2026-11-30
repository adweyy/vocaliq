import { useNavigate } from 'react-router-dom'
import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, ArrowRight } from 'lucide-react'
import Logo from '../components/Logo'
import MouseGlow from '../components/MouseGlow'
import ColorBlobs from '../components/ColorBlobs'
import ScrollReveal from '../components/ScrollReveal'

// Spring easing used throughout
const SPRING = [0.16, 1, 0.3, 1]

// ── Word-by-word hero reveal ─────────────────────────────
function WordReveal({ text, className, baseDelay = 0 }) {
  return (
    <span className={className}>
      {text.split(' ').map((word, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: baseDelay + i * 0.09, ease: SPRING }}
        >
          {word}{i < text.split(' ').length - 1 ? ' ' : ''}
        </motion.span>
      ))}
    </span>
  )
}

// ── Particle burst (fires on CTA click) ─────────────────
function ParticleBurst({ x, y }) {
  const particles = Array.from({ length: 22 }, (_, i) => {
    const angle = (i / 22) * Math.PI * 2
    const dist  = 55 + Math.random() * 75
    const size  = Math.random() * 5 + 2
    return {
      tx:    Math.cos(angle) * dist,
      ty:    Math.sin(angle) * dist,
      size,
      delay: Math.random() * 0.08,
      color: ['#a855f7', '#635bff', '#f97316'][i % 3],
    }
  })

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {/* Ring 1 */}
      <motion.div
        className="absolute rounded-full border-2 border-[#635bff]/50"
        style={{ left: x, top: y, width: 112, height: 112, marginLeft: -56, marginTop: -56 }}
        initial={{ scale: 0, opacity: 0.7 }}
        animate={{ scale: 1, opacity: 0 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
      />
      {/* Ring 2 */}
      <motion.div
        className="absolute rounded-full border border-[#635bff]/30"
        style={{ left: x, top: y, width: 112, height: 112, marginLeft: -56, marginTop: -56 }}
        initial={{ scale: 0, opacity: 0.5 }}
        animate={{ scale: 1.4, opacity: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut', delay: 0.08 }}
      />
      {/* Dots */}
      {particles.map((p, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            left: x, top: y,
            width: p.size, height: p.size,
            marginLeft: -p.size / 2, marginTop: -p.size / 2,
            background: p.color,
          }}
          initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
          animate={{ x: p.tx, y: p.ty, scale: 0, opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut', delay: p.delay }}
        />
      ))}
    </div>
  )
}

// ── Magnetic button with ripple + optional burst ─────────
function MagneticButton({ children, onClick, className, withBurst = false }) {
  const ref    = useRef(null)
  const [pos,    setPos]    = useState({ x: 0, y: 0 })
  const [ripple, setRipple] = useState(null)
  const [burst,  setBurst]  = useState(null)

  function onMove(e) {
    const r = ref.current.getBoundingClientRect()
    setPos({
      x: (e.clientX - r.left - r.width  / 2) * 0.22,
      y: (e.clientY - r.top  - r.height / 2) * 0.22,
    })
  }

  function handleClick(e) {
    // Ripple (relative to button)
    const r = ref.current.getBoundingClientRect()
    const rx = e.clientX - r.left
    const ry = e.clientY - r.top
    setRipple({ x: rx, y: ry, id: Date.now() })

    // Particle burst (absolute on page)
    if (withBurst) {
      setBurst({ x: e.clientX, y: e.clientY, id: Date.now() })
      setTimeout(() => setBurst(null), 650)
    }

    onClick?.(e)
  }

  return (
    <>
      <button
        ref={ref}
        onClick={handleClick}
        onMouseMove={onMove}
        onMouseLeave={() => setPos({ x: 0, y: 0 })}
        className={`${className} relative overflow-hidden`}
        style={{ transform: `translate(${pos.x}px,${pos.y}px)`, transition: 'transform 0.18s ease' }}
      >
        {children}
        <AnimatePresence>
          {ripple && (
            <motion.span
              key={ripple.id}
              className="absolute rounded-full bg-white/25 pointer-events-none"
              style={{ left: ripple.x, top: ripple.y, width: 10, height: 10, marginLeft: -5, marginTop: -5 }}
              initial={{ scale: 0, opacity: 0.5 }}
              animate={{ scale: 22, opacity: 0 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              onAnimationComplete={() => setRipple(null)}
            />
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {burst && <ParticleBurst key={burst.id} x={burst.x} y={burst.y} />}
      </AnimatePresence>
    </>
  )
}

// ── 3-D tilt card ────────────────────────────────────────
function TiltCard({ children, className }) {
  const ref = useRef(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })

  function onMove(e) {
    const r = ref.current.getBoundingClientRect()
    setTilt({
      rx: -((e.clientY - r.top)  / r.height - 0.5) * 10,
      ry:  ((e.clientX - r.left) / r.width  - 0.5) * 10,
    })
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      className={className}
      style={{
        transform: `perspective(600px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 0.25s ease',
      }}
    >
      {children}
    </div>
  )
}

// ── Data ─────────────────────────────────────────────────
const FEATURES = [
  { label: 'Filler detection', desc: 'Spot every "um", "uh", "like" in real time.' },
  { label: 'Pace analysis',    desc: 'Words per minute, pauses, and rhythm.' },
  { label: 'Confidence score', desc: 'Language strength and assertiveness rating.' },
]
const PILLS = ['Filler word detection','Pace analysis','Confidence scoring','PDF reports','Radar chart','Coaching tips']
const STATS = [['8','Metrics analyzed'],['<5s','Results time'],['100','Point scale']]

// ── Page ─────────────────────────────────────────────────
export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-white flex flex-col relative overflow-hidden">
      <MouseGlow />

      {/* Nav */}
      <nav className="flex items-center justify-between px-6 md:px-10 py-4 border-b border-[#e6ebf1] relative z-10 bg-white/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <Logo size={40} />
          <span className="text-sm font-semibold text-[#0a2540]">VocalIQ</span>
        </div>
        <MagneticButton onClick={() => navigate('/prepare')} className="btn-primary text-xs py-2 px-4">
          Get started
        </MagneticButton>
      </nav>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center pt-16 pb-24 relative">
        <div className="absolute inset-0 pointer-events-none">
          <ColorBlobs />
        </div>

        {/* Badge */}
        <motion.div
          className="relative z-10 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#f0efff] text-[#635bff] text-xs font-semibold mb-7 border border-[#e0defb]"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: SPRING }}
        >
          <Zap size={11} /> AI-powered speech analysis
        </motion.div>

        {/* Heading — word by word */}
        <h1 className="relative z-10 text-5xl md:text-7xl font-bold text-[#0a2540] leading-[1.08] max-w-2xl mb-6 tracking-tight">
          <WordReveal text="Speak with" baseDelay={0.2} />
          <br />
          <WordReveal text="confidence" baseDelay={0.45} className="text-[#635bff]" />
        </h1>

        {/* Subtext */}
        <motion.p
          className="relative z-10 text-lg text-[#425466] max-w-md mb-10 leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.62, ease: SPRING }}
        >
          Record yourself, get instant feedback on pace, clarity, fillers and more — with actionable coaching tips.
        </motion.p>

        {/* CTA — fires particle burst then navigates */}
        <motion.div
          className="relative z-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.75, ease: SPRING }}
        >
          <MagneticButton
            withBurst
            onClick={() => setTimeout(() => navigate('/prepare'), 390)}
            className="btn-primary text-base py-3.5 px-8 shadow-lg shadow-[#635bff]/25"
          >
            Start practicing <ArrowRight size={16} />
          </MagneticButton>
        </motion.div>

        {/* Feature pills — staggered mount */}
        <div className="relative z-10 flex flex-wrap gap-2 justify-center mt-10">
          {PILLS.map((f, i) => (
            <motion.span
              key={f}
              className="px-3 py-1.5 rounded-full border border-[#e6ebf1] text-xs text-[#425466] bg-white/70 backdrop-blur-sm"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.85 + i * 0.06, ease: SPRING }}
            >
              {f}
            </motion.span>
          ))}
        </div>
      </div>

      {/* Feature cards — scroll reveal with stagger */}
      <div className="relative z-10 border-t border-[#e6ebf1] bg-[#f6f9fc]/80 py-16 px-6">
        <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => (
            <ScrollReveal key={f.label} delay={i * 0.11}>
              <TiltCard className="bg-white rounded-xl border border-[#e6ebf1] p-6 shadow-sm cursor-default h-full">
                <div className="w-8 h-8 rounded-lg bg-[#f0efff] flex items-center justify-center mb-4">
                  <span className="w-2 h-2 rounded-full bg-[#635bff]" />
                </div>
                <div className="text-sm font-semibold text-[#0a2540] mb-1">{f.label}</div>
                <div className="text-xs text-[#425466] leading-relaxed">{f.desc}</div>
              </TiltCard>
            </ScrollReveal>
          ))}
        </div>
      </div>

      {/* Stats — scroll reveal with stagger */}
      <div className="relative z-10 border-t border-[#e6ebf1] bg-white py-10 px-6">
        <div className="max-w-2xl mx-auto grid grid-cols-3 gap-6 text-center">
          {STATS.map(([val, label], i) => (
            <ScrollReveal key={label} delay={i * 0.09}>
              <div>
                <div className="text-3xl font-bold text-[#0a2540] mb-1">{val}</div>
                <div className="text-xs text-[#425466]">{label}</div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </div>
  )
}
