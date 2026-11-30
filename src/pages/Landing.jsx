import { useNavigate } from 'react-router-dom'
import { useRef, useState, useEffect } from 'react'
import {
  motion, AnimatePresence,
  useSpring, useMotionValue,
  useScroll, useTransform
} from 'framer-motion'
import {
  Zap, ArrowRight, Mic, BarChart2, MessageSquare,
  Star, CheckCircle, TrendingUp, Volume2, PauseCircle,
  BookOpen, ShieldCheck, ChevronRight
} from 'lucide-react'
import Logo from '../components/Logo'
import MouseGlow from '../components/MouseGlow'
import ColorBlobs from '../components/ColorBlobs'
// ColorBlobs kept as subtle ambient layer under hyperspace

const EASE = [0.16, 1, 0.3, 1]

// ─── Cursor (dot only, no ring) ──────────────────────────
function LiquidCursor() {
  const x    = useMotionValue(-200)
  const y    = useMotionValue(-200)
  const dotX = useSpring(x, { stiffness: 700, damping: 38 })
  const dotY = useSpring(y, { stiffness: 700, damping: 38 })

  useEffect(() => {
    const move = (e) => { x.set(e.clientX); y.set(e.clientY) }
    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
  }, [])

  return (
    <motion.div
      className="fixed z-[9999] pointer-events-none w-3 h-3 rounded-full bg-[#635bff]"
      style={{ x: dotX, y: dotY, translateX: '-50%', translateY: '-50%', mixBlendMode: 'difference' }}
    />
  )
}

// ─── 3D Fly-In Reveal (Shopify flythrough — very visible) ─
function FlyReveal({ children, className = '' }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center 60%'],
  })
  const opacity = useTransform(scrollYProgress, [0, 0.3], [0, 1])
  const y       = useTransform(scrollYProgress, [0, 1], [120, 0])
  const rotateX = useTransform(scrollYProgress, [0, 1], [48, 0])
  const scale   = useTransform(scrollYProgress, [0, 1], [0.72, 1])
  const rawBlur = useTransform(scrollYProgress, [0, 0.4], [8, 0])
  const filter  = useTransform(rawBlur, v => `blur(${v}px)`)

  return (
    <div ref={ref} className={className} style={{ perspective: '900px', perspectiveOrigin: 'center 70%' }}>
      <motion.div style={{ opacity, y, rotateX, scale, filter, transformOrigin: 'center bottom' }}>
        {children}
      </motion.div>
    </div>
  )
}

// ─── Hyperspace Canvas (Josh Puckett style) ───────────────
function HyperspaceCanvas() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx    = canvas.getContext('2d')
    let raf

    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight }
    resize()
    window.addEventListener('resize', resize)

    const NUM = 180
    const stars = Array.from({ length: NUM }, () => makestar(canvas))
    function makestar(c) {
      const angle = Math.random() * Math.PI * 2
      return {
        angle,
        r: Math.random() * 2,          // start near center
        speed: 0.6 + Math.random() * 1.8,
        size:  0.5 + Math.random() * 1.2,
        alpha: 0.3 + Math.random() * 0.5,
        hue:   220 + Math.random() * 80, // blue-purple range
      }
    }

    function draw() {
      const W = canvas.width, H = canvas.height
      const cx = W / 2, cy = H / 2

      // Fade trail
      ctx.fillStyle = 'rgba(0,0,0,0)'
      ctx.clearRect(0, 0, W, H)

      stars.forEach(s => {
        const prevR = s.r
        s.r += s.speed * (0.5 + s.r * 0.012) // accelerate as they go further

        const x1 = cx + Math.cos(s.angle) * prevR
        const y1 = cy + Math.sin(s.angle) * prevR
        const x2 = cx + Math.cos(s.angle) * s.r
        const y2 = cy + Math.sin(s.angle) * s.r

        const alpha = Math.min(s.alpha, s.r / 60)
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.strokeStyle = `hsla(${s.hue},80%,75%,${alpha})`
        ctx.lineWidth = s.size * (0.5 + s.r / 300)
        ctx.stroke()

        // Reset when off screen
        const maxR = Math.sqrt(cx * cx + cy * cy) + 50
        if (s.r > maxR) Object.assign(s, makestar(canvas), { r: 1 })
      })

      raf = requestAnimationFrame(draw)
    }
    draw()

    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [])

  return <canvas ref={ref} className="absolute inset-0 w-full h-full opacity-60" />
}

// ─── Galaxy Canvas ────────────────────────────────────────
function GalaxyCanvas() {
  const ref    = useRef(null)
  const mouse  = useRef({ x: 0, y: 0 })
  const target = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const canvas = ref.current
    const ctx    = canvas.getContext('2d')
    let raf

    const resize = () => {
      canvas.width  = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      target.current = {
        x: ((e.clientX - r.left) / r.width  - 0.5) * 2,
        y: ((e.clientY - r.top)  / r.height - 0.5) * 2,
      }
    }
    window.addEventListener('mousemove', onMove)

    // Three star layers: far / mid / close
    const stars = [
      ...Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), size: 0.5 + Math.random() * 0.9, a: 0.3 + Math.random() * 0.4, parallax: 8,  tw: Math.random() * Math.PI * 2, tws: 0.015 + Math.random() * 0.02 })),
      ...Array.from({ length: 50 }, () => ({ x: Math.random(), y: Math.random(), size: 1  + Math.random() * 1.5, a: 0.5 + Math.random() * 0.4, parallax: 20, tw: Math.random() * Math.PI * 2, tws: 0.02  + Math.random() * 0.025 })),
      ...Array.from({ length: 25 }, () => ({ x: Math.random(), y: Math.random(), size: 2  + Math.random() * 2,   a: 0.7 + Math.random() * 0.3, parallax: 40, tw: Math.random() * Math.PI * 2, tws: 0.025 + Math.random() * 0.03  })),
    ]

    const NEBULAS = [
      { x: 0.2,  y: 0.3, r: 0.38, c: '#5b21b6', p: 12 },
      { x: 0.78, y: 0.6, r: 0.3,  c: '#7c3aed', p: 18 },
      { x: 0.5,  y: 0.85,r: 0.25, c: '#0891b2', p: 10 },
      { x: 0.88, y: 0.15,r: 0.2,  c: '#a21caf', p: 14 },
    ]

    function draw() {
      const W = canvas.width, H = canvas.height
      mouse.current.x += (target.current.x - mouse.current.x) * 0.04
      mouse.current.y += (target.current.y - mouse.current.y) * 0.04

      // Deep space bg
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.4, 0, W * 0.5, H * 0.5, W * 0.9)
      bg.addColorStop(0, '#14003a')
      bg.addColorStop(0.5, '#070015')
      bg.addColorStop(1, '#010005')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, W, H)

      // Nebulas with parallax
      NEBULAS.forEach(n => {
        const nx = n.x * W + mouse.current.x * n.p * 2
        const ny = n.y * H + mouse.current.y * n.p
        const r  = n.r * Math.min(W, H)
        const g  = ctx.createRadialGradient(nx, ny, 0, nx, ny, r)
        g.addColorStop(0,   n.c + '44')
        g.addColorStop(0.5, n.c + '18')
        g.addColorStop(1,   'transparent')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, W, H)
      })

      // Stars with parallax + twinkle
      stars.forEach(s => {
        s.tw += s.tws
        const alpha = s.a * (0.65 + 0.35 * Math.sin(s.tw))
        const px = ((s.x * W + mouse.current.x * s.parallax) % W + W) % W
        const py = ((s.y * H + mouse.current.y * s.parallax * 0.5) % H + H) % H
        ctx.beginPath()
        ctx.arc(px, py, s.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,255,255,${alpha})`
        ctx.fill()

        if (s.size > 2.2) {
          const glow = ctx.createRadialGradient(px, py, 0, px, py, s.size * 5)
          glow.addColorStop(0, `rgba(190,170,255,${alpha * 0.5})`)
          glow.addColorStop(1, 'transparent')
          ctx.fillStyle = glow
          ctx.beginPath()
          ctx.arc(px, py, s.size * 5, 0, Math.PI * 2)
          ctx.fill()
        }
      })

      raf = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
    }
  }, [])

  return <canvas ref={ref} className="absolute inset-0 w-full h-full" />
}

// ─── Word Reveal ──────────────────────────────────────────
function WordReveal({ text, className = '', baseDelay = 0 }) {
  return (
    <span className={className}>
      {text.split(' ').map((word, i) => (
        <motion.span key={i} className="inline-block"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: baseDelay + i * 0.09, ease: EASE }}>
          {word}{' '}
        </motion.span>
      ))}
    </span>
  )
}

// ─── Particle Burst ───────────────────────────────────────
function ParticleBurst({ x, y }) {
  const pts = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2
    const d = 60 + Math.random() * 80
    return { tx: Math.cos(a) * d, ty: Math.sin(a) * d, s: 2 + Math.random() * 4, delay: Math.random() * 0.08, c: ['#a855f7','#635bff','#f97316'][i%3] }
  })
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      <motion.div className="absolute rounded-full border-2 border-[#635bff]/50"
        style={{ left: x, top: y, width: 110, height: 110, marginLeft: -55, marginTop: -55 }}
        initial={{ scale: 0, opacity: 0.7 }} animate={{ scale: 1, opacity: 0 }}
        transition={{ duration: 0.55, ease: 'easeOut' }} />
      {pts.map((p, i) => (
        <motion.div key={i} className="absolute rounded-full"
          style={{ left: x, top: y, width: p.s, height: p.s, marginLeft: -p.s/2, marginTop: -p.s/2, background: p.c }}
          initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
          animate={{ x: p.tx, y: p.ty, scale: 0, opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut', delay: p.delay }} />
      ))}
    </div>
  )
}

// ─── Magnetic Button ─────────────────────────────────────
function MagneticButton({ children, onClick, className, withBurst = false }) {
  const ref = useRef(null)
  const [pos, setPos]       = useState({ x: 0, y: 0 })
  const [ripple, setRipple] = useState(null)
  const [burst, setBurst]   = useState(null)

  const handleClick = (e) => {
    const r = ref.current.getBoundingClientRect()
    setRipple({ x: e.clientX - r.left, y: e.clientY - r.top, id: Date.now() })
    if (withBurst) { setBurst({ x: e.clientX, y: e.clientY, id: Date.now() }); setTimeout(() => setBurst(null), 650) }
    onClick?.(e)
  }

  return (
    <>
      <button ref={ref} onClick={handleClick}
        onMouseMove={e => { const r = ref.current.getBoundingClientRect(); setPos({ x: (e.clientX-r.left-r.width/2)*0.22, y: (e.clientY-r.top-r.height/2)*0.22 }) }}
        onMouseLeave={() => setPos({ x: 0, y: 0 })}
        className={`${className} relative overflow-hidden`}
        style={{ transform: `translate(${pos.x}px,${pos.y}px)`, transition: 'transform 0.18s ease', cursor: 'none' }}>
        {children}
        <AnimatePresence>
          {ripple && (
            <motion.span key={ripple.id} className="absolute rounded-full bg-white/25 pointer-events-none"
              style={{ left: ripple.x, top: ripple.y, width: 10, height: 10, marginLeft: -5, marginTop: -5 }}
              initial={{ scale: 0, opacity: 0.5 }} animate={{ scale: 22, opacity: 0 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              onAnimationComplete={() => setRipple(null)} />
          )}
        </AnimatePresence>
      </button>
      <AnimatePresence>{burst && <ParticleBurst key={burst.id} x={burst.x} y={burst.y} />}</AnimatePresence>
    </>
  )
}

// ─── Glow Tilt Card (How it works) ───────────────────────
function GlowTiltCard({ children }) {
  const ref = useRef(null)
  const [t, setT]       = useState({ rx: 0, ry: 0 })
  const [hovered, setH] = useState(false)

  return (
    <div ref={ref}
      onMouseMove={e => { const r = ref.current.getBoundingClientRect(); setT({ rx: -((e.clientY-r.top)/r.height-0.5)*15, ry: ((e.clientX-r.left)/r.width-0.5)*15 }) }}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => { setT({ rx: 0, ry: 0 }); setH(false) }}
      className="p-[1.5px] rounded-2xl h-full transition-all duration-300"
      style={{
        background: hovered ? 'linear-gradient(135deg,#635bff,#a855f7,#06b6d4)' : 'linear-gradient(135deg,#e6ebf1,#d1d9e6)',
        boxShadow: hovered ? '0 0 40px rgba(99,91,255,0.35)' : 'none',
        transform: `perspective(600px) rotateX(${t.rx}deg) rotateY(${t.ry}deg)`,
        transition: 'transform 0.2s ease, box-shadow 0.3s ease, background 0.3s ease',
      }}>
      {children}
    </div>
  )
}

// ─── Dark Metric Card ─────────────────────────────────────
function MetricCard({ icon: Icon, label, desc, color }) {
  const ref = useRef(null)
  const [t, setT]       = useState({ rx: 0, ry: 0 })
  const [hovered, setH] = useState(false)

  return (
    <div ref={ref}
      onMouseMove={e => { const r = ref.current.getBoundingClientRect(); setT({ rx: -((e.clientY-r.top)/r.height-0.5)*12, ry: ((e.clientX-r.left)/r.width-0.5)*12 }) }}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => { setT({ rx: 0, ry: 0 }); setH(false) }}
      className="p-[1px] rounded-xl h-full transition-all duration-300"
      style={{
        background: hovered ? `linear-gradient(135deg, ${color}, #635bff)` : 'linear-gradient(135deg,#2a2a3e,#1a1a2e)',
        boxShadow: hovered ? `0 0 32px ${color}55` : 'none',
        transform: `perspective(500px) rotateX(${t.rx}deg) rotateY(${t.ry}deg)`,
        transition: 'transform 0.2s ease, box-shadow 0.3s ease, background 0.3s ease',
      }}>
      <div className="bg-[#0d0d1a] rounded-xl p-5 h-full flex flex-col gap-3">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${color}22` }}>
          <Icon size={18} style={{ color }} />
        </div>
        <div className="text-sm font-semibold text-white">{label}</div>
        <div className="text-xs text-white/45 leading-relaxed">{desc}</div>
      </div>
    </div>
  )
}

// ─── Review Tilt Card ────────────────────────────────────
function ReviewCard({ name, role, avatar, text }) {
  const ref = useRef(null)
  const [t, setT]       = useState({ rx: 0, ry: 0 })
  const [hovered, setH] = useState(false)

  return (
    <div ref={ref}
      onMouseMove={e => { const r = ref.current.getBoundingClientRect(); setT({ rx: -((e.clientY-r.top)/r.height-0.5)*14, ry: ((e.clientX-r.left)/r.width-0.5)*14 }) }}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => { setT({ rx:0, ry:0 }); setH(false) }}
      className="p-[1px] rounded-2xl h-full transition-all duration-300"
      style={{
        background: hovered ? 'linear-gradient(135deg,#635bff,#a855f7)' : 'linear-gradient(135deg,#2a1f4e,#1a1030)',
        boxShadow: hovered ? '0 0 40px rgba(99,91,255,0.4)' : '0 0 0 rgba(0,0,0,0)',
        transform: `perspective(600px) rotateX(${t.rx}deg) rotateY(${t.ry}deg)`,
        transition: 'transform 0.2s ease, box-shadow 0.3s ease, background 0.3s ease',
      }}>
      <div className="rounded-2xl p-6 h-full flex flex-col" style={{ background: 'rgba(10,8,28,0.95)' }}>
        <div className="flex gap-0.5 mb-4">
          {Array(5).fill(0).map((_, j) => <Star key={j} size={13} className="text-[#f59e0b]" fill="#f59e0b" />)}
        </div>
        <p className="text-sm text-white/70 leading-relaxed flex-1 mb-5">"{text}"</p>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full border border-[#635bff]/40 bg-[#635bff]/15 flex items-center justify-center text-xs font-bold text-[#a78bfa]">{avatar}</div>
          <div>
            <div className="text-sm font-semibold text-white">{name}</div>
            <div className="text-xs text-white/35">{role}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Data ─────────────────────────────────────────────────
const STEPS = [
  { n: '01', icon: Mic,        title: 'Record yourself',   desc: 'Hit record and speak naturally — a job interview answer, a presentation, a speech. No scripts required.' },
  { n: '02', icon: BarChart2,  title: 'Get your analysis', desc: 'In under 5 seconds, our AI breaks down your speech across 8 metrics using Whisper + Llama.' },
  { n: '03', icon: TrendingUp, title: 'Improve faster',    desc: 'Actionable tips per metric, a radar chart of your performance, and a downloadable PDF report.' },
]

const FEATURES = [
  { icon: Volume2,       label: 'Pace & rhythm',       desc: 'Tracks your words per minute and flags sections where you rush or drag.', color: '#06b6d4' },
  { icon: PauseCircle,   label: 'Pause quality',        desc: 'Differentiates strategic pauses from nervous gaps and silent fillers.',    color: '#8b5cf6' },
  { icon: MessageSquare, label: 'Filler detection',     desc: 'Every "um", "uh", "like", and "you know" is caught and counted.',         color: '#f97316' },
  { icon: ShieldCheck,   label: 'Confidence language',  desc: 'Spots hedging phrases like "I think maybe" vs assertive language.',       color: '#10b981' },
  { icon: BookOpen,      label: 'Vocabulary richness',  desc: 'Measures word variety and flags repetitive phrasing.',                    color: '#f59e0b' },
  { icon: Zap,           label: 'Clarity score',        desc: 'Overall readability and sentence structure of what you said.',            color: '#635bff' },
  { icon: BarChart2,     label: 'Pitch variation',      desc: 'Detects monotone delivery and energy dips across your recording.',        color: '#ec4899' },
  { icon: TrendingUp,    label: 'Overall score',        desc: 'A single 0–100 score with a grade and personalised coaching tips.',       color: '#a855f7' },
]

const REVIEWS = [
  { name: 'Riya Menon',  role: 'CS undergrad • Interview prep',      avatar: 'RM', text: "I had a Google interview in two weeks and my filler count was insane. After three sessions with VocalIQ I dropped from 40+ fillers to under 8. Got the offer." },
  { name: 'James O.',    role: 'Product Manager • Presentations',     avatar: 'JO', text: "My team kept saying I sound uncertain in standups. VocalIQ flagged my hedging language immediately. The confidence score made it real. Total game changer." },
  { name: 'Priya Nair',  role: 'PhD student • Research talks',        avatar: 'PN', text: "I recorded a practice run of my thesis defence and got a full breakdown in seconds. The pace analysis alone saved me — I was speaking 40 WPM too fast." },
  { name: 'Arjun S.',    role: 'Sales executive • Pitching',          avatar: 'AS', text: "I pitch investors weekly. VocalIQ helped me realise I pause too long after key points. Fixed it in a week. My close rate went up. I'm not even joking." },
  { name: 'Meera K.',    role: 'MBA student • Case interviews',       avatar: 'MK', text: "The vocabulary richness score opened my eyes. I was repeating the same 20 words. VocalIQ literally changed how I structure my answers." },
  { name: 'Daniel T.',   role: 'Tech lead • Team meetings',           avatar: 'DT', text: "I never realized how monotone I sounded until VocalIQ showed me my pitch variation was 42. Three weeks later it's 78. My team actually pays attention now." },
]

const PREVIEW_BARS = [
  { label: 'Pace', score: 72 }, { label: 'Pauses', score: 65 }, { label: 'Fillers', score: 84 },
  { label: 'Confidence', score: 58 }, { label: 'Clarity', score: 91 }, { label: 'Vocabulary', score: 76 },
]

// ─── Page ─────────────────────────────────────────────────
export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-white flex flex-col relative overflow-x-hidden" style={{ cursor: 'none' }}>
      <LiquidCursor />
      <MouseGlow />

      {/* ── Nav ── */}
      <nav className="sticky top-0 z-40 flex items-center justify-between px-6 md:px-10 py-4 border-b border-[#e6ebf1] bg-white/85 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Logo size={40} />
          <span className="text-sm font-semibold text-[#0a2540]">VocalIQ</span>
        </div>
        <div className="flex items-center gap-5">
          <span className="text-sm text-[#425466] hidden md:block hover:text-[#0a2540] transition-colors" style={{ cursor: 'none' }}
            onClick={() => document.getElementById('how').scrollIntoView({ behavior: 'smooth' })}>How it works</span>
          <span className="text-sm text-[#425466] hidden md:block hover:text-[#0a2540] transition-colors" style={{ cursor: 'none' }}
            onClick={() => document.getElementById('reviews').scrollIntoView({ behavior: 'smooth' })}>Reviews</span>
          <MagneticButton onClick={() => navigate('/prepare')} className="btn-primary text-xs py-2 px-4">Get started</MagneticButton>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 text-center pt-20 pb-28 relative min-h-[90vh]">
        <div className="absolute inset-0 pointer-events-none overflow-hidden"><HyperspaceCanvas /><ColorBlobs /></div>

        <motion.div className="relative z-10 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#f0efff] text-[#635bff] text-xs font-semibold mb-7 border border-[#e0defb]"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: EASE }}>
          <Zap size={11} /> AI-powered speech analysis
        </motion.div>

        <h1 className="relative z-10 text-5xl md:text-7xl font-bold text-[#0a2540] leading-[1.08] max-w-3xl mb-6 tracking-tight">
          <WordReveal text="Speak with" baseDelay={0.2} />
          <br />
          <WordReveal text="confidence." baseDelay={0.45} className="text-[#635bff]" />
        </h1>

        <motion.p className="relative z-10 text-xl text-[#425466] max-w-lg mb-10 leading-relaxed"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.62, ease: EASE }}>
          Record yourself. Get instant AI feedback on pace, fillers, confidence, and clarity — with a full coaching report in under 5 seconds.
        </motion.p>

        <motion.div className="relative z-10 flex flex-col sm:flex-row items-center gap-4"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.75, ease: EASE }}>
          <MagneticButton withBurst onClick={() => setTimeout(() => navigate('/prepare'), 390)}
            className="btn-primary text-base py-3.5 px-8 shadow-lg shadow-[#635bff]/25">
            Start practicing free <ArrowRight size={16} />
          </MagneticButton>
          <span className="text-sm text-[#425466]">No account needed · Results in &lt;5s</span>
        </motion.div>

        <div className="relative z-10 flex flex-wrap gap-2 justify-center mt-10">
          {['Filler word detection','Pace analysis','Confidence scoring','PDF reports','Radar chart','Coaching tips'].map((f, i) => (
            <motion.span key={f} className="px-3 py-1.5 rounded-full border border-[#e6ebf1] text-xs text-[#425466] bg-white/70 backdrop-blur-sm"
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.9 + i * 0.06, ease: EASE }}>
              {f}
            </motion.span>
          ))}
        </div>

        {/* ── Dark glassmorphism score card ── */}
        <motion.div className="relative z-10 mt-16 w-full max-w-sm rounded-2xl p-[1px]"
          style={{ background: 'linear-gradient(135deg,#635bff,#a855f7,#06b6d4)' }}
          initial={{ opacity: 0, y: 48 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 1.1, ease: EASE }}>
          <div className="rounded-2xl p-6" style={{ background: 'rgba(10,8,30,0.95)', backdropFilter: 'blur(20px)' }}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="text-xs font-semibold text-white/40 mb-0.5">Sample analysis</div>
                <div className="text-xs text-white/25">3.2s · Whisper + Llama</div>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-bold text-white">78</span>
                <span className="text-sm text-white/30">/ 100</span>
                <span className="ml-1 text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: 'rgba(99,91,255,0.25)', color: '#a78bfa' }}>B+</span>
              </div>
            </div>

            {PREVIEW_BARS.map((m, i) => {
              const barColor = m.score >= 75 ? 'linear-gradient(90deg,#10b981,#34d399)' : m.score >= 50 ? 'linear-gradient(90deg,#f59e0b,#fbbf24)' : 'linear-gradient(90deg,#ef4444,#f87171)'
              return (
                <div key={m.label} className="flex items-center gap-3 mb-3">
                  <span className="text-xs text-white/35 w-20 flex-shrink-0 text-left">{m.label}</span>
                  <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <motion.div className="h-full rounded-full" style={{ background: barColor }}
                      initial={{ width: 0 }} animate={{ width: `${m.score}%` }}
                      transition={{ duration: 1.1, delay: 1.3 + i * 0.1, ease: EASE }} />
                  </div>
                  <span className="text-xs font-mono font-bold w-6 text-right" style={{ color: m.score>=75?'#34d399':m.score>=50?'#fbbf24':'#f87171' }}>{m.score}</span>
                </div>
              )
            })}

            <div className="mt-4 pt-4 flex items-center gap-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <span className="w-2 h-2 rounded-full bg-[#10b981] inline-block" style={{ boxShadow: '0 0 6px #10b981' }} />
              <span className="text-xs text-white/25">Analysis complete</span>
              <span className="ml-auto text-xs text-white/15">· 6 of 8 shown</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── How it works ── */}
      <section id="how" className="border-t border-[#e6ebf1] bg-[#f6f9fc] py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <FlyReveal>
            <div className="text-center mb-16">
              <span className="label block mb-3">How it works</span>
              <h2 className="text-3xl md:text-4xl font-bold text-[#0a2540] tracking-tight">From recording to report<br />in under a minute</h2>
            </div>
          </FlyReveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((s, i) => (
              <FlyReveal key={s.n}>
                <GlowTiltCard>
                  <div className="bg-white rounded-2xl p-7 h-full">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-11 h-11 rounded-xl bg-[#f0efff] flex items-center justify-center">
                        <s.icon size={20} className="text-[#635bff]" />
                      </div>
                      <span className="text-xs font-bold text-[#635bff] tracking-widest">{s.n}</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#0a2540] mb-2">{s.title}</h3>
                    <p className="text-sm text-[#425466] leading-relaxed">{s.desc}</p>
                  </div>
                </GlowTiltCard>
              </FlyReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 8 Metrics ── */}
      <section className="bg-[#07070f] py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <FlyReveal>
            <div className="text-center mb-16">
              <span className="text-xs font-bold tracking-widest uppercase text-[#635bff] block mb-3">What we measure</span>
              <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">8 metrics. One score.<br />Infinite improvement.</h2>
              <p className="text-white/35 mt-4 max-w-sm mx-auto text-sm leading-relaxed">Most people have no idea what makes them sound unconfident. We show you exactly what to fix.</p>
            </div>
          </FlyReveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map((f) => (
              <FlyReveal key={f.label}>
                <MetricCard {...f} />
              </FlyReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Galaxy Stats ── */}
      <section className="relative py-24 px-6 overflow-hidden" style={{ minHeight: 240 }}>
        <GalaxyCanvas />
        <div className="relative z-10 max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10 text-center">
          {[['8','Metrics analyzed'],['<5s','To get results'],['100pt','Scoring scale'],['Free','Always']].map(([val, label]) => (
            <FlyReveal key={label}>
              <div>
                <div className="text-4xl md:text-5xl font-bold text-white mb-2" style={{ textShadow: '0 0 24px rgba(139,92,246,0.9)' }}>{val}</div>
                <div className="text-sm text-white/45">{label}</div>
              </div>
            </FlyReveal>
          ))}
        </div>
      </section>

      {/* ── Testimonials 2×2 tilt grid ── */}
      <section id="reviews" className="bg-[#040410] py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <FlyReveal>
            <div className="text-center mb-14">
              <span className="text-xs font-bold tracking-widest uppercase text-[#635bff] block mb-3">Testimonials</span>
              <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">People who stopped saying "um"</h2>
            </div>
          </FlyReveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {REVIEWS.slice(0, 4).map((r) => (
              <FlyReveal key={r.name}>
                <ReviewCard {...r} />
              </FlyReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Everything Included ── */}
      <section className="border-t border-[#e6ebf1] bg-white py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <FlyReveal>
            <div className="text-center mb-16">
              <span className="label block mb-3">Everything included</span>
              <h2 className="text-3xl md:text-4xl font-bold text-[#0a2540] tracking-tight">Everything you need.<br />Nothing you don't.</h2>
            </div>
          </FlyReveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
            {[
              'Full 8-metric speech breakdown',
              'Radar chart visualisation',
              'Filler word count + examples',
              'Personalised coaching tips per metric',
              'Downloadable PDF report',
              'Transcript with highlighted issues',
              'Calm-down breathing exercise built in',
              '100% free to use',
            ].map((item) => (
              <FlyReveal key={item}>
                <div className="flex items-center gap-3 p-4 rounded-xl border border-[#e6ebf1] bg-[#f6f9fc]/60">
                  <CheckCircle size={15} className="text-[#635bff] flex-shrink-0" />
                  <span className="text-sm text-[#0a2540]">{item}</span>
                </div>
              </FlyReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="relative overflow-hidden py-28 px-6 text-center" style={{ background: 'linear-gradient(135deg,#635bff,#a855f7)' }}>
        <div className="absolute inset-0 opacity-15"
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '48px 48px' }} />
        <FlyReveal>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-5 tracking-tight relative z-10">
            Ready to sound<br />like you mean it?
          </h2>
        </FlyReveal>
        <FlyReveal>
          <p className="text-white/65 text-lg mb-10 relative z-10">No sign-up. No credit card. Just record and go.</p>
        </FlyReveal>
        <FlyReveal>
          <div className="relative z-10 inline-block">
            <MagneticButton withBurst onClick={() => setTimeout(() => navigate('/prepare'), 390)}
              className="bg-white text-[#635bff] font-bold text-base py-4 px-10 rounded-xl shadow-xl inline-flex items-center gap-2">
              Start for free <ChevronRight size={18} />
            </MagneticButton>
          </div>
        </FlyReveal>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-[#e6ebf1] bg-white py-8 px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Logo size={28} />
            <span className="text-sm font-semibold text-[#0a2540]">VocalIQ</span>
          </div>
          <span className="text-xs text-[#425466]">Built with Groq · Whisper · Llama · React · Vite</span>
          <span className="text-xs text-[#425466]">© 2026 VocalIQ</span>
        </div>
      </footer>
    </div>
  )
}
