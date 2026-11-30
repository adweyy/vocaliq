import { useNavigate } from 'react-router-dom'
import { Plus, BarChart2 } from 'lucide-react'
import Logo from '../components/Logo'
import PageBackground from '../components/PageBackground'

export default function Dashboard() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-[#f6f9fc] flex flex-col relative">
      <PageBackground variant="light" />
      <nav className="flex items-center justify-between px-6 md:px-10 py-4 border-b border-[#e6ebf1] bg-white">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <Logo size={40} />
          <span className="text-sm font-semibold text-[#0a2540]">VocalIQ</span>
        </div>
        <button onClick={() => navigate('/prepare')} className="btn-primary text-xs py-2 px-4">
          <Plus size={13} /> New session
        </button>
      </nav>

      <div className="relative z-10 flex-1 flex items-center justify-center px-6 py-12">
        <div className="text-center max-w-sm">
          <div className="w-14 h-14 rounded-2xl bg-[#f0efff] border border-[#e0defb] flex items-center justify-center mx-auto mb-5">
            <BarChart2 size={24} className="text-[#635bff]" />
          </div>
          <h2 className="text-xl font-bold text-[#0a2540] mb-2">No sessions yet</h2>
          <p className="text-sm text-[#425466] mb-6">Complete your first session to see your history and progress here.</p>
          <button onClick={() => navigate('/prepare')} className="btn-primary mx-auto">
            <Plus size={14} /> Start practicing
          </button>
        </div>
      </div>
    </div>
  )
}