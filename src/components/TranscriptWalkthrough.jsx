import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { invokeLLM } from '@/api/anthropicClient'

const RATING = {
  strong: { bg: 'bg-green-50', border: 'border-green-200', dot: 'bg-green-400', text: 'text-green-800', label: 'text-green-600' },
  ok:     { bg: 'bg-amber-50',  border: 'border-amber-200',  dot: 'bg-amber-400',  text: 'text-amber-800',  label: 'text-amber-600' },
  weak:   { bg: 'bg-red-50',    border: 'border-red-200',    dot: 'bg-red-400',    text: 'text-red-800',    label: 'text-red-500' },
}

export default function TranscriptWalkthrough({ transcript, context }) {
  const [sentences, setSentences] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function analyze() {
    setLoading(true)
    setError(null)
    try {
      const result = await invokeLLM({
        prompt: `You are a speech coach. Analyze this speech transcript sentence by sentence for a "${context}" context.

For each sentence, rate it as:
- "strong": confident, clear, well-structured, no fillers
- "ok": acceptable but could be improved
- "weak": contains fillers, unclear, rambling, or lacks confidence

Also give a very short coaching reason (max 8 words) for each rating.

Transcript:
"${transcript}"`,
        response_json_schema: {
          type: 'object',
          properties: {
            sentences: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  text:   { type: 'string' },
                  rating: { type: 'string', enum: ['strong', 'ok', 'weak'] },
                  reason: { type: 'string' },
                },
              },
            },
          },
        },
      })
      setSentences(result.sentences || [])
    } catch (err) {
      setError(err?.message || 'Analysis failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const counts = sentences ? {
    strong: sentences.filter(s => s.rating === 'strong').length,
    ok:     sentences.filter(s => s.rating === 'ok').length,
    weak:   sentences.filter(s => s.rating === 'weak').length,
  } : null

  return (
    <div className="bg-white rounded-xl border border-[#e6ebf1] p-6 mb-4 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <p className="label">Transcript walkthrough</p>
        {sentences && (
          <div className="flex items-center gap-3 text-xs text-[#425466]">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-400" />{counts.strong} strong</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" />{counts.ok} ok</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400" />{counts.weak} weak</span>
          </div>
        )}
      </div>

      {!sentences && !loading && (
        <div className="flex flex-col items-center text-center py-8">
          <p className="text-sm text-[#425466] mb-1">
            See every sentence rated — strong, ok, or weak — with a coaching note.
          </p>
          <p className="text-xs text-[#c4cdd6] mb-5">Uses AI · takes a few seconds</p>
          {error && <p className="text-xs text-red-400 mb-3">{error}</p>}
          <button onClick={analyze} className="btn-primary px-6 py-2.5">
            <Sparkles size={14} /> Analyze my transcript
          </button>
        </div>
      )}

      {loading && (
        <div className="flex flex-col items-center py-10">
          <div className="w-5 h-5 border-2 border-[#635bff] border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-xs text-[#425466]">Reading your sentences…</p>
        </div>
      )}

      {sentences && (
        <div className="space-y-2">
          {sentences.map((s, i) => {
            const c = RATING[s.rating] || RATING.ok
            return (
              <div key={i} className={`p-3 rounded-lg border ${c.bg} ${c.border}`}>
                <div className="flex items-start gap-2.5">
                  <span className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${c.dot}`} />
                  <div>
                    <p className={`text-sm leading-relaxed ${c.text}`}>{s.text}</p>
                    <p className={`text-xs mt-1 font-medium ${c.label}`}>{s.reason}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}