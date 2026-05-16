import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { BarChart3, TrendingUp, AlertTriangle, CheckCircle, ArrowRight, Loader2 } from 'lucide-react'
import { apiService } from '@/services/api'
import { Resume, JobDescription, AnalysisResult } from '@/types'

export function AnalysisPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const resume = location.state?.resume as Resume
  const jobDescription = location.state?.jobDescription as JobDescription

  useEffect(() => {
    if (!resume || !jobDescription) {
      navigate('/upload')
      return
    }

    performAnalysis()
  }, [resume, jobDescription, navigate])

  const performAnalysis = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await apiService.analyzeMatch(resume.id, jobDescription.id)
      if (response.success && response.data) {
        setAnalysis(response.data)
      } else {
        setError(response.error || 'Analysis failed')
      }
    } catch (err) {
      setError('Analysis failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateQuestions = async () => {
    if (!resume || !jobDescription) return

    try {
      console.log('Generating questions for resume:', resume.id, 'job:', jobDescription.id)
      const response = await apiService.generateQuestions(resume.id, jobDescription.id)
      console.log('Generate questions response:', response)
      if (response.success && response.data && response.data.questions) {
        console.log('Questions generated successfully, navigating to interview')
        navigate('/interview', { state: { questions: response.data.questions } })
      } else {
        console.log('Failed to generate questions:', response.error)
        setError(response.error || 'Failed to generate questions')
      }
    } catch (err) {
      console.log('Error generating questions:', err)
      setError('Failed to generate questions. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Analyzing Your Resume</h2>
          <p className="text-gray-600">AI is comparing your skills with job requirements...</p>
        </div>
      </div>
    )
  }

  if (error || !analysis) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Analysis Failed</h2>
          <p className="text-gray-600 mb-4">{error || 'Analysis failed'}</p>
          <button
            onClick={() => navigate('/upload')}
            className="text-primary hover:text-primary/80"
          >
            Go back to upload
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Resume Analysis Results</h1>
          <p className="text-lg text-gray-600">
            Here's how your resume matches with the job requirements
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Skill Match</h3>
              <BarChart3 className="h-5 w-5 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {Math.round(analysis.skillMatch)}%
            </div>
            <p className="text-sm text-gray-600">
              Your skills align with job requirements
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Strong Matches</h3>
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-green-600 mb-2">
              {analysis.strongMatches.length}
            </div>
            <p className="text-sm text-gray-600">
              Skills that perfectly match requirements
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Skills to Develop</h3>
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
            </div>
            <div className="text-3xl font-bold text-yellow-600 mb-2">
              {analysis.missingSkills.length}
            </div>
            <p className="text-sm text-gray-600">
              Important skills you should highlight or develop
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
              Strong Matches
            </h3>
            <div className="space-y-2">
              {analysis.strongMatches.map((skill, index) => (
                <div key={index} className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                  <span className="text-gray-700">{skill}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2" />
              Missing Skills
            </h3>
            <div className="space-y-2">
              {analysis.missingSkills.map((skill, index) => (
                <div key={index} className="flex items-center">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></div>
                  <span className="text-gray-700">{skill}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <TrendingUp className="h-5 w-5 text-blue-600 mr-2" />
            Recommendations
          </h3>
          <div className="space-y-3">
            {analysis.recommendations.map((recommendation, index) => (
              <div key={index} className="flex items-start">
                <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium mr-3 mt-0.5">
                  {index + 1}
                </div>
                <p className="text-gray-700">{recommendation}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center">
          <button
            onClick={handleGenerateQuestions}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-full text-white bg-primary hover:bg-primary/90 transition-colors"
          >
            Generate Interview Questions
            <ArrowRight className="ml-2 h-5 w-5" />
          </button>
          <p className="text-sm text-gray-500 mt-2">
            Get personalized questions based on your analysis
          </p>
        </div>
      </div>
    </div>
  )
}
