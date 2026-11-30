import { Toaster } from "@/components/ui/toaster"
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { SessionProvider } from './context/SessionContext';
import Landing from './pages/Landing';
import Prepare from './pages/Prepare';
import Record from './pages/Record';
import Processing from './pages/Processing';
import Results from './pages/Results';
import Dashboard from './pages/Dashboard';
import NervousCheck from './pages/NervousCheck';
import CalmDown from './pages/CalmDown';

const queryClient = new QueryClient()

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <SessionProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/prepare" element={<Prepare />} />
            <Route path="/record" element={<Record />} />
            <Route path="/processing" element={<Processing />} />
            <Route path="/results" element={<Results />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/nervous" element={<NervousCheck />} />
            <Route path="/calm-down" element={<CalmDown />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </SessionProvider>
      </Router>
      <Toaster />
    </QueryClientProvider>
  )
}

export default App