import { useNavigate } from 'react-router-dom'
import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Zap, ArrowRight, Mic, BarChart2, MessageSquare,
  Star, CheckCircle, TrendingUp, Volume2, PauseCircle,
  BookOpen, ShieldCheck, ChevronRight
} from 'lucide-react'
import Logo from '../components/Logo'
import MouseGlow from '../components/MouseGlow'
import ColorBlobs from '../components/ColorBlobs'
import ScrollReveal from '../components/ScrollReveal'

const SPRING = [0.16, 1, 0.3, 1]

// ── Helpers ──────────────────────────────────────────────

function WordReveal({ text, className, baseDelay = 0 }) {
  const words = text.split(' ')
  return (
    <span className={className}>
      {words.map((word, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: baseDelay + i * 0.09, ease: SPRING }}
        >
          {word}{i < words.length - 1 ? ' ' : ''}
        </motion.span>
      ))}
    </span>
  )
}

function ParticleBurst({ x, y }) {
  const particles = Array.from({ length: 24 }, (_, i) => {
    const angle = (i / 24) * Math.PI * 2
    const dist  = 60 + Math.random() * 80
    const size  = Math.random() * 5 + 2
    return { tx: Math.cos(angle)*dist, ty: Math.sin(angle)*dist, size, delay: Math.random()*0.08, color: ['#a855f7','#635bff','#f97316'][i%3] }
  })
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      <motion.div className="absolute rounded-full border-2 border-[#635bff]/50"
        style={{ left:x, top:y, width:112, height:112, marginLeft:-56, marginTop:-56 }}
        initial={{ scale:0, opacity:0.7 }} animate={{ scale:1, opacity:0 }}
        transition={{ duration:0.55, ease:'easeOut' }} />
      <motion.div className="absolute rounded-full border border-[#635bff]/25"
        style={{ left:x, top:y, width:112, height:112, marginLeft:-56, marginTop:-56 }}
        initial={{ scale:0, opacity:0.4 }} animate={{ scale:1.5, opacity:0 }}
        transition={{ duration:0.6, ease:'easeOut', delay:0.08 }} />
      {particles.map((p,i) => (
        <motion.div key={i} className="absolute rounded-full"
          style={{ left:x, top:y, width:p.size, height:p.size, marginLeft:-p.size/2, marginTop:-p.size/2, background:p.color }}
          initial={{ x:0, y:0, scale:1, opacity:1 }}
          animate={{ x:p.tx, y:p.ty, scale:0, opacity:0 }}
          transition={{ duration:0.5, ease:'easeOut', delay:p.delay }} />
      ))}
    </div>
  )
}

function MagneticButton({ children, onClick, className, withBurst=false }) {
  const ref = useRef(null)
  const [pos, setPos]       = useState({ x:0, y:0 })
  const [ripple, setRipple] = useState(null)
  const [burst, setBurst]   = useState(null)

  function handleClick(e) {
    const r = ref.current.getBoundingClientRect()
    setRipple({ x: e.clientX-r.left, y: e.clientY-r.top, id: Date.now() })
    if (withBurst) { setBurst({ x:e.clientX, y:e.clientY, id:Date.now() }); setTimeout(()=>setBurst(null),650) }
    onClick?.(e)
  }

  return (
    <>
      <button ref={ref} onClick={handleClick}
        onMouseMove={e=>{ const r=ref.current.getBoundingClientRect(); setPos({ x:(e.clientX-r.left-r.width/2)*0.22, y:(e.clientY-r.top-r.height/2)*0.22 }) }}
        onMouseLeave={()=>setPos({x:0,y:0})}
        className={`${className} relative overflow-hidden`}
        style={{ transform:`translate(${pos.x}px,${pos.y}px)`, transition:'transform 0.18s ease' }}>
        {children}
        <AnimatePresence>
          {ripple && (
            <motion.span key={ripple.id} className="absolute rounded-full bg-white/25 pointer-events-none"
              style={{ left:ripple.x, top:ripple.y, width:10, height:10, marginLeft:-5, marginTop:-5 }}
              initial={{ scale:0, opacity:0.5 }} animate={{ scale:22, opacity:0 }}
              transition={{ duration:0.65, ease:'easeOut' }}
              onAnimationComplete={()=>setRipple(null)} />
          )}
        </AnimatePresence>
      </button>
      <AnimatePresence>{burst && <ParticleBurst key={burst.id} x={burst.x} y={burst.y} />}</AnimatePresence>
    </>
  )
}

function TiltCard({ children, className }) {
  const ref = useRef(null)
  const [t, setT] = useState({rx:0,ry:0})
  return (
    <div ref={ref}
      onMouseMove={e=>{ const r=ref.current.getBoundingClientRect(); setT({ rx:-((e.clientY-r.top)/r.height-0.5)*10, ry:((e.clientX-r.left)/r.width-0.5)*10 }) }}
      onMouseLeave={()=>setT({rx:0,ry:0})}
      className={className}
      style={{ transform:`perspective(600px) rotateX(${t.rx}deg) rotateY(${t.ry}deg)`, transition:'transform 0.25s ease' }}>
      {children}
    </div>
  )
}

// ── Data ─────────────────────────────────────────────────

const STEPS = [
  { n:'01', icon: Mic,       title:'Record yourself',    desc:'Hit record and speak naturally — a job interview answer, a presentation, a speech. No scripts required.' },
  { n:'02', icon: BarChart2, title:'Get your analysis',  desc:'In under 5 seconds, our AI breaks down your speech across 8 metrics using Whisper + Llama.' },
  { n:'03', icon: TrendingUp,title:'Improve faster',     desc:'Actionable tips per metric, a radar chart of your performance, and a downloadable PDF report.' },
]

const FEATURES = [
  { icon: Volume2,      label:'Pace & rhythm',        desc:'Tracks your words per minute and flags sections where you rush or drag.' },
  { icon: PauseCircle,  label:'Pause quality',         desc:'Differentiates strategic pauses from nervous gaps and silent fillers.' },
  { icon: MessageSquare,label:'Filler word detection', desc:'Every "um", "uh", "like", and "you know" is caught and counted.' },
  { icon: ShieldCheck,  label:'Confidence language',   desc:'Spots hedging phrases like "I think maybe" vs assertive language.' },
  { icon: BookOpen,     label:'Vocabulary richness',   desc:'Measures word variety and flags repetitive phrasing.' },
  { icon: Zap,          label:'Clarity score',         desc:'Overall readability and sentence structure of what you said.' },
  { icon: BarChart2,    label:'Pitch variation',       desc:'Detects monotone delivery and energy dips across your recording.' },
  { icon: TrendingUp,   label:'Overall score',         desc:'A single 0-100 score with a grade and personalised coaching tips.' },
]

const REVIEWS = [
  {
    name: 'Riya Menon',
    role: 'CS undergrad • Interview prep',
    avatar: 'RM',
    stars: 5,
    text: "I had a Google interview in two weeks and my filler count was insane. After three sessions with VocalIQ I dropped from 40+ fillers to under 8. Got the offer.",
  },
  {
    name: 'James O.',
    role: 'Product Manager • Presentations',
    avatar: 'JO',
    stars: 5,
    text: "My team kept saying I sound uncertain in standups. VocalIQ flagged my hedging language immediately. The confidence score made it real. Total game changer.",
  },
  {
    name: 'Priya Nair',
    role: 'PhD student • Research talks',
    avatar: 'PN',
    stars: 5,
    text: "I recorded a practice run of my thesis defence and got a full breakdown in seconds. The pace analysis alone saved me — I was speaking 40 WPM too fast.",
  },
  {
    name: 'Arjun S.',
    role: 'Sales executive • Pitching',
    avatar: 'AS',
    stars: 5,
    text: "I pitch investors weekly. VocalIQ helped me realise I pause too long after key points. Fixed it in a week. My close rate went up. I'm not even joking.",
  },
]

const METRICS_PREVIEW = [
  { label:'Pace', score:72 }, { label:'Pauses', score:65 }, { label:'Fillers', score:84 },
  { label:'Confidence', score:58 }, { label:'Clarity', score:91 }, { label:'Vocabulary', score:76 },
]

// ── Page ─────────────────────────────────────────────────

export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-white flex flex-col relative overflow-hidden">
      <MouseGlow />

      {/* ── Nav ── */}
      <nav className="flex items-center justify-between px-6 md:px-10 py-4 border-b border-[#e6ebf1] relative z-10 bg-white/80 backdrop-blur-sm sticky top-0">
        <div className="flex items-center gap-2">
          <Logo size={40} />
          <span className="text-sm font-semibold text-[#0a2540]">VocalIQ</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-[#425466] hidden md:block cursor-pointer hover:text-[#0a2540] transition-colors" onClick={()=>document.getElementById('how').scrollIntoView({behavior:'smooth'})}>How it works</span>
          <span className="text-sm text-[#425466] hidden md:block cursor-pointer hover:text-[#0a2540] transition-colors" onClick={()=>document.getElementById('reviews').scrollIntoView({behavior:'smooth'})}>Reviews</span>
          <MagneticButton onClick={()=>navigate('/prepare')} className="btn-primary text-xs py-2 px-4">Get started</MagneticButton>
        </div>
      </nav>

      {/* ── Hero ── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center pt-20 pb-28 relative min-h-[90vh]">
        <div className="absolute inset-0 pointer-events-none"><ColorBlobs /></div>

        <motion.div className="relative z-10 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#f0efff] text-[#635bff] text-xs font-semibold mb-7 border border-[#e0defb]"
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
          transition={{ duration:0.6, delay:0.1, ease:SPRING }}>
          <Zap size={11} /> AI-powered speech analysis
        </motion.div>

        <h1 className="relative z-10 text-5xl md:text-7xl font-bold text-[#0a2540] leading-[1.08] max-w-3xl mb-6 tracking-tight">
          <WordReveal text="Speak with" baseDelay={0.2} />
          <br />
          <WordReveal text="confidence." baseDelay={0.45} className="text-[#635bff]" />
        </h1>

        <motion.p className="relative z-10 text-xl text-[#425466] max-w-lg mb-10 leading-relaxed"
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
          transition={{ duration:0.6, delay:0.62, ease:SPRING }}>
          Record yourself. Get instant AI feedback on pace, fillers, confidence, and clarity — with a full coaching report in under 5 seconds.
        </motion.p>

        <motion.div className="relative z-10 flex flex-col sm:flex-row items-center gap-4"
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
          transition={{ duration:0.6, delay:0.75, ease:SPRING }}>
          <MagneticButton withBurst onClick={()=>setTimeout(()=>navigate('/prepare'),390)}
            className="btn-primary text-base py-3.5 px-8 shadow-lg shadow-[#635bff]/25">
            Start practicing free <ArrowRight size={16} />
          </MagneticButton>
          <span className="text-sm text-[#425466]">No account needed · Results in &lt;5s</span>
        </motion.div>

        {/* Pills */}
        <div className="relative z-10 flex flex-wrap gap-2 justify-center mt-10">
          {['Filler word detection','Pace analysis','Confidence scoring','PDF reports','Radar chart','Coaching tips'].map((f,i)=>(
            <motion.span key={f} className="px-3 py-1.5 rounded-full border border-[#e6ebf1] text-xs text-[#425466] bg-white/70 backdrop-blur-sm"
              initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}
              transition={{ duration:0.5, delay:0.88+i*0.06, ease:SPRING }}>
              {f}
            </motion.span>
          ))}
        </div>

        {/* Score preview mockup */}
        <motion.div className="relative z-10 mt-16 w-full max-w-sm bg-white rounded-2xl border border-[#e6ebf1] shadow-xl shadow-[#635bff]/8 p-6"
          initial={{ opacity:0, y:40 }} animate={{ opacity:1, y:0 }}
          transition={{ duration:0.8, delay:1.1, ease:SPRING }}>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-[#0a2540]">Sample analysis</span>
            <span className="text-xs text-[#635bff] font-bold">78 / 100</span>
          </div>
          {METRICS_PREVIEW.map((m,i)=>(
            <div key={m.label} className="flex items-center gap-3 mb-2">
              <span className="text-xs text-[#425466] w-20 flex-shrink-0">{m.label}</span>
              <div className="flex-1 h-1.5 bg-[#f6f9fc] rounded-full overflow-hidden">
                <motion.div className="h-full rounded-full"
                  style={{ background: m.score>=75?'#10b981':m.score>=50?'#f59e0b':'#ef4444' }}
                  initial={{ width:0 }} animate={{ width:`${m.score}%` }}
                  transition={{ duration:0.9, delay:1.3+i*0.08, ease:SPRING }} />
              </div>
              <span className="text-xs font-mono font-bold w-6 text-right"
                style={{ color: m.score>=75?'#10b981':m.score>=50?'#f59e0b':'#ef4444' }}>{m.score}</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* ── How it works ── */}
      <div id="how" className="border-t border-[#e6ebf1] bg-[#f6f9fc] py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <ScrollReveal>
            <div className="text-center mb-16">
              <span className="label block mb-3">How it works</span>
              <h2 className="text-3xl md:text-4xl font-bold text-[#0a2540] tracking-tight">From recording to report<br/>in under a minute</h2>
            </div>
          </ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map((s,i)=>(
              <ScrollReveal key={s.n} delay={i*0.12}>
                <div className="relative">
                  {i<2 && <div className="hidden md:block absolute top-8 left-full w-full h-px bg-gradient-to-r from-[#e6ebf1] to-transparent z-0" />}
                  <div className="relative z-10 flex flex-col gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#f0efff] flex items-center justify-center">
                        <s.icon size={18} className="text-[#635bff]" />
                      </div>
                      <span className="text-xs font-bold text-[#635bff] tracking-widest">{s.n}</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#0a2540]">{s.title}</h3>
                    <p className="text-sm text-[#425466] leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>

      {/* ── 8 Metrics ── */}
      <div className="border-t border-[#e6ebf1] bg-white py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <ScrollReveal>
            <div className="text-center mb-16">
              <span className="label block mb-3">What we measure</span>
              <h2 className="text-3xl md:text-4xl font-bold text-[#0a2540] tracking-tight">8 metrics. One score.<br/>Infinite improvement.</h2>
              <p className="text-[#425466] mt-4 max-w-md mx-auto text-sm leading-relaxed">Most people have no idea what makes them sound unconfident. We show you exactly what to fix.</p>
            </div>
          </ScrollReveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map((f,i)=>(
              <ScrollReveal key={f.label} delay={i*0.07}>
                <TiltCard className="bg-white rounded-xl border border-[#e6ebf1] p-5 shadow-sm cursor-default h-full hover:border-[#635bff]/30 hover:shadow-md transition-all duration-200">
                  <div className="w-9 h-9 rounded-lg bg-[#f0efff] flex items-center justify-center mb-4">
                    <f.icon size={16} className="text-[#635bff]" />
                  </div>
                  <div className="text-sm font-semibold text-[#0a2540] mb-1">{f.label}</div>
                  <div className="text-xs text-[#425466] leading-relaxed">{f.desc}</div>
                </TiltCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="border-t border-[#e6ebf1] bg-[#0a2540] py-20 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10 text-center">
          {[['8','Metrics analyzed'],['<5s','To get results'],['100pt','Scoring scale'],['Free','Always']].map(([val,label],i)=>(
            <ScrollReveal key={label} delay={i*0.1}>
              <div>
                <div className="text-4xl font-bold text-white mb-2">{val}</div>
                <div className="text-sm text-white/50">{label}</div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>

      {/* ── Reviews ── */}
      <div id="reviews" className="border-t border-[#e6ebf1] bg-[#f6f9fc] py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <ScrollReveal>
            <div className="text-center mb-16">
              <span className="label block mb-3">Testimonials</span>
              <h2 className="text-3xl md:text-4xl font-bold text-[#0a2540] tracking-tight">People who stopped saying "um"</h2>
            </div>
          </ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {REVIEWS.map((r,i)=>(
              <ScrollReveal key={r.name} delay={i*0.1}>
                <TiltCard className="bg-white rounded-2xl border border-[#e6ebf1] p-7 shadow-sm cursor-default h-full">
                  <div className="flex gap-1 mb-4">
                    {Array(r.stars).fill(0).map((_,j)=><Star key={j} size={13} className="text-[#f59e0b]" fill="#f59e0b" />)}
                  </div>
                  <p className="text-sm text-[#425466] leading-relaxed mb-6">"{r.text}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#f0efff] flex items-center justify-center text-xs font-bold text-[#635bff]">{r.avatar}</div>
                    <div>
                      <div className="text-sm font-semibold text-[#0a2540]">{r.name}</div>
                      <div className="text-xs text-[#425466]">{r.role}</div>
                    </div>
                  </div>
                </TiltCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>

      {/* ── What you get ── */}
      <div className="border-t border-[#e6ebf1] bg-white py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <ScrollReveal>
            <div className="text-center mb-16">
              <span className="label block mb-3">Everything included</span>
              <h2 className="text-3xl md:text-4xl font-bold text-[#0a2540] tracking-tight">Everything you need.<br/>Nothing you don't.</h2>
            </div>
          </ScrollReveal>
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
            ].map((item,i)=>(
              <ScrollReveal key={item} delay={i*0.06} from={i%2===0?'left':'right'}>
                <div className="flex items-center gap-3 p-4 rounded-xl border border-[#e6ebf1] bg-[#f6f9fc]/50">
                  <CheckCircle size={16} className="text-[#635bff] flex-shrink-0" />
                  <span className="text-sm text-[#0a2540]">{item}</span>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>

      {/* ── Final CTA ── */}
      <div className="border-t border-[#e6ebf1] bg-gradient-to-br from-[#635bff] to-[#a855f7] py-28 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage:'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 50%, white 1px, transparent 1px)', backgroundSize:'60px 60px' }} />
        <ScrollReveal>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-5 tracking-tight relative z-10">
            Ready to sound<br />like you mean it?
          </h2>
        </ScrollReveal>
        <ScrollReveal delay={0.1}>
          <p className="text-white/70 text-lg mb-10 relative z-10">No sign-up. No credit card. Just record and go.</p>
        </ScrollReveal>
        <ScrollReveal delay={0.2}>
          <div className="relative z-10 inline-block">
            <MagneticButton withBurst onClick={()=>setTimeout(()=>navigate('/prepare'),390)}
              className="bg-white text-[#635bff] font-bold text-base py-4 px-10 rounded-lg shadow-xl hover:shadow-2xl transition-shadow duration-200 inline-flex items-center gap-2">
              Start for free <ChevronRight size={18} />
            </MagneticButton>
          </div>
        </ScrollReveal>
      </div>

      {/* ── Footer ── */}
      <div className="border-t border-[#e6ebf1] bg-white py-8 px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Logo size={28} />
            <span className="text-sm font-semibold text-[#0a2540]">VocalIQ</span>
          </div>
          <span className="text-xs text-[#425466]">Built with Groq · Whisper · Llama · React · Vite</span>
          <span className="text-xs text-[#425466]">© 2026 VocalIQ</span>
        </div>
      </div>
    </div>
  )
}
