import { useNavigate } from 'react-router-dom'
import { useRef, useState } from 'react'
import { Zap, ArrowRight } from 'lucide-react'
import Logo from '../components/Logo'
import MouseGlow from '../components/MouseGlow'
import ColorBlobs from '../components/ColorBlobs'
import ScrollReveal from '../components/ScrollReveal'

// ── Word-by-word reveal ──────────────────────────────────
function WordReveal({ text, className, baseDelay = 0 }) {
  const words = text.split(' ')
  return (
    <span className={className}>
      {words.map((word, i) => (
        <span
          key={i}
          className="inline-block"
          style={{
            animation: `word-up 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${baseDelay + i * 90}ms both`,
          }}
        >
          {word}{i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  )
}

// ── Particle burst overlay (fires on CTA click) ──────────
function ParticleBurst({ x, y }) {
  const particles = Array.from({ length: 22 }, (_, i) => {
    const angle = (i / 22) * Math.PI * 2
    const dist  = 55 + Math.random() * 75
    const size  = Math.random() * 5 + 2
    return { tx: Math.cos(angle) * dist, ty: Math.sin(angle) * dist, size, delay: Math.random() * 90 }
  })

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {/* Expanding ring */}
      <div
        className="absolute rounded-full border-2 border-[#635bff]/50 w-28 h-28"
        style={{ left: x, top: y, animation: 'ring-pop 0.55s ease-out forwards' }}
      />
      {/* Second ring, delayed */}
      <div
        className="absolute rounded-full border border-[#635bff]/25 w-28 h-28"
        style={{ left: x, top: y, animation: 'ring-pop 0.55s ease-out 80ms forwards' }}
      />
      {/* Dots */}
      {particles.map((p, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            left: x, top: y,
            width: p.size, height: p.size,
            marginLeft: -p.size / 2, marginTop: -p.size / 2,
            background: i % 3 === 0 ? '#a855f7' : i % 3 === 1 ? '#635bff' : '#f97316',
            '--tx': `${p.tx}px`,
            '--ty': `${p.ty}px`,
            animation: `particle-fly 0.5s ease-out ${p.delay}ms forwards`,
          }}
        />
      ))}
    </div>
  )
}

// ── Magnetic button with ripple + optional particle burst ─
function MagneticButton({ children, onClick, className, burst = false }) {
  const ref = useRef(null)
  const [pos, setPos]       = useState({ x: 0, y: 0 })
  const [ripple, setRipple] = useState(null)
  const [burstPt, setBurst] = useState(null)

  function onMove(e) {
    const rect = ref.current.getBoundingClientRect()
    setPos({
      x: (e.clientX - rect.left - rect.width  / 2) * 0.22,
      y: (e.clientY - rect.top  - rect.height / 2) * 0.22,
    })
  }
  function onLeave() { setPos({ x: 0, y: 0 }) }

  function handleClick(e) {
    // Ripple (relative to button)
    const rect = ref.current.getBoundingClientRect()
    setRipple({ x: e.clientX - rect.left, y: e.clientY - rect.top })
    setTimeout(() => setRipple(null), 700)

    // Particle burst (absolute on page)
    if (burst) {
      setBurst({ x: e.clientX, y: e.clientY })
      setTimeout(() => setBurst(null), 600)
    }

    onClick?.(e)
  }

  return (
    <>
      <button
        ref={ref}
        onClick={handleClick}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className={`${className} relative overflow-hidden`}
        style={{
          transform: `translate(${pos.x}px, ${pos.y}px)`,
          transition: 'transform 0.18s ease',
        }}
      >
        {children}
        {ripple && (
          <span
            className="absolute rounded-full bg-white/25 pointer-events-none"
            style={{
              left: ripple.x, top: ripple.y,
              width: 10, height: 10,
              marginLeft: -5, marginTop: -5,
              animation: 'btn-ripple 0.65s ease-out forwards',
            }}
          />
        )}
      </button>

      {burstPt && <ParticleBurst x={burstPt.x} y={burstPt.y} />}
    </>
  )
}

// ── Tilt card ────────────────────────────────────────────
function TiltCard({ children, className }) {
  const ref = useRef(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })

  function onMove(e) {
    const rect = ref.current.getBoundingClientRect()
    setTilt({
      rx: -((e.clientY - rect.top)  / rect.height - 0.5) * 10,
      ry:  ((e.clientX - rect.left) / rect.width  - 0.5) * 10,
    })
  }
  function onLeave() { setTilt({ rx: 0, ry: 0 }) }

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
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

// ── Feature data ─────────────────────────────────────────
const FEATURES = [
  { label: 'Filler detection', desc: 'Spot every "um", "uh", "like" in real time.' },
  { label: 'Pace analysis',    desc: 'Words per minute, pauses, and rhythm.' },
  { label: 'Confidence score', desc: 'Language strength and assertiveness rating.' },
]

const PILLS = ['Filler word detection', 'Pace analysis', 'Confidence scoring', 'PDF reports', 'Radar chart', 'Coaching tips']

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
        <div
          className="relative z-10 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#f0efff] text-[#635bff] text-xs font-semibold mb-7 border border-[#e0defb]"
          style={{ animation: 'word-up 0.6s cubic-bezier(0.16,1,0.3,1) 100ms both' }}
        >
          <Zap size={11} /> AI-powered speech analysis
        </div>

        {/* Hero heading — word by word */}
        <h1 className="relative z-10 text-5xl md:text-7xl font-bold text-[#0a2540] leading-[1.08] max-w-2xl mb-6 tracking-tight">
          <WordReveal text="Speak with" baseDelay={200} />
          <br />
          <WordReveal
            text="confidence"
            baseDelay={450}
            className="text-[#635bff]"
          />
        </h1>

        <p
          className="relative z-10 text-lg text-[#425466] max-w-md mb-10 leading-relaxed"
          style={{ animation: 'word-up 0.65s cubic-bezier(0.16,1,0.3,1) 620ms both' }}
        >
          Record yourself, get instant feedback on pace, clarity, fillers and more — with actionable coaching tips.
        </p>

        {/* CTA — fires particle burst */}
        <MagneticButton
          burst
          onClick={() => setTimeout(() => navigate('/prepare'), 380)}
          className="relative z-10 btn-primary text-base py-3.5 px-8 shadow-lg shadow-[#635bff]/25"
          style={{ animation: 'word-up 0.65s cubic-bezier(0.16,1,0.3,1) 750ms both' }}
        >
          Start practicing <ArrowRight size={16} />
        </MagneticButton>

        {/* Feature pills — staggered reveal */}
        <div className="relative z-10 flex flex-wrap gap-2 justify-center mt-10">
          {PILLS.map((f, i) => (
            <span
              key={f}
              className="px-3 py-1.5 rounded-full border border-[#e6ebf1] text-xs text-[#425466] bg-white/70 backdrop-blur-sm"
              style={{ animation: `word-up 0.55s cubic-bezier(0.16,1,0.3,1) ${800 + i * 60}ms both` }}
            >
              {f}
            </span>
          ))}
        </div>
      </div>

      {/* Feature cards — scroll reveal with stagger */}
      <div className="relative z-10 border-t border-[#e6ebf1] bg-[#f6f9fc]/80 py-16 px-6">
        <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => (
            <ScrollReveal key={f.label} delay={i * 110} from="bottom">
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
          {[['8', 'Metrics analyzed'], ['<5s', 'Results time'], ['100', 'Point scale']].map(([val, label], i) => (
            <ScrollReveal key={label} delay={i * 90} from="bottom">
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
