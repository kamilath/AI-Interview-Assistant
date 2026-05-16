import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, Briefcase, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react'
import { apiService } from '@/services/api'
import { Resume, JobDescription } from '@/types'

export function UploadPage() {
  const navigate = useNavigate()
  const [resume, setResume] = useState<Resume | null>(null)
  const [jobDescription, setJobDescription] = useState<JobDescription | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    getRootProps: getResumeRootProps,
    getInputProps: getResumeInputProps,
    isDragActive: isResumeDragActive,
  } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
    onDrop: async (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        await handleFileUpload(acceptedFiles[0], 'resume')
      }
    },
  })

  const {
    getRootProps: getJobRootProps,
    getInputProps: getJobInputProps,
    isDragActive: isJobDragActive,
  } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
    onDrop: async (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        await handleFileUpload(acceptedFiles[0], 'job')
      }
    },
  })

  const handleFileUpload = async (file: File, type: 'resume' | 'job') => {
    setUploading(true)
    setError(null)

    try {
      if (type === 'resume') {
        const response = await apiService.uploadResume(file)
        if (response.success && response.data) {
          setResume(response.data)
        } else {
          setError(response.error || 'Failed to upload resume')
        }
      } else {
        const response = await apiService.uploadJobDescription(file)
        if (response.success && response.data) {
          setJobDescription(response.data)
        } else {
          setError(response.error || 'Failed to upload job description')
        }
      }
    } catch (err) {
      setError('Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  const handleAnalyze = () => {
    if (resume && jobDescription) {
      navigate('/analysis', { state: { resume, jobDescription } })
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Upload Your Documents</h1>
          <p className="text-lg text-gray-600">
            Upload your resume and job description to get started with AI-powered interview preparation
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
            <span className="text-red-700">{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center mb-4">
              <FileText className="h-6 w-6 text-blue-600 mr-2" />
              <h2 className="text-xl font-semibold text-gray-900">Resume</h2>
            </div>
            
            {resume ? (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                  <div>
                    <p className="font-medium text-green-800">{resume.fileName}</p>
                    <p className="text-sm text-green-600">
                      {resume.skills.length} skills extracted
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div
                {...getResumeRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  isResumeDragActive
                    ? 'border-blue-400 bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <input {...getResumeInputProps()} />
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">
                  {isResumeDragActive
                    ? 'Drop your resume here'
                    : 'Drag & drop your resume here'}
                </p>
                <p className="text-sm text-gray-500">or click to browse</p>
                <p className="text-xs text-gray-400 mt-2">
                  PDF, DOC, DOCX, TXT (max 10MB)
                </p>
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center mb-4">
              <Briefcase className="h-6 w-6 text-purple-600 mr-2" />
              <h2 className="text-xl font-semibold text-gray-900">Job Description</h2>
            </div>
            
            {jobDescription ? (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                  <div>
                    <p className="font-medium text-green-800">{jobDescription.fileName}</p>
                    <p className="text-sm text-green-600">
                      {jobDescription.requirements.length} requirements found
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div
                {...getJobRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  isJobDragActive
                    ? 'border-purple-400 bg-purple-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <input {...getJobInputProps()} />
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">
                  {isJobDragActive
                    ? 'Drop your job description here'
                    : 'Drag & drop your job description here'}
                </p>
                <p className="text-sm text-gray-500">or click to browse</p>
                <p className="text-xs text-gray-400 mt-2">
                  PDF, DOC, DOCX, TXT (max 10MB)
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="text-center">
          <button
            onClick={handleAnalyze}
            disabled={!resume || !jobDescription || uploading}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-full text-white bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {uploading ? 'Processing...' : 'Analyze & Continue'}
            <ArrowRight className="ml-2 h-5 w-5" />
          </button>
          <p className="text-sm text-gray-500 mt-2">
            Both files must be uploaded to continue
          </p>
        </div>
      </div>
    </div>
  )
}
