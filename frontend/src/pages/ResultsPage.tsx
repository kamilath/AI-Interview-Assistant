import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Trophy, TrendingUp, AlertTriangle, CheckCircle, Download, ArrowRight, Loader2 } from 'lucide-react'
import { apiService } from '@/services/api'
import { InterviewResult } from '@/types'

export function ResultsPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [results, setResults] = useState<InterviewResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const interviewId = location.state?.interviewId as string

  useEffect(() => {
    if (!interviewId) {
      navigate('/interview')
      return
    }

    fetchResults()
  }, [interviewId, navigate])

  const fetchResults = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await apiService.getAnalysisResults(interviewId)
      if (response.success && response.data) {
        setResults(response.data)
      } else {
        setError(response.error || 'Failed to fetch results')
      }
    } catch (err) {
      setError('Failed to fetch results. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-100'
    if (score >= 60) return 'bg-yellow-100'
    return 'bg-red-100'
  }

  const downloadReport = () => {
    if (!results) return
    
    const report = `
AI Interview Assistant - Results Report
=====================================

Overall Score: ${results.overallScore}%

Category Scores:
- HR Questions: ${results.categoryScores.hr}%
- Technical Questions: ${results.categoryScores.technical}%
- Behavioral Questions: ${results.categoryScores.behavioral}%

Communication Score: ${results.communicationScore}%
Confidence Score: ${results.confidenceScore}%

Strong Areas:
${results.strongAreas.map(area => `- ${area}`).join('\n')}

Areas for Improvement:
${results.weakAreas.map(area => `- ${area}`).join('\n')}

Recommendations:
${results.recommendations.map((rec, index) => `${index + 1}. ${rec}`).join('\n')}
    `.trim()

    const blob = new Blob([report], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'interview-results.txt'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Analyzing Your Performance</h2>
          <p className="text-gray-600">AI is evaluating your interview answers...</p>
        </div>
      </div>
    )
  }

  if (error || !results) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Trophy className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Results Failed</h2>
          <p className="text-gray-600 mb-4">{error || 'Failed to load results'}</p>
          <button
            onClick={() => navigate('/interview')}
            className="text-primary hover:text-primary/80"
          >
            Go back to interview
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className={`${getScoreBgColor(results.overallScore)} p-4 rounded-full`}>
              <Trophy className={`h-12 w-12 ${getScoreColor(results.overallScore)}`} />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Interview Results</h1>
          <div className="flex justify-center items-center space-x-4 mb-4">
            <span className={`text-4xl font-bold ${getScoreColor(results.overallScore)}`}>
              {results.overallScore}%
            </span>
            <span className="text-lg text-gray-600">Overall Score</span>
          </div>
          <p className="text-gray-600">
            Here's your comprehensive performance analysis
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Performance</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">HR Questions</span>
                  <span className={`text-sm font-bold ${getScoreColor(results.categoryScores.hr)}`}>
                    {results.categoryScores.hr}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${results.categoryScores.hr}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Technical Questions</span>
                  <span className={`text-sm font-bold ${getScoreColor(results.categoryScores.technical)}`}>
                    {results.categoryScores.technical}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${results.categoryScores.technical}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Behavioral Questions</span>
                  <span className={`text-sm font-bold ${getScoreColor(results.categoryScores.behavioral)}`}>
                    {results.categoryScores.behavioral}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${results.categoryScores.behavioral}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Communication Skills</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Communication Score</span>
                  <span className={`text-sm font-bold ${getScoreColor(results.communicationScore)}`}>
                    {results.communicationScore}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${results.communicationScore}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Confidence Score</span>
                  <span className={`text-sm font-bold ${getScoreColor(results.confidenceScore)}`}>
                    {results.confidenceScore}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-pink-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${results.confidenceScore}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
              Strong Areas
            </h3>
            <div className="space-y-2">
              {results.strongAreas.map((area, index) => (
                <div key={index} className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                  <span className="text-gray-700">{area}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2" />
              Areas for Improvement
            </h3>
            <div className="space-y-2">
              {results.weakAreas.map((area, index) => (
                <div key={index} className="flex items-center">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></div>
                  <span className="text-gray-700">{area}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <TrendingUp className="h-5 w-5 text-blue-600 mr-2" />
            Personalized Recommendations
          </h3>
          <div className="space-y-3">
            {results.recommendations.map((recommendation, index) => (
              <div key={index} className="flex items-start">
                <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium mr-3 mt-0.5">
                  {index + 1}
                </div>
                <p className="text-gray-700">{recommendation}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={downloadReport}
            className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-base font-medium rounded-full text-gray-700 bg-white hover:bg-gray-50 transition-colors"
          >
            <Download className="h-5 w-5 mr-2" />
            Download Report
          </button>
          <button
            onClick={() => navigate('/upload')}
            className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-full text-white bg-primary hover:bg-primary/90 transition-colors"
          >
            Start New Interview
            <ArrowRight className="h-5 w-5 ml-2" />
          </button>
        </div>
      </div>
    </div>
  )
}
