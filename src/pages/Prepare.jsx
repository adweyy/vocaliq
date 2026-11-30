import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '../context/SessionContext'
import { ArrowRight, ArrowLeft } from 'lucide-react'
import Logo from '../components/Logo'
import PageBackground from '../components/PageBackground'
import MicTest from '../components/MicTest'

const CONTEXTS = [
  { id: 'job_interview', label: 'Job Interview', desc: 'Practice interview answers with confidence' },
  { id: 'presentation', label: 'Presentation', desc: 'Deliver slides or reports clearly' },
  { id: 'sales_pitch', label: 'Sales Pitch', desc: 'Persuasive, energetic delivery' },
  { id: 'general', label: 'General Speaking', desc: 'Everyday communication practice' },
]

export default function Prepare() {
  const navigate = useNavigate()
  const { setSessionConfig } = useSession()
  const [step, setStep] = useState('mic') // 'mic' | 'setup'
  const [context, setContext] = useState('general')
  const [topic, setTopic] = useState('')

  function handleStart() {
    setSessionConfig({ context, topic })
    navigate('/nervous')
  }

  return (
    <div className="min-h-screen bg-[#f6f9fc] flex flex-col relative">
      <PageBackground variant="light" />
      <nav className="flex items-center justify-between px-6 md:px-10 py-4 border-b border-[#e6ebf1] bg-white">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <Logo size={40} />
          <span className="text-sm font-semibold text-[#0a2540]">VocalIQ</span>
        </div>
        <button
          onClick={() => step === 'setup' ? setStep('mic') : navigate('/')}
          className="btn-ghost text-xs py-2 px-3"
        >
          <ArrowLeft size={13} /> Back
        </button>
      </nav>

      <div className="relative z-10 flex-1 flex items-center justify-center px-6 py-12">
        {step === 'mic' ? (
          <MicTest onPass={() => setStep('setup')} />
        ) : (
          <div className="w-full max-w-lg">
            <p className="label mb-2">Step 2 of 3</p>
            <h1 className="text-3xl font-bold text-[#0a2540] mb-2">Set up your session</h1>
            <p className="text-sm text-[#425466] mb-8">Choose a context so feedback is tailored to your goal.</p>

            <div className="grid grid-cols-1 gap-3 mb-6">
              {CONTEXTS.map(c => (
                <button
                  key={c.id}
                  onClick={() => setContext(c.id)}
                  className={`text-left p-4 rounded-xl border transition-all ${context === c.id ? 'border-[#635bff] bg-[#f0efff]' : 'border-[#e6ebf1] bg-white hover:border-[#635bff]/40'}`}
                >
                  <div className="text-sm font-semibold text-[#0a2540]">{c.label}</div>
                  <div className="text-xs text-[#425466] mt-0.5">{c.desc}</div>
                </button>
              ))}
            </div>

            <div className="mb-8">
              <label className="text-xs font-medium text-[#425466] block mb-2">Topic / prompt (optional)</label>
              <input
                value={topic}
                onChange={e => setTopic(e.target.value)}
                placeholder="e.g. Tell me about yourself"
                className="w-full border border-[#e6ebf1] rounded-lg px-4 py-2.5 text-sm text-[#0a2540] outline-none focus:border-[#635bff] bg-white"
              />
            </div>

            <button onClick={handleStart} className="btn-primary w-full justify-center py-3">
              Continue to recording <ArrowRight size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}