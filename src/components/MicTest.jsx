import { useState, useRef, useEffect } from 'react'
import { Mic, CheckCircle, AlertCircle, Volume2 } from 'lucide-react'

export default function MicTest({ onPass }) {
  const [status, setStatus] = useState('idle') // idle | testing | ok | error
  const [volume, setVolume] = useState(0)
  const animRef = useRef(null)
  const streamRef = useRef(null)
  const analyserRef = useRef(null)

  function stopStream() {
    cancelAnimationFrame(animRef.current)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
  }

  async function startTest() {
    setStatus('testing')
    setVolume(0)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const ctx = new AudioContext()
      const source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 256
      source.connect(analyser)
      analyserRef.current = analyser

      const data = new Uint8Array(analyser.frequencyBinCount)
      let peak = 0

      function tick() {
        analyser.getByteFrequencyData(data)
        const avg = data.reduce((a, b) => a + b, 0) / data.length
        const norm = Math.min(100, Math.round(avg * 2.5))
        setVolume(norm)
        if (norm > peak) peak = norm
        animRef.current = requestAnimationFrame(tick)
      }
      tick()

      // After 4 seconds, evaluate
      setTimeout(() => {
        stopStream()
        setStatus(peak > 8 ? 'ok' : 'error')
        setVolume(0)
      }, 4000)
    } catch {
      setStatus('error')
    }
  }

  useEffect(() => () => stopStream(), [])

  return (
    <div className="w-full max-w-lg">
      <p className="label mb-2">Step 1 of 3</p>
      <h1 className="text-3xl font-bold text-[#0a2540] mb-2">Test your microphone</h1>
      <p className="text-sm text-[#425466] mb-8">Make sure your mic is working before you begin.</p>

      <div className="card p-8 flex flex-col items-center text-center mb-6">
        {status === 'idle' && (
          <>
            <div className="w-16 h-16 rounded-full bg-[#f0efff] border border-[#e0defb] flex items-center justify-center mb-4">
              <Mic size={28} className="text-[#635bff]" />
            </div>
            <p className="text-sm text-[#425466] mb-5">Click the button below and speak into your microphone.</p>
            <button onClick={startTest} className="btn-primary px-6 py-2.5">
              <Mic size={14} /> Start mic test
            </button>
          </>
        )}

        {status === 'testing' && (
          <>
            <div className="w-16 h-16 rounded-full bg-[#635bff] flex items-center justify-center mb-4 relative">
              <Mic size={28} className="text-white" />
              <span className="absolute inset-0 rounded-full bg-[#635bff] animate-ping opacity-30" />
            </div>
            <p className="text-sm font-medium text-[#0a2540] mb-1">Listening… speak now</p>
            <p className="text-xs text-[#425466] mb-5">4 seconds</p>

            {/* Volume bar */}
            <div className="w-full max-w-xs">
              <div className="flex items-center gap-2 mb-1">
                <Volume2 size={12} className="text-[#635bff]" />
                <span className="text-xs text-[#425466]">Volume level</span>
              </div>
              <div className="h-2.5 w-full bg-[#e6ebf1] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-100"
                  style={{
                    width: `${volume}%`,
                    backgroundColor: volume > 20 ? '#635bff' : '#f97316'
                  }}
                />
              </div>
              <p className="text-xs text-[#c4cdd6] mt-1">
                {volume < 5 ? 'No signal detected' : volume < 20 ? 'Speak louder' : 'Good level!'}
              </p>
            </div>
          </>
        )}

        {status === 'ok' && (
          <>
            <div className="w-16 h-16 rounded-full bg-green-50 border border-green-200 flex items-center justify-center mb-4">
              <CheckCircle size={28} className="text-green-500" />
            </div>
            <p className="text-sm font-semibold text-[#0a2540] mb-1">Microphone is working!</p>
            <p className="text-xs text-[#425466] mb-5">Your audio looks great. You're ready to go.</p>
            <div className="flex gap-3">
              <button onClick={startTest} className="btn-ghost text-xs py-2 px-4">
                Test again
              </button>
              <button onClick={onPass} className="btn-primary px-6 py-2.5">
                Continue <span className="ml-1">→</span>
              </button>
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-16 h-16 rounded-full bg-red-50 border border-red-200 flex items-center justify-center mb-4">
              <AlertCircle size={28} className="text-red-400" />
            </div>
            <p className="text-sm font-semibold text-[#0a2540] mb-1">Microphone not detected</p>
            <p className="text-xs text-[#425466] mb-5">Check that your mic is connected and browser permissions are allowed.</p>
            <div className="flex gap-3">
              <button onClick={startTest} className="btn-primary px-6 py-2.5">
                <Mic size={14} /> Try again
              </button>
              <button onClick={onPass} className="btn-ghost text-xs py-2 px-4">
                Skip
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}