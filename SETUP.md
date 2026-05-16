# Setup Guide

## Prerequisites

Before running the AI Interview Assistant, make sure you have the following installed:

### Required Software
- **Node.js** (v18 or higher)
- **Python** (v3.9 or higher)
- **Ollama** (for local AI model inference)

### Optional Software
- **Git** (for version control)
- **VS Code** (recommended IDE)

## Installation Steps

### 1. Install Ollama and AI Model

First, install Ollama for your operating system:
- **Windows**: Download from https://ollama.ai/
- **macOS**: `brew install ollama`
- **Linux**: Follow instructions at https://ollama.ai/

Start Ollama service:
```bash
ollama serve
```

Pull the required AI model:
```bash
ollama pull llama2
```

### 2. Backend Setup

Navigate to the backend directory and install Python dependencies:

```bash
cd backend
pip install -r requirements.txt
```

### 3. Frontend Setup

Navigate to the frontend directory and install Node.js dependencies:

```bash
cd frontend
npm install
```

## Running the Application

### Step 1: Start Ollama Service
Make sure Ollama is running in the background:
```bash
ollama serve
```

### Step 2: Start the Backend
In a new terminal, navigate to the backend directory:
```bash
cd backend
python main.py
```
The backend will start on `http://localhost:8000`

### Step 3: Start the Frontend
In another terminal, navigate to the frontend directory:
```bash
cd frontend
npm run dev
```
The frontend will start on `http://localhost:3000`

## Application Features

### Core Functionality
- **Resume Upload**: Upload and analyze resumes (PDF, DOC, DOCX, TXT)
- **Job Description Upload**: Upload and process job descriptions
- **Skill Analysis**: AI-powered analysis of skills and requirements matching
- **Question Generation**: Generate personalized interview questions
- **Mock Interviews**: Conduct AI-powered mock interviews
- **Performance Analysis**: Get detailed feedback and improvement suggestions

### Interview Question Types
- **HR Questions**: General interview questions about background and motivation
- **Technical Questions**: Role-specific technical questions
- **Behavioral Questions**: Situational and behavioral assessment questions

### Analysis Features
- **Skill Matching**: Compare resume skills with job requirements
- **Weak Area Identification**: Identify areas needing improvement
- **Communication Scoring**: Evaluate communication skills
- **Confidence Assessment**: Measure confidence levels
- **Personalized Recommendations**: Get tailored improvement suggestions

## API Endpoints

### Upload Endpoints
- `POST /api/upload/resume` - Upload and process resume
- `POST /api/upload/job-description` - Upload and process job description

### Analysis Endpoints
- `POST /api/analyze/match` - Analyze resume-job match
- `GET /api/analyze/results/{analysis_id}` - Get analysis results

### Interview Endpoints
- `POST /api/interview/generate-questions` - Generate interview questions
- `POST /api/interview/start` - Start mock interview
- `POST /api/interview/answer` - Submit interview answer
- `GET /api/interview/results/{interview_id}` - Get interview results
- `GET /api/interview/weak-areas/{interview_id}` - Get weak areas analysis

## Troubleshooting

### Common Issues

#### 1. Ollama Connection Error
**Problem**: Backend cannot connect to Ollama
**Solution**: 
- Make sure Ollama is running: `ollama serve`
- Check if Ollama is accessible: `curl http://localhost:11434/api/version`
- Verify the model is installed: `ollama list`

#### 2. Frontend Build Errors
**Problem**: TypeScript errors during development
**Solution**:
- Install dependencies: `npm install`
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`

#### 3. Backend Import Errors
**Problem**: Python module import errors
**Solution**:
- Install requirements: `pip install -r requirements.txt`
- Check Python version: `python --version` (should be 3.9+)

#### 4. File Upload Issues
**Problem**: File upload fails
**Solution**:
- Check file size (max 10MB)
- Verify file format (PDF, DOC, DOCX, TXT)
- Check uploads directory permissions

#### 5. CORS Errors
**Problem**: Frontend cannot connect to backend
**Solution**:
- Make sure backend is running on port 8000
- Check CORS configuration in main.py

### Performance Tips

#### 1. Optimize AI Model Performance
- Use a smaller model for faster responses: `ollama pull llama2:7b`
- Increase Ollama memory allocation if available

#### 2. Backend Optimization
- Use a database instead of in-memory storage for production
- Implement caching for frequently accessed data
- Add rate limiting for API endpoints

#### 3. Frontend Optimization
- Enable code splitting for better performance
- Optimize bundle size with proper imports
- Implement lazy loading for components

## Development

### Project Structure
```
project/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Utility functions
│   ├── package.json
│   └── vite.config.ts
├── backend/                  # FastAPI backend
│   ├── app/
│   │   ├── api/            # API endpoints
│   │   ├── models/         # Data models
│   │   ├── services/       # Business logic
│   │   └── utils/          # Utility functions
│   ├── requirements.txt
│   └── main.py
└── README.md
```

### Environment Variables
Create a `.env` file in the backend directory:
```
OLLAMA_URL=http://localhost:11434/api/generate
OLLAMA_MODEL=llama2
DEBUG=true
```

### Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Production Deployment

### Backend Deployment
- Use a production server like Gunicorn
- Set up a reverse proxy with Nginx
- Configure environment variables
- Set up a proper database

### Frontend Deployment
- Build the production bundle: `npm run build`
- Deploy to a static hosting service
- Configure API endpoints for production

### Security Considerations
- Implement authentication and authorization
- Add input validation and sanitization
- Use HTTPS in production
- Implement rate limiting
- Add logging and monitoring

## Support

If you encounter any issues or have questions:

1. Check the troubleshooting section above
2. Verify all prerequisites are installed
3. Check the application logs for error messages
4. Ensure all services are running correctly

For additional support, refer to the documentation or create an issue in the project repository.
