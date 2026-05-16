export interface Resume {
  id: string
  fileName: string
  content: string
  uploadedAt: Date
  skills: string[]
  experience: string[]
  education: string[]
}

export interface JobDescription {
  id: string
  fileName: string
  content: string
  uploadedAt: Date
  requirements: string[]
  responsibilities: string[]
  qualifications: string[]
}

export interface AnalysisResult {
  skillMatch: number
  missingSkills: string[]
  strongMatches: string[]
  recommendations: string[]
}

export interface InterviewQuestion {
  id: string
  type: 'hr' | 'technical' | 'behavioral'
  question: string
  category: string
  difficulty: 'easy' | 'medium' | 'hard'
  suggestedAnswer?: string
}

export interface MockInterview {
  id: string
  questions: InterviewQuestion[]
  currentQuestionIndex: number
  answers: InterviewAnswer[]
  startedAt: Date
  completedAt?: Date
}

export interface InterviewAnswer {
  questionId: string
  answer: string
  score: number
  feedback: string
  strengths: string[]
  improvements: string[]
}

export interface InterviewResult {
  overallScore: number
  categoryScores: {
    hr: number
    technical: number
    behavioral: number
  }
  weakAreas: string[]
  strongAreas: string[]
  recommendations: string[]
  communicationScore: number
  confidenceScore: number
}

export interface InterviewSession {
  id: string
  resumeId: string
  jobDescriptionId: string
  interviewId: string
  createdAt: string
  completedAt?: string
  overallScore?: number
  status: 'in_progress' | 'completed' | 'abandoned'
  interviewResult?: InterviewResult
}

export interface ProgressStats {
  totalInterviews: number
  completedInterviews: number
  averageScore: number
  bestScore: number
  worstScore: number
  improvementTrend: 'improving' | 'declining' | 'stable'
  categoryAverages: {
    hr: number
    technical: number
    behavioral: number
  }
  recentSessions: InterviewSession[]
}

export interface PreparationTip {
  id: string
  title: string
  description: string
  category: 'general' | 'technical' | 'behavioral' | 'communication' | 'hr'
  priority: 'high' | 'medium' | 'low'
  difficultyLevel: 'beginner' | 'intermediate' | 'advanced'
  estimatedTime: string
  actionItems: string[]
  resources: string[]
}

export interface PersonalizedPreparationPlan {
  userId: string
  tips: PreparationTip[]
  focusAreas: string[]
  recommendedPracticeOrder: string[]
  estimatedTotalTime: string
  createdAt: string
}

export interface TipCategory {
  name: string
  description: string
  icon: string
}

export interface PreparationProgress {
  userId: string
  totalTips: number
  completedTips: number
  inProgressTips: number
  notStartedTips: number
  completionPercentage: number
  estimatedTimeRemaining: string
  focusAreaProgress: Record<string, { completed: number; total: number }>
  recentActivity: Array<{
    tipId: string
    title: string
    completedAt: string
    timeSpent: string
  }>
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}
