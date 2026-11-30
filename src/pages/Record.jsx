import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '../context/SessionContext'
import { Mic, Square, ArrowRight, ArrowLeft } from 'lucide-react'
import Logo from '../components/Logo'

export default function Record() {
  const navigate = useNavigate()
  const { setAudioBlob, sessionConfig } = useSession()
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [audioUrl, setAudioUrl] = useState(null)
  const [blob, setBlob] = useState(null)
  const mediaRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)

  useEffect(() => () => { clearInterval(timerRef.current) }, [])

  async function startRecording() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const mr = new MediaRecorder(stream)
    chunksRef.current = []
    mr.ondataavailable = e => chunksRef.current.push(e.data)
    mr.onstop = () => {
      const b = new Blob(chunksRef.current, { type: 'audio/webm' })
      setBlob(b)
      setAudioUrl(URL.createObjectURL(b))
    }
    mr.start()
    mediaRef.current = mr
    setRecording(true)
    setSeconds(0)
    timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000)
  }

  function stopRecording() {
    mediaRef.current?.stop()
    clearInterval(timerRef.current)
    setRecording(false)
  }

  function handleAnalyze() {
    setAudioBlob(blob)
    navigate('/processing')
  }

  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60

  return (
    <div className="min-h-screen bg-[#f6f9fc] flex flex-col">
      <nav className="flex items-center justify-between px-6 md:px-10 py-4 border-b border-[#e6ebf1] bg-white">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <Logo size={40} />
          <span className="text-sm font-semibold text-[#0a2540]">VocalIQ</span>
        </div>
        <button onClick={() => navigate('/prepare')} className="btn-ghost text-xs py-2 px-3">
          <ArrowLeft size={13} /> Back
        </button>
      </nav>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm text-center">
          <p className="label mb-2">Step 2 of 2</p>
          <h1 className="text-3xl font-bold text-[#0a2540] mb-1">Record</h1>
          <p className="text-sm text-[#425466] mb-2">
            {sessionConfig?.context?.replace('_', ' ')}
            {sessionConfig?.topic && ` · "${sessionConfig.topic}"`}
          </p>
          <p className="text-xs text-[#425466] mb-10">Speak naturally. Aim for at least 30 seconds.</p>

          {/* Timer ring */}
          <div className="relative w-36 h-36 mx-auto mb-8">
            <svg className="-rotate-90 w-full h-full" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="#e6ebf1" strokeWidth="6" />
              {recording && (
                <circle cx="60" cy="60" r="52" fill="none" stroke="#635bff" strokeWidth="6"
                  strokeDasharray={`${Math.min(seconds / 120, 1) * 326} 326`} strokeLinecap="round" />
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-3xl font-bold text-[#0a2540]">
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </span>
              {recording && <span className="text-xs text-[#635bff] mt-1 animate-pulse">Recording…</span>}
            </div>
          </div>

          {!recording && !audioUrl && (
            <button onClick={startRecording} className="btn-primary mx-auto px-8 py-3">
              <Mic size={15} /> Start recording
            </button>
          )}

          {recording && (
            <button onClick={stopRecording} className="flex items-center gap-2 mx-auto px-8 py-3 rounded-lg bg-red-50 border border-red-200 text-red-500 font-semibold text-sm hover:bg-red-100 transition-colors">
              <Square size={14} /> Stop
            </button>
          )}

          {audioUrl && !recording && (
            <div className="space-y-4">
              <audio src={audioUrl} controls className="w-full rounded-lg" />
              <button onClick={handleAnalyze} className="btn-primary w-full justify-center py-3">
                Analyze <ArrowRight size={15} />
              </button>
              <button onClick={() => { setAudioUrl(null); setBlob(null); setSeconds(0) }} className="btn-ghost w-full justify-center py-2 text-xs">
                Re-record
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}