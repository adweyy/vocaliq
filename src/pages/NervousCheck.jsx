import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import Logo from '../components/Logo'
import PageBackground from '../components/PageBackground'

const OPTIONS = [
  { id: 'yes',   label: 'Yes 😬',   desc: 'I feel quite anxious right now',    calm: true  },
  { id: 'kinda', label: 'Kinda 😅', desc: 'A little on edge, but manageable',  calm: true  },
  { id: 'no',    label: 'No 😎',   desc: 'I\'m feeling ready and confident',   calm: false },
]

export default function NervousCheck() {
  const navigate = useNavigate()
  const [fading, setFading] = useState(false)

  function handleChoice(calm) {
    if (calm) {
      setFading(true)
      setTimeout(() => navigate('/calm-down'), 700)
    } else {
      navigate('/record')
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f9fc] flex flex-col relative" style={{ transition: 'none' }}>
      {/* Dark fade overlay */}
      <div
        className="fixed inset-0 bg-[#0a0a14] pointer-events-none z-50"
        style={{ opacity: fading ? 1 : 0, transition: 'opacity 0.7s ease' }}
      />
      <PageBackground variant="light" />

      <nav className="flex items-center px-6 md:px-10 py-4 border-b border-[#e6ebf1] bg-white">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <Logo size={40} />
          <span className="text-sm font-semibold text-[#0a2540]">VocalIQ</span>
        </div>
      </nav>

      <div className="relative z-10 flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md text-center">
          <div className="text-5xl mb-6">🫀</div>
          <p className="label mb-3">Before you record</p>
          <h1 className="text-3xl font-bold text-[#0a2540] mb-3 leading-tight">
            Are you feeling nervous?
          </h1>
          <p className="text-sm text-[#425466] mb-10">
            It's completely normal. Let us know and we'll help you settle in.
          </p>

          <div className="flex flex-col gap-3">
            {OPTIONS.map(opt => (
              <button
                key={opt.id}
                onClick={() => handleChoice(opt.calm)}
                className="w-full text-left p-5 rounded-2xl border border-[#e6ebf1] bg-white hover:border-[#635bff] hover:bg-[#f0efff] transition-all group shadow-sm"
              >
                <div className="text-xl font-bold text-[#0a2540] group-hover:text-[#635bff] transition-colors">
                  {opt.label}
                </div>
                <div className="text-xs text-[#425466] mt-1">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}