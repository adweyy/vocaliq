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

// ─── Full-page fixed hyperspace canvas ───────────────────
// Speed controlled by scroll position: slow at top → blazing warp at bottom
function HyperspaceCanvas() {
  const ref        = useRef(null)
  const speedRef   = useRef(0.15)   // current multiplier
  const targetSpeed= useRef(0.15)

  useEffect(() => {
    const canvas = ref.current
    const ctx    = canvas.getContext('2d')
    let raf

    const resize = () => {
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    // Scroll drives speed
    const onScroll = () => {
      const doc  = document.documentElement
      const prog = doc.scrollTop / (doc.scrollHeight - doc.clientHeight || 1)
      // 0 → 0.15 (barely drifting), 1 → 6 (full hyperspace warp)
      targetSpeed.current = 0.15 + prog * 5.85
    }
    window.addEventListener('scroll', onScroll)

    function mkStar() {
      const angle = Math.random() * Math.PI * 2
      return {
        angle,
        r:     Math.random() * 3 + 0.5,
        speed: 0.6 + Math.random() * 1.8,
        thick: 0.5 + Math.random() * 1.2,
        hue:   220 + Math.random() * 90,
        alpha: 0.4 + Math.random() * 0.5,
      }
    }
    const stars = Array.from({ length: 260 }, mkStar)

    function draw() {
      // Smooth speed lerp
      speedRef.current += (targetSpeed.current - speedRef.current) * 0.04

      const W = canvas.width, H = canvas.height
      const cx = W / 2, cy = H / 2
      const spd = speedRef.current

      // Dark fade trail — lighter trail = more motion blur at high speed
      const trailAlpha = Math.max(0.12, 0.35 - spd * 0.04)
      ctx.fillStyle = `rgba(3,1,10,${trailAlpha})`
      ctx.fillRect(0, 0, W, H)

      stars.forEach(s => {
        const prev = s.r
        s.r += s.speed * spd * (0.5 + s.r * 0.009)

        const x1 = cx + Math.cos(s.angle) * prev
        const y1 = cy + Math.sin(s.angle) * prev
        const x2 = cx + Math.cos(s.angle) * s.r
        const y2 = cy + Math.sin(s.angle) * s.r

        const a = Math.min(s.alpha, s.r / 60)
        // Colour shifts from blue-white at low speed to orange-white at warp
        const hue = s.hue - spd * 15
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.strokeStyle = `hsla(${hue},80%,82%,${a})`
        ctx.lineWidth   = s.thick * (0.3 + s.r / 180) * Math.min(1 + spd * 0.3, 3)
        ctx.stroke()

        const maxR = Math.sqrt(cx * cx + cy * cy) + 60
        if (s.r > maxR) Object.assign(s, mkStar(), { r: 1 })
      })

      raf = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      style={{ position:'fixed', inset:0, width:'100vw', height:'100vh', zIndex:0, pointerEvents:'none' }}
    />
  )
}

// ─── Cursor ───────────────────────────────────────────────
function Cursor() {
  const x    = useMotionValue(-200)
  const y    = useMotionValue(-200)
  const dotX = useSpring(x, { stiffness:700, damping:38 })
  const dotY = useSpring(y, { stiffness:700, damping:38 })
  useEffect(() => {
    const m = e => { x.set(e.clientX); y.set(e.clientY) }
    window.addEventListener('mousemove', m)
    return () => window.removeEventListener('mousemove', m)
  }, [])
  return (
    <motion.div style={{ x:dotX, y:dotY, translateX:'-50%', translateY:'-50%',
      position:'fixed', zIndex:9999, pointerEvents:'none',
      width:12, height:12, borderRadius:'50%',
      background:'#c084fc', boxShadow:'0 0 14px #a855f7, 0 0 30px rgba(168,85,247,0.4)' }} />
  )
}

// ─── 3D Fly-In ───────────────────────────────────────────
function FlyReveal({ children, className = '' }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target:ref, offset:['start end','center 60%'] })
  const opacity = useTransform(scrollYProgress, [0,0.3],  [0, 1])
  const y       = useTransform(scrollYProgress, [0,1],    [100, 0])
  const rotateX = useTransform(scrollYProgress, [0,1],    [44, 0])
  const scale   = useTransform(scrollYProgress, [0,1],    [0.75, 1])
  const rawBlur = useTransform(scrollYProgress, [0,0.4],  [10, 0])
  const filter  = useTransform(rawBlur, v=>`blur(${v}px)`)
  return (
    <div ref={ref} className={className} style={{ perspective:'900px', perspectiveOrigin:'center 70%' }}>
      <motion.div style={{ opacity, y, rotateX, scale, filter, transformOrigin:'center bottom' }}>
        {children}
      </motion.div>
    </div>
  )
}

// ─── Particle Burst ───────────────────────────────────────
function ParticleBurst({ x, y }) {
  const pts = Array.from({length:28}, (_,i) => {
    const a=(i/28)*Math.PI*2, d=55+Math.random()*90
    return {tx:Math.cos(a)*d, ty:Math.sin(a)*d, s:2+Math.random()*4, delay:Math.random()*.08, c:['#c084fc','#7c5cff','#38bdf8'][i%3]}
  })
  return (
    <div style={{ position:'fixed', inset:0, pointerEvents:'none', zIndex:9998 }}>
      <motion.div style={{ position:'absolute', left:x, top:y, width:120, height:120, marginLeft:-60, marginTop:-60,
        borderRadius:'50%', border:'2px solid rgba(192,132,252,0.4)' }}
        initial={{scale:0,opacity:.8}} animate={{scale:1,opacity:0}}
        transition={{duration:.6,ease:'easeOut'}} />
      {pts.map((p,i)=>(
        <motion.div key={i} style={{ position:'absolute', left:x, top:y,
          width:p.s, height:p.s, marginLeft:-p.s/2, marginTop:-p.s/2,
          borderRadius:'50%', background:p.c }}
          initial={{x:0,y:0,scale:1,opacity:1}} animate={{x:p.tx,y:p.ty,scale:0,opacity:0}}
          transition={{duration:.55,ease:'easeOut',delay:p.delay}} />
      ))}
    </div>
  )
}

// ─── Magnetic Button ─────────────────────────────────────
function MagneticButton({ children, onClick, className='', style={}, withBurst=false }) {
  const ref=useRef(null)
  const [pos,setPos]=useState({x:0,y:0})
  const [ripple,setRipple]=useState(null)
  const [burst,setBurst]=useState(null)
  const handleClick=e=>{
    const r=ref.current.getBoundingClientRect()
    setRipple({x:e.clientX-r.left,y:e.clientY-r.top,id:Date.now()})
    if(withBurst){setBurst({x:e.clientX,y:e.clientY,id:Date.now()});setTimeout(()=>setBurst(null),700)}
    onClick?.(e)
  }
  return (
    <>
      <button ref={ref} onClick={handleClick}
        onMouseMove={e=>{const r=ref.current.getBoundingClientRect();setPos({x:(e.clientX-r.left-r.width/2)*.22,y:(e.clientY-r.top-r.height/2)*.22})}}
        onMouseLeave={()=>setPos({x:0,y:0})}
        className={`relative overflow-hidden ${className}`}
        style={{ transform:`translate(${pos.x}px,${pos.y}px)`, transition:'transform .18s ease', cursor:'none', ...style }}>
        {children}
        <AnimatePresence>
          {ripple&&(
            <motion.span key={ripple.id}
              style={{ position:'absolute', left:ripple.x, top:ripple.y, width:10, height:10,
                marginLeft:-5, marginTop:-5, borderRadius:'50%', background:'rgba(255,255,255,0.25)', pointerEvents:'none' }}
              initial={{scale:0,opacity:.5}} animate={{scale:24,opacity:0}}
              transition={{duration:.7,ease:'easeOut'}} onAnimationComplete={()=>setRipple(null)} />
          )}
        </AnimatePresence>
      </button>
      <AnimatePresence>{burst&&<ParticleBurst key={burst.id} x={burst.x} y={burst.y}/>}</AnimatePresence>
    </>
  )
}

// ─── Glow Tilt Card ───────────────────────────────────────
function GlowTiltCard({ children, innerClass='' }) {
  const ref=useRef(null)
  const [t,setT]=useState({rx:0,ry:0})
  const [h,setH]=useState(false)
  return (
    <div ref={ref}
      onMouseMove={e=>{const r=ref.current.getBoundingClientRect();setT({rx:-((e.clientY-r.top)/r.height-.5)*16,ry:((e.clientX-r.left)/r.width-.5)*16})}}
      onMouseEnter={()=>setH(true)} onMouseLeave={()=>{setT({rx:0,ry:0});setH(false)}}
      className="p-[1px] rounded-2xl h-full"
      style={{
        background:h?'linear-gradient(135deg,#7c5cff,#a855f7,#38bdf8)':'linear-gradient(135deg,rgba(255,255,255,0.1),rgba(255,255,255,0.03))',
        boxShadow:h?'0 0 48px rgba(124,92,255,0.4)':'none',
        transform:`perspective(600px) rotateX(${t.rx}deg) rotateY(${t.ry}deg)`,
        transition:'transform .2s ease, box-shadow .3s ease, background .3s ease',
      }}>
      <div className={`rounded-2xl h-full ${innerClass}`}
        style={{ background:'rgba(8,5,20,0.88)', backdropFilter:'blur(12px)' }}>
        {children}
      </div>
    </div>
  )
}

// ─── Metric Card ─────────────────────────────────────────
function MetricCard({ icon:Icon, label, desc, color }) {
  const ref=useRef(null)
  const [t,setT]=useState({rx:0,ry:0})
  const [h,setH]=useState(false)
  return (
    <div ref={ref}
      onMouseMove={e=>{const r=ref.current.getBoundingClientRect();setT({rx:-((e.clientY-r.top)/r.height-.5)*12,ry:((e.clientX-r.left)/r.width-.5)*12})}}
      onMouseEnter={()=>setH(true)} onMouseLeave={()=>{setT({rx:0,ry:0});setH(false)}}
      className="p-[1px] rounded-xl h-full"
      style={{
        background:h?`linear-gradient(135deg,${color},#7c5cff)`:'linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))',
        boxShadow:h?`0 0 32px ${color}66`:'none',
        transform:`perspective(500px) rotateX(${t.rx}deg) rotateY(${t.ry}deg)`,
        transition:'transform .2s ease, box-shadow .3s ease, background .3s ease',
      }}>
      <div className="rounded-xl p-5 h-full flex flex-col gap-3"
        style={{ background:'rgba(8,5,20,0.9)', backdropFilter:'blur(8px)' }}>
        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background:`${color}20` }}>
          <Icon size={18} style={{ color }} />
        </div>
        <div className="text-sm font-semibold text-white">{label}</div>
        <div className="text-xs leading-relaxed" style={{ color:'rgba(180,160,220,0.7)' }}>{desc}</div>
      </div>
    </div>
  )
}

// ─── Review Card ─────────────────────────────────────────
function ReviewCard({ name, role, avatar, text }) {
  const ref=useRef(null)
  const [t,setT]=useState({rx:0,ry:0})
  const [h,setH]=useState(false)
  return (
    <div ref={ref}
      onMouseMove={e=>{const r=ref.current.getBoundingClientRect();setT({rx:-((e.clientY-r.top)/r.height-.5)*14,ry:((e.clientX-r.left)/r.width-.5)*14})}}
      onMouseEnter={()=>setH(true)} onMouseLeave={()=>{setT({rx:0,ry:0});setH(false)}}
      className="p-[1px] rounded-2xl h-full"
      style={{
        background:h?'linear-gradient(135deg,#7c5cff,#a855f7)':'linear-gradient(135deg,rgba(255,255,255,0.09),rgba(255,255,255,0.02))',
        boxShadow:h?'0 0 40px rgba(124,92,255,0.4)':'none',
        transform:`perspective(600px) rotateX(${t.rx}deg) rotateY(${t.ry}deg)`,
        transition:'transform .2s ease, box-shadow .3s ease, background .3s ease',
      }}>
      <div className="rounded-2xl p-6 h-full flex flex-col"
        style={{ background:'rgba(8,5,20,0.88)', backdropFilter:'blur(12px)' }}>
        <div className="flex gap-0.5 mb-4">
          {Array(5).fill(0).map((_,j)=><Star key={j} size={13} style={{ color:'#f59e0b', fill:'#f59e0b' }} />)}
        </div>
        <p className="text-sm leading-relaxed flex-1 mb-5" style={{ color:'rgba(180,160,220,0.75)' }}>"{text}"</p>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold"
            style={{ border:'1px solid rgba(124,92,255,0.4)', background:'rgba(124,92,255,0.15)', color:'#c4b5fd' }}>{avatar}</div>
          <div>
            <div className="text-sm font-semibold text-white">{name}</div>
            <div className="text-xs" style={{ color:'rgba(120,100,160,0.8)' }}>{role}</div>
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
  { name:'Riya Menon', role:'CS undergrad • Interview prep',   avatar:'RM', text:"I had a Google interview in two weeks and my filler count was insane. After three sessions with VocalIQ I dropped from 40+ fillers to under 8. Got the offer." },
  { name:'James O.',   role:'Product Manager • Presentations', avatar:'JO', text:"My team kept saying I sound uncertain in standups. VocalIQ flagged my hedging language immediately. The confidence score made it real. Total game changer." },
  { name:'Priya Nair', role:'PhD student • Research talks',    avatar:'PN', text:"I recorded a practice run of my thesis defence and got a full breakdown in seconds. The pace analysis alone saved me — I was speaking 40 WPM too fast." },
  { name:'Arjun S.',   role:'Sales executive • Pitching',      avatar:'AS', text:"I pitch investors weekly. VocalIQ helped me realise I pause too long after key points. Fixed it in a week. My close rate went up. I'm not even joking." },
]
const BARS = [
  { label:'Pace', score:72 }, { label:'Pauses', score:65 }, { label:'Fillers', score:84 },
  { label:'Confidence', score:58 }, { label:'Clarity', score:91 }, { label:'Vocabulary', score:76 },
]

// ─── Shared section wrapper ───────────────────────────────
const Section = ({ children, style={}, className='' }) => (
  <section className={`relative z-10 py-24 px-6 ${className}`}
    style={{ borderTop:'1px solid rgba(255,255,255,0.06)', ...style }}>
    {children}
  </section>
)

// ─── Page ─────────────────────────────────────────────────
export default function Landing() {
  const navigate = useNavigate()

  return (
    <div style={{ background:'#03010a', cursor:'none' }}>
      {/* Fixed hyperspace background — always visible through page */}
      <HyperspaceCanvas />
      <Cursor />

      {/* ── Nav ── */}
      <nav style={{ position:'sticky', top:0, zIndex:50,
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'16px 40px', backdropFilter:'blur(20px)',
        background:'rgba(3,1,10,0.80)', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <Logo size={40} />
          <span style={{ fontSize:14, fontWeight:600, color:'#ede8ff' }}>VocalIQ</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:24 }}>
          <span style={{ fontSize:14, color:'rgba(180,160,220,0.7)', cursor:'none' }}
            onClick={()=>document.getElementById('how').scrollIntoView({behavior:'smooth'})}>How it works</span>
          <span style={{ fontSize:14, color:'rgba(180,160,220,0.7)', cursor:'none' }}
            onClick={()=>document.getElementById('reviews').scrollIntoView({behavior:'smooth'})}>Reviews</span>
          <MagneticButton onClick={()=>navigate('/prepare')}
            style={{ background:'linear-gradient(135deg,#7c5cff,#a855f7)', color:'#fff',
              fontWeight:600, fontSize:13, padding:'8px 18px', borderRadius:8,
              boxShadow:'0 0 20px rgba(124,92,255,0.4)', border:'none' }}>
            Get started
          </MagneticButton>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section style={{ position:'relative', zIndex:10, minHeight:'100vh',
        display:'flex', flexDirection:'column', alignItems:'center',
        justifyContent:'center', textAlign:'center', padding:'80px 24px 100px' }}>

        {/* Centre vignette for readability */}
        <div style={{ position:'absolute', inset:0, pointerEvents:'none',
          background:'radial-gradient(ellipse 70% 65% at 50% 50%, rgba(3,1,10,0.55) 20%, rgba(3,1,10,0.0) 100%)' }} />

        <motion.div style={{ position:'relative', zIndex:2,
          display:'inline-flex', alignItems:'center', gap:8,
          padding:'6px 14px', borderRadius:999, marginBottom:28,
          background:'rgba(124,92,255,0.15)', border:'1px solid rgba(124,92,255,0.3)',
          fontSize:12, fontWeight:600, color:'#c4b5fd' }}
          initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}
          transition={{duration:.6,delay:.1,ease:EASE}}>
          <Zap size={11} /> AI-powered speech analysis
        </motion.div>

        <h1 style={{ position:'relative', zIndex:2, fontSize:'clamp(48px,8vw,88px)',
          fontWeight:800, lineHeight:1.08, letterSpacing:'-0.02em',
          color:'#ede8ff', maxWidth:720, marginBottom:24 }}>
          {/* Line 1 */}
          <span style={{ display:'block' }}>
            {'Speak with'.split(' ').map((w,i)=>(
              <motion.span key={i} style={{ display:'inline-block' }}
                initial={{opacity:0,y:28}} animate={{opacity:1,y:0}}
                transition={{duration:.6,delay:.2+i*.09,ease:EASE}}>
                {w}&nbsp;
              </motion.span>
            ))}
          </span>
          {/* Line 2 — gradient */}
          <motion.span style={{ display:'block',
            background:'linear-gradient(135deg,#a78bfa,#f0abfc)',
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
            backgroundClip:'text' }}
            initial={{opacity:0,y:28}} animate={{opacity:1,y:0}}
            transition={{duration:.7,delay:.5,ease:EASE}}>
            confidence.
          </motion.span>
        </h1>

        <motion.p style={{ position:'relative', zIndex:2, fontSize:19,
          color:'rgba(180,155,220,0.8)', maxWidth:480, lineHeight:1.65, marginBottom:40 }}
          initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}
          transition={{duration:.6,delay:.65,ease:EASE}}>
          Record yourself. Get instant AI feedback on pace, fillers, confidence, and clarity — with a full coaching report in under 5 seconds.
        </motion.p>

        <motion.div style={{ position:'relative', zIndex:2, display:'flex', alignItems:'center', gap:16, flexWrap:'wrap', justifyContent:'center' }}
          initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}
          transition={{duration:.6,delay:.78,ease:EASE}}>
          <MagneticButton withBurst onClick={()=>setTimeout(()=>navigate('/prepare'),390)}
            style={{ background:'linear-gradient(135deg,#7c5cff,#a855f7)', color:'#fff',
              fontWeight:700, fontSize:16, padding:'14px 36px', borderRadius:12, border:'none',
              boxShadow:'0 0 40px rgba(124,92,255,0.5), 0 8px 32px rgba(0,0,0,0.4)',
              display:'inline-flex', alignItems:'center', gap:8 }}>
            Start practicing free <ArrowRight size={17} />
          </MagneticButton>
          <span style={{ fontSize:14, color:'rgba(140,120,180,0.7)' }}>No account needed · Results in &lt;5s</span>
        </motion.div>

        {/* Pills */}
        <div style={{ position:'relative', zIndex:2, display:'flex', flexWrap:'wrap', gap:8, justifyContent:'center', marginTop:40 }}>
          {['Filler word detection','Pace analysis','Confidence scoring','PDF reports','Radar chart','Coaching tips'].map((f,i)=>(
            <motion.span key={f} style={{ padding:'6px 14px', borderRadius:999,
              border:'1px solid rgba(255,255,255,0.08)', fontSize:12,
              background:'rgba(255,255,255,0.03)', color:'rgba(180,155,220,0.65)' }}
              initial={{opacity:0,y:16}} animate={{opacity:1,y:0}}
              transition={{duration:.5,delay:.92+i*.06,ease:EASE}}>
              {f}
            </motion.span>
          ))}
        </div>

        {/* Score card */}
        <motion.div style={{ position:'relative', zIndex:2, marginTop:60, width:'100%', maxWidth:360,
          borderRadius:20, padding:1,
          background:'linear-gradient(135deg,#7c5cff,#a855f7,#38bdf8)' }}
          initial={{opacity:0,y:52}} animate={{opacity:1,y:0}}
          transition={{duration:.9,delay:1.1,ease:EASE}}>
          <div style={{ borderRadius:19, padding:24, background:'rgba(5,3,15,0.97)', backdropFilter:'blur(20px)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:20 }}>
              <div>
                <div style={{ fontSize:12, fontWeight:600, color:'rgba(255,255,255,0.3)', marginBottom:2 }}>Sample analysis</div>
                <div style={{ fontSize:11, color:'rgba(255,255,255,0.15)' }}>3.2s · Whisper + Llama</div>
              </div>
              <div style={{ display:'flex', alignItems:'baseline', gap:6 }}>
                <span style={{ fontSize:34, fontWeight:800, color:'#ede8ff' }}>78</span>
                <span style={{ fontSize:14, color:'rgba(255,255,255,0.3)' }}>/ 100</span>
                <span style={{ marginLeft:4, fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:999,
                  background:'rgba(124,92,255,0.25)', color:'#c4b5fd' }}>B+</span>
              </div>
            </div>
            {BARS.map((m,i)=>{
              const bar=m.score>=75?'linear-gradient(90deg,#10b981,#34d399)':m.score>=50?'linear-gradient(90deg,#f59e0b,#fbbf24)':'linear-gradient(90deg,#ef4444,#f87171)'
              return (
                <div key={m.label} style={{ display:'flex', alignItems:'center', gap:12, marginBottom:12 }}>
                  <span style={{ fontSize:11, color:'rgba(255,255,255,0.3)', width:72, flexShrink:0 }}>{m.label}</span>
                  <div style={{ flex:1, height:5, borderRadius:999, background:'rgba(255,255,255,0.05)', overflow:'hidden' }}>
                    <motion.div style={{ height:'100%', borderRadius:999, background:bar }}
                      initial={{width:0}} animate={{width:`${m.score}%`}}
                      transition={{duration:1.1,delay:1.3+i*.1,ease:EASE}} />
                  </div>
                  <span style={{ fontSize:11, fontFamily:'monospace', fontWeight:700, width:22, textAlign:'right',
                    color:m.score>=75?'#34d399':m.score>=50?'#fbbf24':'#f87171' }}>{m.score}</span>
                </div>
              )
            })}
            <div style={{ marginTop:16, paddingTop:16, borderTop:'1px solid rgba(255,255,255,0.05)',
              display:'flex', alignItems:'center', gap:8 }}>
              <span style={{ width:7, height:7, borderRadius:'50%', background:'#10b981', display:'inline-block',
                boxShadow:'0 0 7px #10b981' }} />
              <span style={{ fontSize:11, color:'rgba(255,255,255,0.18)' }}>Analysis complete · 6 of 8 shown</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── How it works ── */}
      <Section id="how">
        <div style={{ background:'rgba(3,1,10,0.75)', backdropFilter:'blur(2px)', borderRadius:24, padding:'48px 32px', maxWidth:900, margin:'0 auto' }}>
          <FlyReveal>
            <div style={{ textAlign:'center', marginBottom:52 }}>
              <span style={{ fontSize:11, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'#7c5cff', display:'block', marginBottom:12 }}>How it works</span>
              <h2 style={{ fontSize:'clamp(28px,4vw,40px)', fontWeight:800, color:'#ede8ff', letterSpacing:'-0.02em' }}>From recording to report<br />in under a minute</h2>
            </div>
          </FlyReveal>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:20 }}>
            {STEPS.map(s=>(
              <FlyReveal key={s.n}>
                <GlowTiltCard innerClass="p-7">
                  <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
                    <div style={{ width:44, height:44, borderRadius:12, background:'rgba(124,92,255,0.15)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                      <s.icon size={20} style={{ color:'#a78bfa' }} />
                    </div>
                    <span style={{ fontSize:11, fontWeight:700, letterSpacing:'0.1em', color:'#7c5cff' }}>{s.n}</span>
                  </div>
                  <h3 style={{ fontSize:17, fontWeight:700, color:'#ede8ff', marginBottom:8 }}>{s.title}</h3>
                  <p style={{ fontSize:13, color:'rgba(180,155,220,0.7)', lineHeight:1.65 }}>{s.desc}</p>
                </GlowTiltCard>
              </FlyReveal>
            ))}
          </div>
        </div>
      </Section>

      {/* ── 8 Metrics ── */}
      <Section>
        <div style={{ background:'rgba(3,1,10,0.78)', backdropFilter:'blur(2px)', borderRadius:24, padding:'48px 32px', maxWidth:1100, margin:'0 auto' }}>
          <FlyReveal>
            <div style={{ textAlign:'center', marginBottom:52 }}>
              <span style={{ fontSize:11, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'#7c5cff', display:'block', marginBottom:12 }}>What we measure</span>
              <h2 style={{ fontSize:'clamp(28px,4vw,40px)', fontWeight:800, color:'#ede8ff', letterSpacing:'-0.02em' }}>8 metrics. One score.<br />Infinite improvement.</h2>
              <p style={{ marginTop:14, fontSize:14, color:'rgba(180,155,220,0.65)', maxWidth:360, margin:'14px auto 0' }}>Most people have no idea what makes them sound unconfident.</p>
            </div>
          </FlyReveal>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:14 }}>
            {FEATURES.map(f=>(
              <FlyReveal key={f.label}>
                <MetricCard {...f} />
              </FlyReveal>
            ))}
          </div>
        </div>
      </Section>

      {/* ── Stats ── */}
      <Section>
        <div style={{ background:'rgba(10,5,30,0.82)', backdropFilter:'blur(2px)', borderRadius:24, padding:'52px 32px', maxWidth:900, margin:'0 auto',
          border:'1px solid rgba(124,92,255,0.15)' }}>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))', gap:40, textAlign:'center' }}>
            {[['8','Metrics analyzed'],['<5s','To get results'],['100pt','Scoring scale'],['Free','Always']].map(([v,l])=>(
              <FlyReveal key={l}>
                <div>
                  <div style={{ fontSize:'clamp(36px,5vw,56px)', fontWeight:800, color:'#fff', marginBottom:8,
                    textShadow:'0 0 30px rgba(167,139,250,0.9)' }}>{v}</div>
                  <div style={{ fontSize:13, color:'rgba(180,155,220,0.55)' }}>{l}</div>
                </div>
              </FlyReveal>
            ))}
          </div>
        </div>
      </Section>

      {/* ── Reviews ── */}
      <Section id="reviews">
        <div style={{ background:'rgba(3,1,10,0.75)', backdropFilter:'blur(2px)', borderRadius:24, padding:'48px 32px', maxWidth:1000, margin:'0 auto' }}>
          <FlyReveal>
            <div style={{ textAlign:'center', marginBottom:52 }}>
              <span style={{ fontSize:11, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'#7c5cff', display:'block', marginBottom:12 }}>Testimonials</span>
              <h2 style={{ fontSize:'clamp(28px,4vw,40px)', fontWeight:800, color:'#ede8ff', letterSpacing:'-0.02em' }}>People who stopped saying "um"</h2>
            </div>
          </FlyReveal>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))', gap:18 }}>
            {REVIEWS.map(r=>(
              <FlyReveal key={r.name}>
                <ReviewCard {...r} />
              </FlyReveal>
            ))}
          </div>
        </div>
      </Section>

      {/* ── Everything Included ── */}
      <Section>
        <div style={{ background:'rgba(3,1,10,0.78)', backdropFilter:'blur(2px)', borderRadius:24, padding:'48px 32px', maxWidth:800, margin:'0 auto' }}>
          <FlyReveal>
            <div style={{ textAlign:'center', marginBottom:48 }}>
              <span style={{ fontSize:11, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'#7c5cff', display:'block', marginBottom:12 }}>Everything included</span>
              <h2 style={{ fontSize:'clamp(28px,4vw,40px)', fontWeight:800, color:'#ede8ff', letterSpacing:'-0.02em' }}>Everything you need.<br />Nothing you don't.</h2>
            </div>
          </FlyReveal>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))', gap:12 }}>
            {['Full 8-metric speech breakdown','Radar chart visualisation','Filler word count + examples','Personalised coaching tips per metric',
              'Downloadable PDF report','Transcript with highlighted issues','Calm-down breathing exercise built in','100% free to use'].map(item=>(
              <FlyReveal key={item}>
                <div style={{ display:'flex', alignItems:'center', gap:12, padding:'14px 16px', borderRadius:12,
                  border:'1px solid rgba(255,255,255,0.06)', background:'rgba(255,255,255,0.02)' }}>
                  <CheckCircle size={15} style={{ color:'#7c5cff', flexShrink:0 }} />
                  <span style={{ fontSize:14, color:'rgba(180,155,220,0.75)' }}>{item}</span>
                </div>
              </FlyReveal>
            ))}
          </div>
        </div>
      </Section>

      {/* ── Final CTA ── */}
      <Section style={{ textAlign:'center' }}>
        <div style={{ position:'relative', background:'rgba(20,8,60,0.85)', backdropFilter:'blur(2px)', borderRadius:24,
          padding:'72px 32px', maxWidth:700, margin:'0 auto',
          border:'1px solid rgba(124,92,255,0.25)',
          boxShadow:'0 0 80px rgba(124,92,255,0.15)' }}>
          <div style={{ position:'absolute', inset:0, borderRadius:24, pointerEvents:'none',
            background:'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(124,92,255,0.2) 0%, transparent 70%)' }} />
          <FlyReveal>
            <h2 style={{ fontSize:'clamp(32px,5vw,52px)', fontWeight:800, color:'#ede8ff', letterSpacing:'-0.02em', marginBottom:16, position:'relative' }}>
              Ready to sound<br />like you mean it?
            </h2>
          </FlyReveal>
          <FlyReveal>
            <p style={{ fontSize:18, color:'rgba(180,155,220,0.65)', marginBottom:36, position:'relative' }}>
              No sign-up. No credit card. Just record and go.
            </p>
          </FlyReveal>
          <FlyReveal>
            <div style={{ position:'relative', display:'inline-block' }}>
              <MagneticButton withBurst onClick={()=>setTimeout(()=>navigate('/prepare'),390)}
                style={{ background:'linear-gradient(135deg,#7c5cff,#a855f7)', color:'#fff',
                  fontWeight:700, fontSize:16, padding:'16px 42px', borderRadius:12, border:'none',
                  boxShadow:'0 0 50px rgba(124,92,255,0.6)', display:'inline-flex', alignItems:'center', gap:8 }}>
                Start for free <ChevronRight size={18} />
              </MagneticButton>
            </div>
          </FlyReveal>
        </div>
      </Section>

      {/* ── Footer ── */}
      <footer style={{ position:'relative', zIndex:10, padding:'28px 40px',
        borderTop:'1px solid rgba(255,255,255,0.05)', background:'rgba(3,1,10,0.9)' }}>
        <div style={{ maxWidth:1100, margin:'0 auto', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <Logo size={28} />
            <span style={{ fontSize:14, fontWeight:600, color:'#ede8ff' }}>VocalIQ</span>
          </div>
          <span style={{ fontSize:12, color:'rgba(140,120,180,0.5)' }}>Built with Groq · Whisper · Llama · React · Vite</span>
          <span style={{ fontSize:12, color:'rgba(140,120,180,0.5)' }}>© 2026 VocalIQ</span>
        </div>
      </footer>
    </div>
  )
}
