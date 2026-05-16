import { Link } from 'react-router-dom'
import { Brain, Upload, BarChart3, Video, ArrowRight, Sparkles, Target, Zap } from 'lucide-react'

export function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-primary text-white p-4 rounded-full">
              <Brain className="h-12 w-12" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            AI Interview Assistant
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Transform your interview preparation with AI-powered analysis, personalized questions, and real-time feedback
          </p>
          <Link
            to="/upload"
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-full text-white bg-primary hover:bg-primary/90 transition-colors"
          >
            Get Started
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="bg-blue-100 text-blue-600 p-3 rounded-lg inline-block mb-4">
              <Upload className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Smart Resume Analysis</h3>
            <p className="text-gray-600">
              Upload your resume and job description for AI-powered skill analysis and matching
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="bg-green-100 text-green-600 p-3 rounded-lg inline-block mb-4">
              <Target className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Personalized Questions</h3>
            <p className="text-gray-600">
              Generate tailored HR, technical, and behavioral questions based on your profile
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="bg-purple-100 text-purple-600 p-3 rounded-lg inline-block mb-4">
              <Video className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Mock Interviews</h3>
            <p className="text-gray-600">
              Practice with AI-powered interviews and receive instant feedback on your answers
            </p>
          </div>
        </div>

        <div className="mt-20 bg-white rounded-xl shadow-sm border p-8">
          <div className="text-center mb-8">
            <div className="bg-yellow-100 text-yellow-600 p-3 rounded-lg inline-block mb-4">
              <Sparkles className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">How It Works</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-3 font-semibold">
                1
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Upload Documents</h4>
              <p className="text-sm text-gray-600">Upload your resume and job description</p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-3 font-semibold">
                2
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">AI Analysis</h4>
              <p className="text-sm text-gray-600">Get skill analysis and job matching</p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-3 font-semibold">
                3
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Practice Interview</h4>
              <p className="text-sm text-gray-600">Answer AI-generated questions</p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-3 font-semibold">
                4
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Get Feedback</h4>
              <p className="text-sm text-gray-600">Receive detailed analysis and improvement tips</p>
            </div>
          </div>
        </div>

        <div className="mt-20 text-center">
          <div className="bg-gradient-to-r from-primary to-purple-600 text-white p-8 rounded-xl">
            <Zap className="h-12 w-12 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4">Ready to Ace Your Interview?</h2>
            <p className="text-lg mb-6 opacity-90">
              Join thousands of job seekers who've improved their interview skills with AI
            </p>
            <Link
              to="/upload"
              className="inline-flex items-center px-6 py-3 bg-white text-primary font-medium rounded-full hover:bg-gray-50 transition-colors"
            >
              Start Your Journey
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
