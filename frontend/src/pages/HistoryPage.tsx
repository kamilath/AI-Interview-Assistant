import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, TrendingUp, TrendingDown, Minus, Clock, Award, Target, BarChart3, User } from 'lucide-react'
import { apiService } from '@/services/api'
import { InterviewSession, ProgressStats } from '@/types'

export function HistoryPage() {
  const navigate = useNavigate()
  const [sessions, setSessions] = useState<InterviewSession[]>([])
  const [progressStats, setProgressStats] = useState<ProgressStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchHistoryData()
  }, [])

  const fetchHistoryData = async () => {
    try {
      setLoading(true)
      const [historyResponse, progressResponse] = await Promise.all([
        apiService.getInterviewHistory(),
        apiService.getProgressStats()
      ])

      if (historyResponse.success && historyResponse.data) {
        setSessions(historyResponse.data.sessions)
      }

      if (progressResponse.success && progressResponse.data) {
        setProgressStats(progressResponse.data)
      }
    } catch (err) {
      setError('Failed to load history data')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'in_progress':
        return 'bg-blue-100 text-blue-800'
      case 'abandoned':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving':
        return <TrendingUp className="h-5 w-5 text-green-600" />
      case 'declining':
        return <TrendingDown className="h-5 w-5 text-red-600" />
      default:
        return <Minus className="h-5 w-5 text-yellow-600" />
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading History</h2>
          <p className="text-gray-600">Fetching your interview history...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <BarChart3 className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading History</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchHistoryData}
            className="text-primary hover:text-primary/80"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Interview History</h1>
          <p className="text-gray-600">Track your progress and improve your interview skills</p>
        </div>

        {/* Progress Stats */}
        {progressStats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Interviews</p>
                  <p className="text-2xl font-bold text-gray-900">{progressStats.totalInterviews}</p>
                </div>
                <Calendar className="h-8 w-8 text-blue-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-gray-900">{progressStats.completedInterviews}</p>
                </div>
                <Award className="h-8 w-8 text-green-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Average Score</p>
                  <p className={`text-2xl font-bold ${getScoreColor(progressStats.averageScore)}`}>
                    {progressStats.averageScore.toFixed(1)}%
                  </p>
                </div>
                <Target className="h-8 w-8 text-purple-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Trend</p>
                  <div className="flex items-center space-x-2">
                    {getTrendIcon(progressStats.improvementTrend)}
                    <span className="text-lg font-semibold capitalize">{progressStats.improvementTrend}</span>
                  </div>
                </div>
                <BarChart3 className="h-8 w-8 text-orange-500" />
              </div>
            </div>
          </div>
        )}

        {/* Category Performance */}
        {progressStats && (
          <div className="bg-white rounded-lg shadow mb-8">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Category Performance</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {Object.entries(progressStats.categoryAverages).map(([category, score]) => (
                  <div key={category} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 capitalize">{category}</span>
                    <div className="flex items-center space-x-3">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            score >= 80 ? 'bg-green-500' : score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${score}%` }}
                        ></div>
                      </div>
                      <span className={`text-sm font-semibold ${getScoreColor(score)}`}>
                        {score.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Recent Sessions */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Recent Sessions</h2>
            <button
              onClick={() => navigate('/')}
              className="text-primary hover:text-primary/80 text-sm font-medium"
            >
              Start New Interview
            </button>
          </div>
          <div className="divide-y divide-gray-200">
            {sessions.length === 0 ? (
              <div className="p-8 text-center">
                <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Interview History</h3>
                <p className="text-gray-600 mb-4">Start your first interview to see your history here.</p>
                <button
                  onClick={() => navigate('/')}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-full text-white bg-primary hover:bg-primary/90"
                >
                  Start Interview
                </button>
              </div>
            ) : (
              sessions.map((session) => (
                <div key={session.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(session.status)}`}>
                          {session.status.replace('_', ' ')}
                        </span>
                        <span className="text-sm text-gray-500">
                          {formatDate(session.createdAt)}
                        </span>
                        {session.completedAt && (
                          <span className="text-sm text-gray-500">
                            Completed: {formatDate(session.completedAt)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-6">
                        {session.overallScore && (
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium text-gray-700">Score:</span>
                            <span className={`text-sm font-semibold ${getScoreColor(session.overallScore)}`}>
                              {session.overallScore.toFixed(1)}%
                            </span>
                          </div>
                        )}
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-700">Session ID:</span>
                          <span className="text-sm text-gray-500 font-mono">{session.id.slice(0, 8)}...</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {session.status === 'completed' && (
                        <button
                          onClick={() => navigate(`/results`, { state: { interviewId: session.interviewId } })}
                          className="text-primary hover:text-primary/80 text-sm font-medium"
                        >
                          View Results
                        </button>
                      )}
                      {session.status === 'in_progress' && (
                        <button
                          onClick={() => navigate('/interview', { state: { interviewId: session.interviewId } })}
                          className="text-primary hover:text-primary/80 text-sm font-medium"
                        >
                          Continue
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
