import { createContext, useContext, useState } from 'react'

const SessionContext = createContext(null)

export function SessionProvider({ children }) {
  const [audioBlob, setAudioBlob] = useState(null)
  const [sessionConfig, setSessionConfig] = useState({ context: 'general', topic: '' })
  const [analysisResult, setAnalysisResult] = useState(null)

  return (
    <SessionContext.Provider value={{ audioBlob, setAudioBlob, sessionConfig, setSessionConfig, analysisResult, setAnalysisResult }}>
      {children}
    </SessionContext.Provider>
  )
}

export function useSession() {
  return useContext(SessionContext)
}