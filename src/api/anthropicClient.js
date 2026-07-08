// All Groq calls go through /api/groq (a server-side proxy).
// The API key lives only on the server — it is never bundled into the browser.

// ─────────────────────────────────────────────
// 1. Transcribe audio using Groq Whisper
// ─────────────────────────────────────────────
export async function transcribeAudio(audioFile) {
  // Convert the File/Blob to a base64 string so we can send it as JSON
  const audio = await fileToBase64(audioFile)

  const res = await fetch('/api/groq', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'transcribe',
      audio,
      filename: audioFile.name || 'recording.webm',
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || err?.error || `Transcription error ${res.status}`)
  }

  const data = await res.json()
  return data.text
}

// ─────────────────────────────────────────────
// 2. Invoke LLM using Groq Llama
// ─────────────────────────────────────────────
export async function invokeLLM({ prompt, response_json_schema }) {
  const systemPrompt = response_json_schema
    ? `You are a helpful AI assistant. Always respond with valid JSON only — no markdown, no backticks, no explanation. Your response must conform to this schema: ${JSON.stringify(response_json_schema)}`
    : 'You are a helpful AI assistant.'

  const res = await fetch('/api/groq', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'llm',
      model: 'llama-3.3-70b-versatile',
      max_tokens: 4096,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || err?.error || `LLM error ${res.status}`)
  }

  const data = await res.json()
  const text = data.choices?.[0]?.message?.content || ''

  if (response_json_schema) {
    try {
      return JSON.parse(text)
    } catch {
      const match = text.match(/\{[\s\S]*\}/)
      if (match) return JSON.parse(match[0])
      throw new Error('LLM returned invalid JSON: ' + text.slice(0, 200))
    }
  }

  return text
}

// ─────────────────────────────────────────────
// 3. Upload file (local object URL — unchanged)
// ─────────────────────────────────────────────
export async function uploadFile(file) {
  const url = URL.createObjectURL(file)
  return { file_url: url, file }
}

// ─────────────────────────────────────────────
// Helper: File → base64 string
// ─────────────────────────────────────────────
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      // result is "data:<mime>;base64,<data>" — strip the prefix
      const base64 = reader.result.split(',')[1]
      resolve(base64)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
