import { Routes, Route } from 'react-router-dom'
import { Navbar } from '@/components/Navbar'
import { HomePage } from '@/pages/HomePage'
import { UploadPage } from '@/pages/UploadPage'
import { AnalysisPage } from '@/pages/AnalysisPage'
import { InterviewPage } from '@/pages/InterviewPage'
import { PreparationPage } from '@/pages/PreparationPage'
import { HistoryPage } from '@/pages/HistoryPage'
import { ResultsPage } from '@/pages/ResultsPage'

function App() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/analysis" element={<AnalysisPage />} />
          <Route path="/interview" element={<InterviewPage />} />
          <Route path="/preparation" element={<PreparationPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/results" element={<ResultsPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
