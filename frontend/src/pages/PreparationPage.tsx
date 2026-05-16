import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, Target, Clock, CheckCircle, Circle, Play, Filter, Search, TrendingUp, Award, Lightbulb } from 'lucide-react'
import { apiService } from '@/services/api'
import { PersonalizedPreparationPlan, PreparationTip, TipCategory, PreparationProgress } from '@/types'

export function PreparationPage() {
  const navigate = useNavigate()
  const [plan, setPlan] = useState<PersonalizedPreparationPlan | null>(null)
  const [allTips, setAllTips] = useState<PreparationTip[]>([])
  const [categories, setCategories] = useState<Record<string, TipCategory>>({})
  const [progress, setProgress] = useState<PreparationProgress | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'personalized' | 'all-tips' | 'progress'>('personalized')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedPriority, setSelectedPriority] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [completedTips, setCompletedTips] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetchPreparationData()
  }, [])

  const fetchPreparationData = async () => {
    try {
      setLoading(true)
      
      const [planResponse, tipsResponse, categoriesResponse, progressResponse] = await Promise.all([
        apiService.getPersonalizedPlan(),
        apiService.getAllTips(),
        apiService.getTipCategories(),
        apiService.getPreparationProgress()
      ])

      if (planResponse.success && planResponse.data) {
        setPlan(planResponse.data)
      }

      if (tipsResponse.success && tipsResponse.data) {
        setAllTips(tipsResponse.data.tips)
      }

      if (categoriesResponse.success && categoriesResponse.data) {
        setCategories(categoriesResponse.data.categories)
      }

      if (progressResponse.success && progressResponse.data) {
        setProgress(progressResponse.data)
      }
    } catch (err) {
      setError('Failed to load preparation data')
    } finally {
      setLoading(false)
    }
  }

  const handleTipComplete = async (tipId: string) => {
    try {
      await apiService.markTipCompleted(tipId)
      setCompletedTips(prev => new Set(prev).add(tipId))
      
      // Refresh progress
      const progressResponse = await apiService.getPreparationProgress()
      if (progressResponse.success && progressResponse.data) {
        setProgress(progressResponse.data)
      }
    } catch (err) {
      setError('Failed to mark tip as completed')
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'text-green-600'
      case 'intermediate':
        return 'text-yellow-600'
      case 'advanced':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getCategoryIcon = (category: string) => {
    const iconMap: Record<string, string> = {
      general: 'briefcase',
      technical: 'code',
      behavioral: 'users',
      communication: 'message-circle',
      hr: 'dollar-sign'
    }
    return iconMap[category] || 'book-open'
  }

  const filteredTips = allTips.filter(tip => {
    const matchesCategory = selectedCategory === 'all' || tip.category === selectedCategory
    const matchesPriority = selectedPriority === 'all' || tip.priority === selectedPriority
    const matchesSearch = tip.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tip.description.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesCategory && matchesPriority && matchesSearch
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Preparation Plan</h2>
          <p className="text-gray-600">Generating your personalized preparation tips...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Preparation</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchPreparationData}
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Interview Preparation</h1>
          <p className="text-gray-600">Personalized tips and strategies to ace your next interview</p>
        </div>

        {/* Progress Overview */}
        {progress && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Completion</p>
                  <p className="text-2xl font-bold text-gray-900">{progress.completionPercentage.toFixed(0)}%</p>
                </div>
                <Target className="h-8 w-8 text-blue-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-gray-900">{progress.completedTips}/{progress.totalTips}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Time Remaining</p>
                  <p className="text-2xl font-bold text-gray-900">{progress.estimatedTimeRemaining}</p>
                </div>
                <Clock className="h-8 w-8 text-purple-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Focus Areas</p>
                  <p className="text-2xl font-bold text-gray-900">{plan?.focusAreas.length || 0}</p>
                </div>
                <Lightbulb className="h-8 w-8 text-orange-500" />
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('personalized')}
                className={`py-4 px-6 border-b-2 font-medium text-sm ${
                  activeTab === 'personalized'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Award className="h-4 w-4" />
                  <span>Personalized Plan</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('all-tips')}
                className={`py-4 px-6 border-b-2 font-medium text-sm ${
                  activeTab === 'all-tips'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <BookOpen className="h-4 w-4" />
                  <span>All Tips</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('progress')}
                className={`py-4 px-6 border-b-2 font-medium text-sm ${
                  activeTab === 'progress'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4" />
                  <span>Progress</span>
                </div>
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'personalized' && plan && (
              <div className="space-y-8">
                {/* Focus Areas */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Focus Areas</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {plan.focusAreas.map((area, index) => (
                      <div key={index} className="bg-primary/10 border border-primary/20 rounded-lg p-4">
                        <div className="flex items-center space-x-2">
                          <Target className="h-5 w-5 text-primary" />
                          <span className="font-medium text-primary">{area}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Personalized Tips */}
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Your Personalized Tips</h3>
                    <div className="text-sm text-gray-500">
                      Estimated time: {plan.estimatedTotalTime}
                    </div>
                  </div>
                  <div className="space-y-4">
                    {plan.tips.map((tip, index) => (
                      <div key={tip.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h4 className="text-lg font-semibold text-gray-900">{tip.title}</h4>
                              <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getPriorityColor(tip.priority)}`}>
                                {tip.priority}
                              </span>
                              <span className={`text-sm font-medium ${getDifficultyColor(tip.difficultyLevel)}`}>
                                {tip.difficultyLevel}
                              </span>
                              <span className="text-sm text-gray-500 flex items-center">
                                <Clock className="h-3 w-3 mr-1" />
                                {tip.estimatedTime}
                              </span>
                            </div>
                            <p className="text-gray-600 mb-4">{tip.description}</p>
                            
                            {/* Action Items */}
                            <div className="mb-4">
                              <h5 className="font-medium text-gray-900 mb-2">Action Items:</h5>
                              <ul className="list-disc list-inside space-y-1">
                                {tip.actionItems.map((item, itemIndex) => (
                                  <li key={itemIndex} className="text-sm text-gray-600">{item}</li>
                                ))}
                              </ul>
                            </div>

                            {/* Resources */}
                            {tip.resources.length > 0 && (
                              <div className="mb-4">
                                <h5 className="font-medium text-gray-900 mb-2">Resources:</h5>
                                <div className="flex flex-wrap gap-2">
                                  {tip.resources.map((resource, resourceIndex) => (
                                    <span key={resourceIndex} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                                      {resource}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                          
                          <div className="flex items-center space-x-2 ml-4">
                            <button
                              onClick={() => handleTipComplete(tip.id)}
                              disabled={completedTips.has(tip.id)}
                              className={`p-2 rounded-full transition-colors ${
                                completedTips.has(tip.id)
                                  ? 'bg-green-100 text-green-600'
                                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                              }`}
                            >
                              {completedTips.has(tip.id) ? (
                                <CheckCircle className="h-5 w-5" />
                              ) : (
                                <Circle className="h-5 w-5" />
                              )}
                            </button>
                            <span className="text-xs text-gray-500">
                              {completedTips.has(tip.id) ? 'Completed' : 'Mark as complete'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'all-tips' && (
              <div className="space-y-6">
                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search tips..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                  </div>
                  
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="all">All Categories</option>
                    {Object.entries(categories).map(([key, category]) => (
                      <option key={key} value={key}>{category.name}</option>
                    ))}
                  </select>

                  <select
                    value={selectedPriority}
                    onChange={(e) => setSelectedPriority(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="all">All Priorities</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                {/* Tips Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredTips.map((tip) => (
                    <div key={tip.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-3">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getPriorityColor(tip.priority)}`}>
                          {tip.priority}
                        </span>
                        <span className={`text-sm font-medium ${getDifficultyColor(tip.difficultyLevel)}`}>
                          {tip.difficultyLevel}
                        </span>
                      </div>
                      
                      <h4 className="font-semibold text-gray-900 mb-2">{tip.title}</h4>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-3">{tip.description}</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 text-xs text-gray-500">
                          <Clock className="h-3 w-3" />
                          <span>{tip.estimatedTime}</span>
                        </div>
                        
                        <button
                          onClick={() => handleTipComplete(tip.id)}
                          disabled={completedTips.has(tip.id)}
                          className={`p-1 rounded transition-colors ${
                            completedTips.has(tip.id)
                              ? 'text-green-600'
                              : 'text-gray-400 hover:text-gray-600'
                          }`}
                        >
                          {completedTips.has(tip.id) ? (
                            <CheckCircle className="h-4 w-4" />
                          ) : (
                            <Circle className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'progress' && progress && (
              <div className="space-y-6">
                {/* Overall Progress */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Overall Progress</h3>
                  <div className="mb-4">
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                      <span>Completion</span>
                      <span>{progress.completionPercentage.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-primary h-3 rounded-full transition-all duration-300"
                        style={{ width: `${progress.completionPercentage}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold text-green-600">{progress.completedTips}</p>
                      <p className="text-sm text-gray-600">Completed</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-yellow-600">{progress.inProgressTips}</p>
                      <p className="text-sm text-gray-600">In Progress</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-600">{progress.notStartedTips}</p>
                      <p className="text-sm text-gray-600">Not Started</p>
                    </div>
                  </div>
                </div>

                {/* Category Progress */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Progress by Category</h3>
                  <div className="space-y-4">
                    {Object.entries(progress.focusAreaProgress).map(([category, data]) => (
                      <div key={category} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            category === 'general' ? 'bg-blue-100 text-blue-600' :
                            category === 'technical' ? 'bg-green-100 text-green-600' :
                            category === 'behavioral' ? 'bg-purple-100 text-purple-600' :
                            category === 'communication' ? 'bg-orange-100 text-orange-600' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {category.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium text-gray-700 capitalize">{category}</span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full"
                              style={{ width: `${(data.completed / data.total) * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600">
                            {data.completed}/{data.total}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Activity */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                  <div className="space-y-3">
                    {progress.recentActivity.map((activity, index) => (
                      <div key={activity.tipId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          <div>
                            <p className="font-medium text-gray-900">{activity.title}</p>
                            <p className="text-sm text-gray-500">
                              {new Date(activity.completedAt).toLocaleDateString()} • {activity.timeSpent}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex justify-center space-x-4 mt-8">
          <button
            onClick={() => navigate('/interview')}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-full text-white bg-primary hover:bg-primary/90"
          >
            <Play className="h-4 w-4 mr-2" />
            Start Practice Interview
          </button>
          <button
            onClick={() => navigate('/history')}
            className="inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-full text-gray-700 bg-white hover:bg-gray-50"
          >
            View Interview History
          </button>
        </div>
      </div>
    </div>
  )
}
