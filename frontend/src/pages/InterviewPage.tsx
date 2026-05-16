import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Video, Mic, MicOff, Send, Clock, CheckCircle, Loader2, Volume2 } from 'lucide-react'
import { apiService } from '@/services/api'
import { InterviewQuestion, MockInterview, InterviewAnswer } from '@/types'
import { VoiceRecorder } from '@/utils/voiceRecorder'

export function InterviewPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [interview, setInterview] = useState<MockInterview | null>(null)
  const [currentAnswer, setCurrentAnswer] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [timeLeft, setTimeLeft] = useState(300) // 5 minutes per question
  const voiceRecorderRef = useRef<VoiceRecorder | null>(null)

  const questions = location.state?.questions as InterviewQuestion[]

  useEffect(() => {
    console.log('InterviewPage - questions:', questions)
    if (!questions || questions.length === 0) {
      console.log('No questions found, navigating back to analysis')
      navigate('/analysis')
      return
    }

    // Initialize voice recorder
    voiceRecorderRef.current = new VoiceRecorder({
      onTranscription: (text) => {
        setCurrentAnswer(prev => prev + (prev ? ' ' : '') + text)
        setIsTranscribing(false)
      },
      onError: (error) => {
        setError(error)
        setIsTranscribing(false)
      },
      onRecordingStart: () => {
        setIsRecording(true)
      },
      onRecordingStop: () => {
        setIsRecording(false)
        setIsTranscribing(true)
      }
    })

    startInterview()

    return () => {
      voiceRecorderRef.current?.cleanup()
    }
  }, [questions, navigate])

  useEffect(() => {
    if (timeLeft > 0 && interview) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
      return () => clearTimeout(timer)
    } else if (timeLeft === 0 && interview) {
      handleSubmitAnswer()
    }
  }, [timeLeft, interview])

  const startInterview = async () => {
    setLoading(true)
    try {
      console.log('Starting interview with questions:', questions)
      const response = await apiService.startInterview(questions)
      console.log('Start interview response:', response)
      if (response.success && response.data) {
        setInterview(response.data)
        setTimeLeft(300)
      } else {
        console.log('Failed to start interview:', response.error)
        setError(response.error || 'Failed to start interview')
      }
    } catch (err) {
      console.log('Error starting interview:', err)
      setError('Failed to start interview. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitAnswer = async () => {
    if (!interview || !currentAnswer.trim()) return

    setLoading(true)
    try {
      const currentQuestion = interview.questions[interview.currentQuestionIndex]
      const response = await apiService.submitAnswer(
        interview.id,
        currentQuestion.id,
        currentAnswer
      )

      if (response.success) {
        const nextIndex = interview.currentQuestionIndex + 1
        
        if (nextIndex >= interview.questions.length) {
          navigate('/results', { state: { interviewId: interview.id } })
        } else {
          setInterview({
            ...interview,
            currentQuestionIndex: nextIndex,
            answers: [...interview.answers, response.data]
          })
          setCurrentAnswer('')
          setTimeLeft(300)
        }
      } else {
        setError(response.error || 'Failed to submit answer')
      }
    } catch (err) {
      setError('Failed to submit answer. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const toggleVoiceRecording = () => {
    if (!voiceRecorderRef.current) return

    if (isRecording) {
      voiceRecorderRef.current.stopRecording()
    } else {
      voiceRecorderRef.current.startRecording()
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (loading && !interview) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Starting Interview</h2>
          <p className="text-gray-600">Preparing your personalized interview questions...</p>
        </div>
      </div>
    )
  }

  if (error || !interview) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Video className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Interview Failed</h2>
          <p className="text-gray-600 mb-4">{error || 'Interview setup failed'}</p>
          <button
            onClick={() => navigate('/analysis')}
            className="text-primary hover:text-primary/80"
          >
            Go back to analysis
          </button>
        </div>
      </div>
    )
  }

  const currentQuestion = interview.questions[interview.currentQuestionIndex]
  const progress = ((interview.currentQuestionIndex + 1) / interview.questions.length) * 100

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold text-gray-900">Mock Interview</h1>
            <div className="flex items-center space-x-4">
              <div className={`flex items-center ${timeLeft < 60 ? 'text-red-600' : 'text-gray-600'}`}>
                <Clock className="h-5 w-5 mr-2" />
                <span className="font-medium">{formatTime(timeLeft)}</span>
              </div>
              <span className="text-sm text-gray-500">
                Question {interview.currentQuestionIndex + 1} of {interview.questions.length}
              </span>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-8 mb-6">
          <div className="mb-6">
            <div className="flex items-center mb-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                currentQuestion.type === 'hr' ? 'bg-blue-100 text-blue-800' :
                currentQuestion.type === 'technical' ? 'bg-green-100 text-green-800' :
                'bg-purple-100 text-purple-800'
              }`}>
                {currentQuestion.type.charAt(0).toUpperCase() + currentQuestion.type.slice(1)}
              </span>
              <span className="ml-2 px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-medium">
                {currentQuestion.difficulty}
              </span>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              {currentQuestion.question}
            </h2>
            {currentQuestion.suggestedAnswer && (
              <p className="text-sm text-gray-500 italic">
                Hint: {currentQuestion.suggestedAnswer}
              </p>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleVoiceRecording}
                disabled={isTranscribing}
                className={`p-3 rounded-full transition-colors ${
                  isRecording
                    ? 'bg-red-100 text-red-600 hover:bg-red-200 animate-pulse'
                    : isTranscribing
                    ? 'bg-blue-100 text-blue-600 cursor-not-allowed'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {isRecording ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
              </button>
              <span className="text-sm text-gray-600">
                {isRecording ? 'Recording...' : isTranscribing ? 'Transcribing...' : 'Click to use voice input'}
              </span>
              {isRecording && (
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-red-600 font-medium">LIVE</span>
                </div>
              )}
            </div>

            <textarea
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              placeholder="Type your answer here or use voice input..."
              className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
              rows={6}
            />

            <div className="flex justify-end">
              <button
                onClick={handleSubmitAnswer}
                disabled={!currentAnswer.trim() || loading}
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-full text-white bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                ) : (
                  <Send className="h-5 w-5 mr-2" />
                )}
                {interview.currentQuestionIndex === interview.questions.length - 1 ? 'Finish Interview' : 'Next Question'}
              </button>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start">
            <CheckCircle className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-800 mb-1">Pro Tip</p>
              <p className="text-sm text-blue-700">
                Take your time to structure your answer. Use the STAR method (Situation, Task, Action, Result) for behavioral questions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
