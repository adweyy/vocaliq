import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '../context/SessionContext'
import Logo from '../components/Logo'
import BubbleGame from '../components/BubbleGame'
import PageBackground from '../components/PageBackground'
import { uploadFile, transcribeAudio, invokeLLM } from '@/api/anthropicClient'

const STEPS = [
  'Uploading audio…',
  'Transcribing speech…',
  'Analyzing patterns…',
  'Generating feedback…',
]

export default function Processing() {
  const navigate = useNavigate()
  const { audioBlob, sessionConfig, setAnalysisResult } = useSession()
  const [step, setStep] = useState(0)
  const [error, setError] = useState(null)
  const [bubbleScore, setBubbleScore] = useState(0)
  const ran = useRef(false)

  useEffect(() => {
    if (!audioBlob) { navigate('/'); return }
    if (ran.current) return
    ran.current = true

    async function analyze() {
      try {
        setStep(0)
        const audioFile = new File([audioBlob], 'recording.webm', {
          type: audioBlob.type || 'audio/webm',
        })
        await uploadFile(audioFile)

        setStep(1)
        const transcript = await transcribeAudio(audioFile)

        if (!transcript || transcript.trim().length < 5) {
          throw new Error('No speech detected. Please try recording again.')
        }

        setStep(2)
        const context = sessionConfig?.context || 'general'
        const topic = sessionConfig?.topic || ''

        const result = await invokeLLM({
          prompt: `You are an expert speech coach. Analyze the following speech transcript and provide detailed feedback.

Context: ${context}${topic ? `, Topic: ${topic}` : ''}

Transcript:
"""
${transcript}
"""

Analyze the speech thoroughly and return scores and coaching tips. For sub_scores, score each dimension 0-100 based on what you can infer from the text alone. Be realistic and varied in scoring.

For fillers, detect words like: um, uh, like, you know, so, basically, literally, right, actually, kind of, sort of, I mean.

For tips, give 3-5 specific, actionable coaching tips based on the actual content of the speech.`,
          response_json_schema: {
            type: 'object',
            properties: {
              scores: {
                type: 'object',
                properties: {
                  overall: { type: 'number' },
                  wpm: { type: 'number' },
                  sub_scores: {
                    type: 'object',
                    properties: {
                      pace: { type: 'number' },
                      pause_quality: { type: 'number' },
                      volume_consistency: { type: 'number' },
                      pitch_variation: { type: 'number' },
                      filler_control: { type: 'number' },
                      confidence_language: { type: 'number' },
                      clarity: { type: 'number' },
                      vocabulary: { type: 'number' },
                    },
                  },
                  tips: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        category: { type: 'string' },
                        message: { type: 'string' },
                      },
                    },
                  },
                },
              },
              transcript: { type: 'string' },
              duration: { type: 'number' },
              word_count: { type: 'number' },
              text_metrics: {
                type: 'object',
                properties: {
                  fillers: {
                    type: 'object',
                    properties: {
                      top_fillers: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            word: { type: 'string' },
                            count: { type: 'number' },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        })

        setStep(3)
        result.transcript = transcript
        const words = transcript.trim().split(/\s+/).filter(Boolean)
        result.word_count = result.word_count || words.length
        result.duration = result.duration || Math.round(words.length / 2.5)

        setAnalysisResult(result)
        navigate('/results')
      } catch (err) {
        setError(err?.message || 'Analysis failed. Please try again.')
      }
    }

    analyze()
  }, [])

  return (
    <div className="min-h-screen bg-white flex flex-col relative overflow-hidden">
      <PageBackground variant="light" />
      <BubbleGame onScore={setBubbleScore} />

      <nav className="relative z-10 flex items-center justify-between px-6 md:px-10 py-4 border-b border-[#e6ebf1] bg-white/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <Logo size={40} />
          <span className="text-sm font-semibold text-[#0a2540]">VocalIQ</span>
        </div>

        {!error && (
          <div className="flex items-center gap-4">
            {STEPS.map((label, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full transition-all duration-700 ${
                  i < step ? 'bg-[#635bff]' : i === step ? 'bg-[#635bff] animate-pulse' : 'bg-[#e6ebf1]'
                }`} />
                <span className={`text-xs hidden md:block transition-colors duration-700 ${
                  i < step ? 'text-[#635bff]' : i === step ? 'text-[#0a2540] font-medium' : 'text-[#c4cdd6]'
                }`}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        )}

        {!error && (
          <div className="w-4 h-4 rounded-full border-2 border-[#635bff] border-t-transparent animate-spin" />
        )}
      </nav>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center pointer-events-none">
        {error ? (
          <div className="pointer-events-auto max-w-sm w-full card p-6 text-center">
            <div className="text-red-500 font-semibold text-sm mb-2">Something went wrong</div>
            <div className="text-xs text-[#425466] mb-4">{error}</div>
            <button onClick={() => navigate('/record')} className="btn-ghost text-xs py-2 px-4">
              Try again
            </button>
          </div>
        ) : (
          <>
            <div className="label mb-3">Analyzing your speech</div>
            <h1 className="text-3xl md:text-4xl font-bold text-[#0a2540] mb-3 leading-tight">
              Your results are<br />on their way
            </h1>
            <p className="text-sm text-[#425466] max-w-xs">{STEPS[step]}</p>
            <p className="mt-10 text-xs text-[#c4cdd6] pointer-events-auto">
              {bubbleScore === 0
                ? 'Tap the floating words while you wait…'
                : `${bubbleScore} filler word${bubbleScore === 1 ? '' : 's'} popped!`}
            </p>
          </>
        )}
      </div>
    </div>
  )
} 