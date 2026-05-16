import axios from 'axios'
import { Resume, JobDescription, AnalysisResult, InterviewQuestion, InterviewResult, MockInterview, InterviewAnswer, InterviewSession, ProgressStats, PreparationTip, PersonalizedPreparationPlan, TipCategory, PreparationProgress, ApiResponse } from '@/types'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const apiService = {
  async uploadResume(file: File): Promise<ApiResponse<Resume>> {
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await api.post('/api/upload/resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  async uploadJobDescription(file: File): Promise<ApiResponse<JobDescription>> {
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await api.post('/api/upload/job-description', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  async analyzeMatch(resumeId: string, jobDescriptionId: string): Promise<ApiResponse<AnalysisResult>> {
    const response = await api.post('/api/analyze/match', {
      resumeId,
      jobDescriptionId,
    })
    return response.data
  },

  async generateQuestions(resumeId: string, jobDescriptionId: string): Promise<ApiResponse<{questions: InterviewQuestion[]}>> {
    const response = await api.post('/api/interview/generate-questions', {
      resumeId,
      jobDescriptionId,
    })
    return response.data
  },

  async startInterview(questions: InterviewQuestion[]): Promise<ApiResponse<MockInterview>> {
    const response = await api.post('/api/interview/start', {
      questions,
    })
    return response.data
  },

  async submitAnswer(interviewId: string, questionId: string, answer: string): Promise<ApiResponse<any>> {
    const response = await api.post('/api/interview/answer', {
      interviewId,
      questionId,
      answer,
    })
    return response.data
  },

  async getAnalysisResults(interviewId: string): Promise<ApiResponse<InterviewResult>> {
    const response = await api.get(`/api/interview/results/${interviewId}`)
    return response.data
  },

  async getWeakAreas(interviewId: string): Promise<ApiResponse<string[]>> {
    const response = await api.get(`/api/interview/weak-areas/${interviewId}`)
    return response.data
  },

  // History and progress tracking APIs
  async createInterviewSession(resumeId: string, jobDescriptionId: string): Promise<ApiResponse<{ sessionId: string }>> {
    const response = await api.post('/api/history/session', null, {
      params: { resumeId, jobDescriptionId }
    })
    return response.data
  },

  async linkInterviewToSession(sessionId: string, interviewId: string): Promise<ApiResponse<any>> {
    const response = await api.put(`/api/history/session/${sessionId}/interview`, { interviewId })
    return response.data
  },

  async completeInterviewSession(sessionId: string, overallScore: number): Promise<ApiResponse<any>> {
    const response = await api.put(`/api/history/session/${sessionId}/complete`, { overallScore })
    return response.data
  },

  async getInterviewHistory(): Promise<ApiResponse<{ sessions: InterviewSession[] }>> {
    const response = await api.get('/api/history/sessions')
    return response.data
  },

  async getProgressStats(): Promise<ApiResponse<ProgressStats>> {
    const response = await api.get('/api/history/progress')
    return response.data
  },

  async getSessionDetails(sessionId: string): Promise<ApiResponse<InterviewSession>> {
    const response = await api.get(`/api/history/session/${sessionId}`)
    return response.data
  },

  // Preparation and tips APIs
  async getPersonalizedPlan(userId?: string): Promise<ApiResponse<PersonalizedPreparationPlan>> {
    const response = await api.get('/api/preparation/plan', {
      params: { userId: userId || 'default' }
    })
    return response.data
  },

  async getAllTips(category?: string, priority?: string): Promise<ApiResponse<{ tips: PreparationTip[] }>> {
    const response = await api.get('/api/preparation/tips', {
      params: { category, priority }
    })
    return response.data
  },

  async getTipCategories(): Promise<ApiResponse<{ categories: Record<string, TipCategory> }>> {
    const response = await api.get('/api/preparation/categories')
    return response.data
  },

  async markTipCompleted(tipId: string, userId?: string, notes?: string): Promise<ApiResponse<any>> {
    const response = await api.post(`/api/preparation/tip/${tipId}/complete`, { notes }, {
      params: { userId: userId || 'default' }
    })
    return response.data
  },

  async getPreparationProgress(userId?: string): Promise<ApiResponse<PreparationProgress>> {
    const response = await api.get(`/api/preparation/progress/${userId || 'default'}`)
    return response.data
  },
}

export default api
