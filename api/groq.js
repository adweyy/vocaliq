// /api/groq.js — server-side proxy for Groq API
// The GROQ_API_KEY env var is only available server-side (no VITE_ prefix),
// so it is never exposed in the browser bundle.

export const config = {
  maxDuration: 60, // allow up to 60s for audio transcription
}

const ALLOWED_ORIGINS = [
  'https://vocaliq-app.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000',
]

export default async function handler(req, res) {
  // ── CORS ──────────────────────────────────────────────
  const origin = req.headers.origin || ''
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  // ── API key guard ─────────────────────────────────────
  const GROQ_KEY = process.env.GROQ_API_KEY
  if (!GROQ_KEY) {
    return res.status(500).json({ error: 'Server misconfiguration: missing GROQ_API_KEY' })
  }

  const { action } = req.body || {}

  try {
    if (action === 'transcribe') {
      return await handleTranscribe(req, res, GROQ_KEY)
    } else if (action === 'llm') {
      return await handleLLM(req, res, GROQ_KEY)
    } else {
      return res.status(400).json({ error: 'Invalid action. Use "transcribe" or "llm".' })
    }
  } catch (err) {
    console.error('[/api/groq] Unhandled error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

// ── Transcription (Whisper) ────────────────────────────
async function handleTranscribe(req, res, groqKey) {
  const { audio, filename } = req.body

  if (!audio || typeof audio !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid "audio" field (expected base64 string)' })
  }

  // Decode base64 → Buffer → Blob
  const buffer = Buffer.from(audio, 'base64')
  const blob = new Blob([buffer])

  const formData = new FormData()
  formData.append('file', blob, filename || 'recording.webm')
  formData.append('model', 'whisper-large-v3')

  const groqRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${groqKey}` },
    body: formData,
  })

  const data = await groqRes.json()
  return res.status(groqRes.status).json(data)
}

// ── LLM (Llama) ───────────────────────────────────────
async function handleLLM(req, res, groqKey) {
  const { messages, model, max_tokens } = req.body

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'Missing or invalid "messages" array' })
  }

  // Server-side cap to prevent abuse
  const safeMaxTokens = Math.min(Number(max_tokens) || 4096, 4096)

  const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${groqKey}`,
    },
    body: JSON.stringify({
      model: model || 'llama-3.3-70b-versatile',
      max_tokens: safeMaxTokens,
      messages,
    }),
  })

  const data = await groqRes.json()
  return res.status(groqRes.status).json(data)
}
