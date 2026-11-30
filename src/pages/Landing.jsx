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

const EASE = [0.16, 1, 0.3, 1]

// Palette
const C = {
  bg0:  '#03010a',   // deepest
  bg1:  '#07040f',   // primary
  bg2:  '#0d0920',   // sections alt
  card: '#110d24',   // card inner
  border: 'rgba(255,255,255,0.07)',
  borderHover: 'rgba(124,92,255,0.5)',
  text:  '#ede8ff',
  sub:   '#8a7faa',
  muted: '#4a4166',
  accent:'#7c5cff',
  accent2:'#a855f7',
}

// ─── Cursor ───────────────────────────────────────────────
function Cursor() {
  const x    = useMotionValue(-200)
  const y    = useMotionValue(-200)
  const dotX = useSpring(x, { stiffness: 700, damping: 38 })
  const dotY = useSpring(y, { stiffness: 700, damping: 38 })
  useEffect(() => {
    const m = (e) => { x.set(e.clientX); y.set(e.clientY) }
    window.addEventListener('mousemove', m)
    return () => window.removeEventListener('mousemove', m)
  }, [])
  return (
    <motion.div className="fixed z-[9999] pointer-events-none w-3 h-3 rounded-full"
      style={{ x: dotX, y: dotY, translateX: '-50%', translateY: '-50%',
        background: C.accent, boxShadow: `0 0 12px ${C.accent}` }} />
  )
}

// ─── Hyperspace Canvas ────────────────────────────────────
function HyperspaceCanvas({ opacity = 0.85 }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx    = canvas.getContext('2d')
    let raf
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight }
    resize()
    window.addEventListener('resize', resize)

    function mkStar() {
      const angle = Math.random() * Math.PI * 2
      return { angle, r: Math.random() * 4 + 1, speed: 0.8 + Math.random() * 2.2,
        size: 0.6 + Math.random() * 1.4, hue: 220 + Math.random() * 90 }
    }
    const stars = Array.from({ length: 220 }, mkStar)

    function draw() {
      const W = canvas.width, H = canvas.height
      ctx.clearRect(0, 0, W, H)
      const cx = W / 2, cy = H / 2
      stars.forEach(s => {
        const prev = s.r
        s.r += s.speed * (0.4 + s.r * 0.011)
        const x1 = cx + Math.cos(s.angle) * prev
        const y1 = cy + Math.sin(s.angle) * prev
        const x2 = cx + Math.cos(s.angle) * s.r
        const y2 = cy + Math.sin(s.angle) * s.r
        const a   = Math.min(0.9, s.r / 80)
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2)
        ctx.strokeStyle = `hsla(${s.hue},75%,80%,${a})`
        ctx.lineWidth   = s.size * (0.4 + s.r / 220)
        ctx.stroke()
        const maxR = Math.sqrt(cx * cx + cy * cy) + 40
        if (s.r > maxR) Object.assign(s, mkStar(), { r: 1 })
      })
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [])
  return <canvas ref={ref} className="absolute inset-0 w-full h-full" style={{ opacity }} />
}

// ─── Galaxy Canvas (stats strip) ─────────────────────────
function GalaxyCanvas() {
  const ref    = useRef(null)
  const mouse  = useRef({ x: 0, y: 0 })
  const target = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext('2d')
    let raf
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight }
    resize(); window.addEventListener('resize', resize)
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      target.current = { x: ((e.clientX-r.left)/r.width-0.5)*2, y: ((e.clientY-r.top)/r.height-0.5)*2 }
    }
    window.addEventListener('mousemove', onMove)
    const stars = [
      ...Array.from({length:90},()=>({x:Math.random(),y:Math.random(),s:0.6+Math.random()*0.9,a:0.3+Math.random()*0.4,p:8, tw:Math.random()*Math.PI*2,ts:0.015+Math.random()*0.02})),
      ...Array.from({length:50},()=>({x:Math.random(),y:Math.random(),s:1+Math.random()*1.5,  a:0.5+Math.random()*0.4,p:22,tw:Math.random()*Math.PI*2,ts:0.02+Math.random()*0.025})),
      ...Array.from({length:25},()=>({x:Math.random(),y:Math.random(),s:2+Math.random()*2,    a:0.7+Math.random()*0.3,p:42,tw:Math.random()*Math.PI*2,ts:0.025+Math.random()*0.03})),
    ]
    const NEB = [{x:.2,y:.3,r:.38,c:'#5b21b6',p:12},{x:.78,y:.6,r:.3,c:'#7c3aed',p:18},{x:.5,y:.85,r:.25,c:'#0891b2',p:10},{x:.88,y:.15,r:.2,c:'#a21caf',p:14}]
    function draw() {
      const W = canvas.width, H = canvas.height
      mouse.current.x += (target.current.x - mouse.current.x) * 0.04
      mouse.current.y += (target.current.y - mouse.current.y) * 0.04
      const bg = ctx.createRadialGradient(W*.5,H*.4,0,W*.5,H*.5,W*.9)
      bg.addColorStop(0,'#14003a'); bg.addColorStop(.5,'#070015'); bg.addColorStop(1,'#010005')
      ctx.fillStyle = bg; ctx.fillRect(0,0,W,H)
      NEB.forEach(n => {
        const nx=n.x*W+mouse.current.x*n.p*2, ny=n.y*H+mouse.current.y*n.p
        const g = ctx.createRadialGradient(nx,ny,0,nx,ny,n.r*Math.min(W,H))
        g.addColorStop(0,n.c+'44'); g.addColorStop(.5,n.c+'18'); g.addColorStop(1,'transparent')
        ctx.fillStyle=g; ctx.fillRect(0,0,W,H)
      })
      stars.forEach(s => {
        s.tw += s.ts
        const a = s.a*(0.65+0.35*Math.sin(s.tw))
        const px=((s.x*W+mouse.current.x*s.p)%W+W)%W
        const py=((s.y*H+mouse.current.y*s.p*.5)%H+H)%H
        ctx.beginPath(); ctx.arc(px,py,s.s,0,Math.PI*2)
        ctx.fillStyle=`rgba(255,255,255,${a})`; ctx.fill()
        if(s.s>2.2){
          const glow=ctx.createRadialGradient(px,py,0,px,py,s.s*5)
          glow.addColorStop(0,`rgba(190,170,255,${a*.5})`); glow.addColorStop(1,'transparent')
          ctx.fillStyle=glow; ctx.beginPath(); ctx.arc(px,py,s.s*5,0,Math.PI*2); ctx.fill()
        }
      })
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize',resize); window.removeEventListener('mousemove',onMove) }
  },[])
  return <canvas ref={ref} className="absolute inset-0 w-full h-full" />
}

// ─── 3D Fly-In (Shopify flythrough) ──────────────────────
function FlyReveal({ children, className = '' }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center 60%'] })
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

// ─── Word Reveal ──────────────────────────────────────────
function WordReveal({ text, className = '', baseDelay = 0 }) {
  return (
    <span className={className}>
      {text.split(' ').map((w, i) => (
        <motion.span key={i} className="inline-block"
          initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: baseDelay + i * 0.09, ease: EASE }}>
          {w}{' '}
        </motion.span>
      ))}
    </span>
  )
}

// ─── Particle Burst ───────────────────────────────────────
function ParticleBurst({ x, y }) {
  const pts = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2, d = 60 + Math.random() * 80
    return { tx: Math.cos(a)*d, ty: Math.sin(a)*d, s: 2+Math.random()*4, delay: Math.random()*.08, c: ['#a855f7','#7c5cff','#f97316'][i%3] }
  })
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      <motion.div className="absolute rounded-full border-2 border-[#7c5cff]/50"
        style={{ left:x, top:y, width:110, height:110, marginLeft:-55, marginTop:-55 }}
        initial={{ scale:0, opacity:.7 }} animate={{ scale:1, opacity:0 }}
        transition={{ duration:.55, ease:'easeOut' }} />
      {pts.map((p,i) => (
        <motion.div key={i} className="absolute rounded-full"
          style={{ left:x, top:y, width:p.s, height:p.s, marginLeft:-p.s/2, marginTop:-p.s/2, background:p.c }}
          initial={{ x:0, y:0, scale:1, opacity:1 }} animate={{ x:p.tx, y:p.ty, scale:0, opacity:0 }}
          transition={{ duration:.5, ease:'easeOut', delay:p.delay }} />
      ))}
    </div>
  )
}

// ─── Magnetic Button ─────────────────────────────────────
function MagneticButton({ children, onClick, className, withBurst = false }) {
  const ref = useRef(null)
  const [pos, setPos]       = useState({ x:0, y:0 })
  const [ripple, setRipple] = useState(null)
  const [burst, setBurst]   = useState(null)
  const handleClick = (e) => {
    const r = ref.current.getBoundingClientRect()
    setRipple({ x: e.clientX-r.left, y: e.clientY-r.top, id: Date.now() })
    if (withBurst) { setBurst({ x:e.clientX, y:e.clientY, id:Date.now() }); setTimeout(()=>setBurst(null),650) }
    onClick?.(e)
  }
  return (
    <>
      <button ref={ref} onClick={handleClick}
        onMouseMove={e=>{ const r=ref.current.getBoundingClientRect(); setPos({ x:(e.clientX-r.left-r.width/2)*.22, y:(e.clientY-r.top-r.height/2)*.22 }) }}
        onMouseLeave={()=>setPos({x:0,y:0})}
        className={`${className} relative overflow-hidden`}
        style={{ transform:`translate(${pos.x}px,${pos.y}px)`, transition:'transform .18s ease', cursor:'none' }}>
        {children}
        <AnimatePresence>
          {ripple && (
            <motion.span key={ripple.id} className="absolute rounded-full bg-white/20 pointer-events-none"
              style={{ left:ripple.x, top:ripple.y, width:10, height:10, marginLeft:-5, marginTop:-5 }}
              initial={{ scale:0, opacity:.5 }} animate={{ scale:22, opacity:0 }}
              transition={{ duration:.65, ease:'easeOut' }} onAnimationComplete={()=>setRipple(null)} />
          )}
        </AnimatePresence>
      </button>
      <AnimatePresence>{burst && <ParticleBurst key={burst.id} x={burst.x} y={burst.y} />}</AnimatePresence>
    </>
  )
}

// ─── Glow Tilt Card ───────────────────────────────────────
function GlowTiltCard({ children, innerClass = '' }) {
  const ref = useRef(null)
  const [t, setT] = useState({ rx:0, ry:0 })
  const [h, setH] = useState(false)
  return (
    <div ref={ref}
      onMouseMove={e=>{ const r=ref.current.getBoundingClientRect(); setT({ rx:-((e.clientY-r.top)/r.height-.5)*16, ry:((e.clientX-r.left)/r.width-.5)*16 }) }}
      onMouseEnter={()=>setH(true)} onMouseLeave={()=>{ setT({rx:0,ry:0}); setH(false) }}
      className="p-[1px] rounded-2xl h-full"
      style={{
        background: h ? 'linear-gradient(135deg,#7c5cff,#a855f7,#06b6d4)' : `linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))`,
        boxShadow: h ? '0 0 48px rgba(124,92,255,0.35)' : 'none',
        transform: `perspective(600px) rotateX(${t.rx}deg) rotateY(${t.ry}deg)`,
        transition: 'transform .2s ease, box-shadow .3s ease, background .3s ease',
      }}>
      <div className={`rounded-2xl h-full ${innerClass}`} style={{ background: C.card }}>
        {children}
      </div>
    </div>
  )
}

// ─── Metric Card ─────────────────────────────────────────
function MetricCard({ icon: Icon, label, desc, color }) {
  const ref = useRef(null)
  const [t, setT] = useState({ rx:0, ry:0 })
  const [h, setH] = useState(false)
  return (
    <div ref={ref}
      onMouseMove={e=>{ const r=ref.current.getBoundingClientRect(); setT({ rx:-((e.clientY-r.top)/r.height-.5)*12, ry:((e.clientX-r.left)/r.width-.5)*12 }) }}
      onMouseEnter={()=>setH(true)} onMouseLeave={()=>{ setT({rx:0,ry:0}); setH(false) }}
      className="p-[1px] rounded-xl h-full"
      style={{
        background: h ? `linear-gradient(135deg,${color},#7c5cff)` : 'linear-gradient(135deg,rgba(255,255,255,0.07),rgba(255,255,255,0.02))',
        boxShadow: h ? `0 0 32px ${color}55` : 'none',
        transform: `perspective(500px) rotateX(${t.rx}deg) rotateY(${t.ry}deg)`,
        transition: 'transform .2s ease, box-shadow .3s ease, background .3s ease',
      }}>
      <div className="rounded-xl p-5 h-full flex flex-col gap-3" style={{ background: C.card }}>
        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background:`${color}20` }}>
          <Icon size={18} style={{ color }} />
        </div>
        <div className="text-sm font-semibold" style={{ color: C.text }}>{label}</div>
        <div className="text-xs leading-relaxed" style={{ color: C.sub }}>{desc}</div>
      </div>
    </div>
  )
}

// ─── Review Card ─────────────────────────────────────────
function ReviewCard({ name, role, avatar, text }) {
  const ref = useRef(null)
  const [t, setT] = useState({ rx:0, ry:0 })
  const [h, setH] = useState(false)
  return (
    <div ref={ref}
      onMouseMove={e=>{ const r=ref.current.getBoundingClientRect(); setT({ rx:-((e.clientY-r.top)/r.height-.5)*14, ry:((e.clientX-r.left)/r.width-.5)*14 }) }}
      onMouseEnter={()=>setH(true)} onMouseLeave={()=>{ setT({rx:0,ry:0}); setH(false) }}
      className="p-[1px] rounded-2xl h-full"
      style={{
        background: h ? 'linear-gradient(135deg,#7c5cff,#a855f7)' : 'linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))',
        boxShadow: h ? '0 0 40px rgba(124,92,255,0.35)' : 'none',
        transform: `perspective(600px) rotateX(${t.rx}deg) rotateY(${t.ry}deg)`,
        transition: 'transform .2s ease, box-shadow .3s ease, background .3s ease',
      }}>
      <div className="rounded-2xl p-6 h-full flex flex-col" style={{ background: C.card }}>
        <div className="flex gap-0.5 mb-4">
          {Array(5).fill(0).map((_,j) => <Star key={j} size={13} className="text-[#f59e0b]" fill="#f59e0b" />)}
        </div>
        <p className="text-sm leading-relaxed flex-1 mb-5" style={{ color: C.sub }}>"{text}"</p>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full border flex items-center justify-center text-xs font-bold"
            style={{ borderColor:'rgba(124,92,255,0.4)', background:'rgba(124,92,255,0.15)', color:'#c4b5fd' }}>{avatar}</div>
          <div>
            <div className="text-sm font-semibold" style={{ color: C.text }}>{name}</div>
            <div className="text-xs" style={{ color: C.muted }}>{role}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Data ─────────────────────────────────────────────────
const STEPS = [
  { n:'01', icon:Mic,        title:'Record yourself',   desc:'Hit record and speak naturally — a job interview answer, a presentation, a speech. No scripts required.' },
  { n:'02', icon:BarChart2,  title:'Get your analysis', desc:'In under 5 seconds, our AI breaks down your speech across 8 metrics using Whisper + Llama.' },
  { n:'03', icon:TrendingUp, title:'Improve faster',    desc:'Actionable tips per metric, a radar chart of your performance, and a downloadable PDF report.' },
]

const FEATURES = [
  { icon:Volume2,       label:'Pace & rhythm',      desc:'Tracks your words per minute and flags sections where you rush or drag.',  color:'#06b6d4' },
  { icon:PauseCircle,   label:'Pause quality',       desc:'Differentiates strategic pauses from nervous gaps and silent fillers.',    color:'#8b5cf6' },
  { icon:MessageSquare, label:'Filler detection',    desc:'Every "um", "uh", "like", and "you know" is caught and counted.',         color:'#f97316' },
  { icon:ShieldCheck,   label:'Confidence language', desc:'Spots hedging phrases like "I think maybe" vs assertive language.',       color:'#10b981' },
  { icon:BookOpen,      label:'Vocabulary richness', desc:'Measures word variety and flags repetitive phrasing.',                    color:'#f59e0b' },
  { icon:Zap,           label:'Clarity score',       desc:'Overall readability and sentence structure of what you said.',            color:'#7c5cff' },
  { icon:BarChart2,     label:'Pitch variation',     desc:'Detects monotone delivery and energy dips across your recording.',        color:'#ec4899' },
  { icon:TrendingUp,    label:'Overall score',       desc:'A single 0–100 score with a grade and personalised coaching tips.',       color:'#a855f7' },
]

const REVIEWS = [
  { name:'Riya Menon', role:'CS undergrad • Interview prep',     avatar:'RM', text:"I had a Google interview in two weeks and my filler count was insane. After three sessions with VocalIQ I dropped from 40+ fillers to under 8. Got the offer." },
  { name:'James O.',   role:'Product Manager • Presentations',   avatar:'JO', text:"My team kept saying I sound uncertain in standups. VocalIQ flagged my hedging language immediately. The confidence score made it real. Total game changer." },
  { name:'Priya Nair', role:'PhD student • Research talks',      avatar:'PN', text:"I recorded a practice run of my thesis defence and got a full breakdown in seconds. The pace analysis alone saved me — I was speaking 40 WPM too fast." },
  { name:'Arjun S.',   role:'Sales executive • Pitching',        avatar:'AS', text:"I pitch investors weekly. VocalIQ helped me realise I pause too long after key points. Fixed it in a week. My close rate went up. I'm not even joking." },
]

const BARS = [
  { label:'Pace', score:72 }, { label:'Pauses', score:65 }, { label:'Fillers', score:84 },
  { label:'Confidence', score:58 }, { label:'Clarity', score:91 }, { label:'Vocabulary', score:76 },
]

// ─── Page ─────────────────────────────────────────────────
export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden" style={{ background: C.bg0, cursor:'none' }}>
      <Cursor />

      {/* ── Nav ── */}
      <nav className="sticky top-0 z-40 flex items-center justify-between px-6 md:px-10 py-4"
        style={{ background:'rgba(3,1,10,0.85)', backdropFilter:'blur(16px)', borderBottom:`1px solid ${C.border}` }}>
        <div className="flex items-center gap-2">
          <Logo size={40} />
          <span className="text-sm font-semibold" style={{ color: C.text }}>VocalIQ</span>
        </div>
        <div className="flex items-center gap-5">
          <span className="text-sm hidden md:block transition-colors" style={{ color: C.sub, cursor:'none' }}
            onClick={() => document.getElementById('how').scrollIntoView({ behavior:'smooth' })}>How it works</span>
          <span className="text-sm hidden md:block transition-colors" style={{ color: C.sub, cursor:'none' }}
            onClick={() => document.getElementById('reviews').scrollIntoView({ behavior:'smooth' })}>Reviews</span>
          <MagneticButton onClick={() => navigate('/prepare')}
            className="text-xs py-2 px-4 rounded-lg font-semibold text-white"
            style={{ background:'linear-gradient(135deg,#7c5cff,#a855f7)' }}>
            Get started
          </MagneticButton>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 text-center pt-20 pb-28 relative min-h-[90vh]" style={{ background: C.bg0 }}>
        {/* Hyperspace — full brightness on dark bg */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <HyperspaceCanvas opacity={0.9} />
        </div>
        {/* Vignette to keep text readable */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background:'radial-gradient(ellipse 60% 70% at 50% 50%, transparent 30%, rgba(3,1,10,0.75) 100%)' }} />

        <motion.div className="relative z-10 inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-7"
          style={{ background:'rgba(124,92,255,0.15)', color:'#c4b5fd', border:'1px solid rgba(124,92,255,0.3)' }}
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
          transition={{ duration:.6, delay:.1, ease:EASE }}>
          <Zap size={11} /> AI-powered speech analysis
        </motion.div>

        <h1 className="relative z-10 text-5xl md:text-7xl font-bold leading-[1.08] max-w-3xl mb-6 tracking-tight" style={{ color: C.text }}>
          <WordReveal text="Speak with" baseDelay={0.2} />
          <br />
          <WordReveal text="confidence." baseDelay={0.45} className="text-transparent bg-clip-text"
            style={{ backgroundImage:'linear-gradient(135deg,#7c5cff,#c084fc)' }} />
        </h1>

        <motion.p className="relative z-10 text-xl max-w-lg mb-10 leading-relaxed" style={{ color: C.sub }}
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
          transition={{ duration:.6, delay:.62, ease:EASE }}>
          Record yourself. Get instant AI feedback on pace, fillers, confidence, and clarity — with a full coaching report in under 5 seconds.
        </motion.p>

        <motion.div className="relative z-10 flex flex-col sm:flex-row items-center gap-4"
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
          transition={{ duration:.6, delay:.75, ease:EASE }}>
          <MagneticButton withBurst onClick={() => setTimeout(() => navigate('/prepare'), 390)}
            className="text-base py-3.5 px-8 rounded-xl font-semibold text-white shadow-2xl"
            style={{ background:'linear-gradient(135deg,#7c5cff,#a855f7)', boxShadow:'0 0 40px rgba(124,92,255,0.4)' }}>
            Start practicing free <ArrowRight size={16} />
          </MagneticButton>
          <span className="text-sm" style={{ color: C.muted }}>No account needed · Results in &lt;5s</span>
        </motion.div>

        {/* Pills */}
        <div className="relative z-10 flex flex-wrap gap-2 justify-center mt-10">
          {['Filler word detection','Pace analysis','Confidence scoring','PDF reports','Radar chart','Coaching tips'].map((f,i) => (
            <motion.span key={f} className="px-3 py-1.5 rounded-full text-xs"
              style={{ border:`1px solid ${C.border}`, background:'rgba(255,255,255,0.04)', color: C.sub }}
              initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}
              transition={{ duration:.5, delay:.9+i*.06, ease:EASE }}>
              {f}
            </motion.span>
          ))}
        </div>

        {/* Score card */}
        <motion.div className="relative z-10 mt-16 w-full max-w-sm rounded-2xl p-[1px]"
          style={{ background:'linear-gradient(135deg,#7c5cff,#a855f7,#06b6d4)' }}
          initial={{ opacity:0, y:48 }} animate={{ opacity:1, y:0 }}
          transition={{ duration:.85, delay:1.1, ease:EASE }}>
          <div className="rounded-2xl p-6" style={{ background:'rgba(8,5,20,0.97)', backdropFilter:'blur(20px)' }}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="text-xs font-semibold mb-0.5" style={{ color: C.muted }}>Sample analysis</div>
                <div className="text-xs" style={{ color:'rgba(255,255,255,0.15)' }}>3.2s · Whisper + Llama</div>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-bold" style={{ color: C.text }}>78</span>
                <span className="text-sm" style={{ color: C.muted }}>/ 100</span>
                <span className="ml-1 text-xs font-bold px-2 py-0.5 rounded-full" style={{ background:'rgba(124,92,255,0.25)', color:'#c4b5fd' }}>B+</span>
              </div>
            </div>
            {BARS.map((m, i) => {
              const bar = m.score>=75 ? 'linear-gradient(90deg,#10b981,#34d399)' : m.score>=50 ? 'linear-gradient(90deg,#f59e0b,#fbbf24)' : 'linear-gradient(90deg,#ef4444,#f87171)'
              return (
                <div key={m.label} className="flex items-center gap-3 mb-3">
                  <span className="text-xs w-20 flex-shrink-0 text-left" style={{ color: C.muted }}>{m.label}</span>
                  <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background:'rgba(255,255,255,0.05)' }}>
                    <motion.div className="h-full rounded-full" style={{ background: bar }}
                      initial={{ width:0 }} animate={{ width:`${m.score}%` }}
                      transition={{ duration:1.1, delay:1.3+i*.1, ease:EASE }} />
                  </div>
                  <span className="text-xs font-mono font-bold w-6 text-right" style={{ color: m.score>=75?'#34d399':m.score>=50?'#fbbf24':'#f87171' }}>{m.score}</span>
                </div>
              )
            })}
            <div className="mt-4 pt-4 flex items-center gap-2" style={{ borderTop:`1px solid rgba(255,255,255,0.05)` }}>
              <span className="w-2 h-2 rounded-full bg-[#10b981] inline-block" style={{ boxShadow:'0 0 6px #10b981' }} />
              <span className="text-xs" style={{ color:'rgba(255,255,255,0.2)' }}>Analysis complete · 6 of 8 shown</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── How it works ── */}
      <section id="how" className="py-24 px-6" style={{ background: C.bg2, borderTop:`1px solid ${C.border}` }}>
        <div className="max-w-4xl mx-auto">
          <FlyReveal>
            <div className="text-center mb-16">
              <span className="text-xs font-bold tracking-widest uppercase block mb-3" style={{ color: C.accent }}>How it works</span>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight" style={{ color: C.text }}>From recording to report<br />in under a minute</h2>
            </div>
          </FlyReveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map(s => (
              <FlyReveal key={s.n}>
                <GlowTiltCard innerClass="p-7">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background:'rgba(124,92,255,0.15)' }}>
                      <s.icon size={20} style={{ color: C.accent }} />
                    </div>
                    <span className="text-xs font-bold tracking-widest" style={{ color: C.accent }}>{s.n}</span>
                  </div>
                  <h3 className="text-lg font-bold mb-2" style={{ color: C.text }}>{s.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: C.sub }}>{s.desc}</p>
                </GlowTiltCard>
              </FlyReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 8 Metrics ── */}
      <section className="py-24 px-6" style={{ background: C.bg1, borderTop:`1px solid ${C.border}` }}>
        <div className="max-w-5xl mx-auto">
          <FlyReveal>
            <div className="text-center mb-16">
              <span className="text-xs font-bold tracking-widest uppercase block mb-3" style={{ color: C.accent }}>What we measure</span>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight" style={{ color: C.text }}>8 metrics. One score.<br />Infinite improvement.</h2>
              <p className="mt-4 max-w-sm mx-auto text-sm leading-relaxed" style={{ color: C.sub }}>Most people have no idea what makes them sound unconfident. We show you exactly what to fix.</p>
            </div>
          </FlyReveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map(f => (
              <FlyReveal key={f.label}>
                <MetricCard {...f} />
              </FlyReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Galaxy Stats ── */}
      <section className="relative py-24 px-6 overflow-hidden" style={{ minHeight:220, borderTop:`1px solid ${C.border}` }}>
        <GalaxyCanvas />
        <div className="relative z-10 max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10 text-center">
          {[['8','Metrics analyzed'],['<5s','To get results'],['100pt','Scoring scale'],['Free','Always']].map(([v,l]) => (
            <FlyReveal key={l}>
              <div>
                <div className="text-4xl md:text-5xl font-bold text-white mb-2" style={{ textShadow:'0 0 24px rgba(139,92,246,0.9)' }}>{v}</div>
                <div className="text-sm" style={{ color: C.sub }}>{l}</div>
              </div>
            </FlyReveal>
          ))}
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section id="reviews" className="py-24 px-6" style={{ background: C.bg2, borderTop:`1px solid ${C.border}` }}>
        <div className="max-w-4xl mx-auto">
          <FlyReveal>
            <div className="text-center mb-14">
              <span className="text-xs font-bold tracking-widest uppercase block mb-3" style={{ color: C.accent }}>Testimonials</span>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight" style={{ color: C.text }}>People who stopped saying "um"</h2>
            </div>
          </FlyReveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {REVIEWS.map(r => (
              <FlyReveal key={r.name}>
                <ReviewCard {...r} />
              </FlyReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Everything Included ── */}
      <section className="py-24 px-6" style={{ background: C.bg1, borderTop:`1px solid ${C.border}` }}>
        <div className="max-w-4xl mx-auto">
          <FlyReveal>
            <div className="text-center mb-16">
              <span className="text-xs font-bold tracking-widest uppercase block mb-3" style={{ color: C.accent }}>Everything included</span>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight" style={{ color: C.text }}>Everything you need.<br />Nothing you don't.</h2>
            </div>
          </FlyReveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
            {[
              'Full 8-metric speech breakdown','Radar chart visualisation',
              'Filler word count + examples','Personalised coaching tips per metric',
              'Downloadable PDF report','Transcript with highlighted issues',
              'Calm-down breathing exercise built in','100% free to use',
            ].map(item => (
              <FlyReveal key={item}>
                <div className="flex items-center gap-3 p-4 rounded-xl" style={{ border:`1px solid ${C.border}`, background:'rgba(255,255,255,0.03)' }}>
                  <CheckCircle size={15} style={{ color: C.accent, flexShrink:0 }} />
                  <span className="text-sm" style={{ color: C.sub }}>{item}</span>
                </div>
              </FlyReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="relative overflow-hidden py-28 px-6 text-center" style={{ background:'linear-gradient(135deg,#2a1575,#1a0a4a)', borderTop:`1px solid ${C.border}` }}>
        <div className="absolute inset-0" style={{ background:'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(124,92,255,0.25) 0%, transparent 70%)' }} />
        <FlyReveal>
          <h2 className="text-4xl md:text-5xl font-bold mb-5 tracking-tight relative z-10" style={{ color: C.text }}>
            Ready to sound<br />like you mean it?
          </h2>
        </FlyReveal>
        <FlyReveal>
          <p className="text-lg mb-10 relative z-10" style={{ color: C.sub }}>No sign-up. No credit card. Just record and go.</p>
        </FlyReveal>
        <FlyReveal>
          <div className="relative z-10 inline-block">
            <MagneticButton withBurst onClick={() => setTimeout(() => navigate('/prepare'), 390)}
              className="font-bold text-base py-4 px-10 rounded-xl text-white inline-flex items-center gap-2"
              style={{ background:'linear-gradient(135deg,#7c5cff,#a855f7)', boxShadow:'0 0 40px rgba(124,92,255,0.5)' }}>
              Start for free <ChevronRight size={18} />
            </MagneticButton>
          </div>
        </FlyReveal>
      </section>

      {/* ── Footer ── */}
      <footer className="py-8 px-6" style={{ borderTop:`1px solid ${C.border}`, background: C.bg0 }}>
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Logo size={28} />
            <span className="text-sm font-semibold" style={{ color: C.text }}>VocalIQ</span>
          </div>
          <span className="text-xs" style={{ color: C.muted }}>Built with Groq · Whisper · Llama · React · Vite</span>
          <span className="text-xs" style={{ color: C.muted }}>© 2026 VocalIQ</span>
        </div>
      </footer>
    </div>
  )
}
