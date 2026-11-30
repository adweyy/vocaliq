import { useSession } from '../context/SessionContext'
import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { Download, RotateCcw, LayoutDashboard } from 'lucide-react'
import Logo from '../components/Logo'
import PageBackground from '../components/PageBackground'
import TranscriptWalkthrough from '../components/TranscriptWalkthrough'

const SCORE_LABELS = {
  pace: 'Pace', pause_quality: 'Pauses', volume_consistency: 'Volume',
  pitch_variation: 'Pitch', filler_control: 'Fillers', confidence_language: 'Confidence',
  clarity: 'Clarity', vocabulary: 'Vocabulary',
}

function scoreColor(s) {
  if (s >= 75) return '#10b981'
  if (s >= 50) return '#f59e0b'
  return '#ef4444'
}

function ScoreRow({ label, value }) {
  const color = scoreColor(value)
  return (
    <div className="flex items-center gap-4 py-3 border-b border-[#f0f4f8] last:border-0">
      <span className="text-xs text-[#425466] w-28 flex-shrink-0 font-medium">{label}</span>
      <div className="flex-1 h-2 bg-[#f6f9fc] rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="text-xs font-mono font-bold w-10 text-right" style={{ color }}>{value}</span>
    </div>
  )
}

function OverallRing({ score }) {
  const color = scoreColor(score)
  const r = 52, circ = 2 * Math.PI * r
  return (
    <div className="relative w-32 h-32 flex-shrink-0">
      <svg className="-rotate-90 w-full h-full" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#f0f4f8" strokeWidth="8" />
        <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="8"
          strokeDasharray={`${circ * score / 100} ${circ}`} strokeLinecap="round" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono font-bold text-3xl text-[#0a2540]">{score}</span>
        <span className="text-xs text-[#425466]">/100</span>
      </div>
    </div>
  )
}

export default function Results() {
  const navigate = useNavigate()
  const { analysisResult, sessionConfig } = useSession()

  useEffect(() => { if (!analysisResult) navigate('/') }, [analysisResult, navigate])
  if (!analysisResult) return null

  const { scores, transcript, duration, word_count, text_metrics } = analysisResult
  const overall = scores?.overall ?? 0
  const sub_scores = scores?.sub_scores ?? {}
  const wpm = scores?.wpm ?? 0
  const tips = scores?.tips ?? []

  const radarData = Object.entries(sub_scores).map(([key, val]) => ({
    subject: SCORE_LABELS[key] || key, score: val,
  }))

  const fillerSet = new Set((text_metrics?.fillers?.top_fillers || []).map(f => f.word.toLowerCase()))
  const mins = Math.floor(duration / 60)
  const secs = Math.round(duration % 60)

  function downloadPDF() {
    const { jsPDF } = window.jspdf || {}
    import('jspdf').then(({ jsPDF }) => {
      const doc = new jsPDF({ unit: 'mm', format: 'a4' })
      const W = 210, margin = 18, lineH = 7

      // Header
      doc.setFillColor(99, 91, 255)
      doc.rect(0, 0, W, 22, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(14); doc.setFont('helvetica', 'bold')
      doc.text('VocalIQ — Speech Analysis Report', margin, 14)

      let y = 34
      const context = sessionConfig?.context?.replace('_', ' ') || 'general'
      doc.setFontSize(9); doc.setFont('helvetica', 'normal'); doc.setTextColor(66, 84, 102)
      doc.text(`Context: ${context}  |  Duration: ${mins > 0 ? `${mins}m ` : ''}${secs}s  |  Words: ${word_count}  |  WPM: ${wpm}`, margin, y)
      y += 10

      // Overall score
      doc.setFontSize(11); doc.setFont('helvetica', 'bold'); doc.setTextColor(10, 37, 64)
      doc.text(`Overall Score: ${overall}/100  (${verdict})`, margin, y)
      y += 10

      // Sub scores
      doc.setFontSize(10); doc.setFont('helvetica', 'bold'); doc.setTextColor(10, 37, 64)
      doc.text('Detailed Scores', margin, y); y += 6
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(66, 84, 102)
      Object.entries(sub_scores).forEach(([key, val]) => {
        doc.text(`${SCORE_LABELS[key] || key}: ${val}/100`, margin + 4, y); y += lineH
        if (y > 270) { doc.addPage(); y = 20 }
      })
      y += 4

      // Tips
      if (tips.length > 0) {
        doc.setFontSize(10); doc.setFont('helvetica', 'bold'); doc.setTextColor(10, 37, 64)
        doc.text('Coaching Tips', margin, y); y += 6
        doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(66, 84, 102)
        tips.forEach(tip => {
          const lines = doc.splitTextToSize(`[${tip.category}] ${tip.message}`, W - margin * 2 - 4)
          lines.forEach(line => {
            doc.text(line, margin + 4, y); y += lineH
            if (y > 270) { doc.addPage(); y = 20 }
          })
          y += 2
        })
        y += 4
      }

      // Transcript
      if (transcript) {
        doc.setFontSize(10); doc.setFont('helvetica', 'bold'); doc.setTextColor(10, 37, 64)
        doc.text('Transcript', margin, y); y += 6
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(66, 84, 102)
        const lines = doc.splitTextToSize(transcript, W - margin * 2 - 4)
        lines.forEach(line => {
          doc.text(line, margin + 4, y); y += 5.5
          if (y > 275) { doc.addPage(); y = 20 }
        })
      }

      doc.save('vocaliq_report.pdf')
    })
  }

  const verdict = overall >= 80 ? 'Excellent' : overall >= 65 ? 'Good' : overall >= 50 ? 'Developing' : 'Needs work'
  const verdictColor = overall >= 80 ? '#10b981' : overall >= 65 ? '#f59e0b' : overall >= 50 ? '#f59e0b' : '#ef4444'

  return (
    <div className="min-h-screen pb-20 bg-[#f6f9fc] relative">
      <PageBackground variant="light" />
      <nav className="flex items-center justify-between px-6 md:px-10 py-4 border-b border-[#e6ebf1] sticky top-0 bg-white/95 backdrop-blur z-10">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <Logo size={40} />
          <span className="text-sm font-semibold text-[#0a2540]">VocalIQ</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/dashboard')} className="btn-ghost text-xs py-2 px-3">
            <LayoutDashboard size={13} /> Dashboard
          </button>
          <button onClick={() => navigate('/prepare')} className="btn-ghost text-xs py-2 px-3">
            <RotateCcw size={13} /> New session
          </button>
          <button onClick={downloadPDF} className="btn-primary text-xs py-2 px-4">
            <Download size={13} /> PDF report
          </button>
        </div>
      </nav>

      <div className="relative z-10 max-w-4xl mx-auto px-6 md:px-10 pt-10">
        <div className="mb-8">
          <p className="label mb-2">
            {sessionConfig?.context?.replace('_', ' ')} · {mins > 0 ? `${mins}m ` : ''}{secs}s · {word_count} words · {wpm} WPM
          </p>
          <h1 className="text-4xl font-bold text-[#0a2540]">Your results</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="bg-white rounded-xl border border-[#e6ebf1] p-6 flex items-center gap-6 shadow-sm">
            <OverallRing score={overall} />
            <div>
              <p className="label mb-2">Overall score</p>
              <div className="text-xl font-bold mb-1" style={{ color: verdictColor }}>{verdict}</div>
              <div className="text-xs text-[#425466] leading-relaxed">
                {overall >= 80 ? 'Strong across all dimensions.'
                  : overall >= 65 ? 'Solid foundation with clear areas to improve.'
                  : overall >= 50 ? 'Keep practicing — the gap is closable.'
                  : 'Focus on the coaching tips below.'}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#e6ebf1] p-6 shadow-sm">
            <p className="label mb-4">Skills radar</p>
            <ResponsiveContainer width="100%" height={180}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e6ebf1" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#425466', fontSize: 9, fontFamily: 'Inter' }} />
                <Radar dataKey="score" stroke="#635bff" fill="#635bff" fillOpacity={0.12} strokeWidth={1.5} />
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e6ebf1', borderRadius: 8, fontSize: 11 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#e6ebf1] p-6 mb-4 shadow-sm">
          <p className="label mb-4">Detailed scores</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10">
            {Object.entries(sub_scores).map(([key, val]) => (
              <ScoreRow key={key} label={SCORE_LABELS[key] || key} value={val} />
            ))}
          </div>
        </div>

        {tips.length > 0 && (
          <div className="bg-white rounded-xl border border-[#e6ebf1] p-6 mb-4 shadow-sm">
            <p className="label mb-4">Coaching</p>
            <div className="space-y-2">
              {tips.map((tip, i) => (
                <div key={i} className="flex gap-4 p-4 bg-[#f6f9fc] rounded-lg border border-[#e6ebf1]">
                  <div className="text-xs font-semibold text-[#635bff] w-24 flex-shrink-0 pt-0.5">{tip.category}</div>
                  <div className="text-xs text-[#425466] leading-relaxed">{tip.message}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {transcript && (
          <TranscriptWalkthrough transcript={transcript} context={sessionConfig?.context || 'general'} />
        )}

        <div className="bg-white rounded-xl border border-[#e6ebf1] p-6 mb-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <p className="label">Transcript</p>
            <span className="flex items-center gap-1.5 text-xs text-[#425466]">
              <span className="w-2.5 h-2.5 rounded-sm bg-red-100 border border-red-200 inline-block" />
              Filler word
            </span>
          </div>
          <div className="text-sm leading-7 text-[#425466] font-mono bg-[#f6f9fc] rounded-lg p-4 border border-[#e6ebf1] break-words">
            {fillerSet.size > 0
              ? transcript.split(/(\s+)/).map((word, i) => {
                  const clean = word.replace(/[^a-zA-Z']/g, '').toLowerCase()
                  return fillerSet.has(clean)
                    ? <mark key={i} className="bg-red-50 text-red-500 rounded px-0.5 border border-red-100">{word}</mark>
                    : <span key={i}>{word}</span>
                })
              : transcript}
          </div>
          {text_metrics?.fillers?.top_fillers?.length > 0 && (
            <div className="mt-5 pt-5 border-t border-[#e6ebf1]">
              <p className="text-xs text-[#425466] mb-3 font-medium">Most used fillers</p>
              <div className="flex flex-wrap gap-2">
                {text_metrics.fillers.top_fillers.map(f => (
                  <span key={f.word} className="px-3 py-1.5 rounded-lg border border-red-100 bg-red-50 text-red-500 text-xs font-mono font-medium">
                    "{f.word}" ×{f.count}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3 flex-wrap pb-4">
          <button onClick={downloadPDF} className="flex-1 btn-primary justify-center py-3">
            <Download size={15} /> Download PDF
          </button>
          <button onClick={() => navigate('/prepare')} className="flex-1 btn-ghost justify-center py-3">
            <RotateCcw size={15} /> Practice again
          </button>
        </div>
      </div>
    </div>
  )
}