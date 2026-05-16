# AI Interview Assistant

An intelligent interview preparation platform that analyzes resumes, compares them with job descriptions, and provides personalized interview coaching.

## Features

### 📄 **Document Processing**
- **Resume Analysis**: Extract and analyze skills from uploaded resumes
- **Job Matching**: Compare resume skills with job requirements
- **Skill Gap Analysis**: Identify missing skills for target positions

### 🤖 **AI-Powered Interview**
- **Question Generation**: Generate HR, Technical, and Behavioral interview questions
- **Mock Interviews**: Conduct AI-powered mock interviews with real-time scoring
- **Voice Recording**: Record and transcribe answers automatically
- **Real-time Feedback**: Get instant analysis of your responses

### 📊 **Progress Tracking**
- **Interview History**: Complete tracking of all interview sessions
- **Performance Analytics**: Visual charts and progress trends
- **Category Breakdown**: HR, Technical, and Behavioral performance metrics
- **Improvement Tracking**: Monitor your progress over time

### 🎯 **Personalized Coaching**
- **Weak Area Analysis**: Identify improvement areas and provide targeted feedback
- **Communication Coaching**: Help improve communication confidence
- **Score Analysis**: Detailed breakdown of interview performance
- **Actionable Recommendations**: Specific tips for improvement

### 🎤 **Advanced Features**
- **Speech-to-Text**: Automatic transcription of voice answers
- **Fallback System**: Works even without AI services
- **Multiple Question Types**: HR, Technical, and Behavioral questions
- **Real-time Scoring**: Instant feedback on interview performance

## Technology Stack (100% Free & Open-Source)

### Frontend
- **React** with TypeScript - MIT License
- **TailwindCSS** for styling - MIT License
- **Lucide React** for icons - ISC License
- **Shadcn/ui** for components - MIT License
- **React Router** for navigation - MIT License
- **Axios** for HTTP requests - MIT License

### Backend
- **FastAPI** (Python) - MIT License
- **Pydantic** for data validation - MIT License
- **Python-multipart** for file uploads - MIT License
- **Uvicorn** for ASGI server - BSD License
- **Requests** for HTTP requests - Apache 2.0 License

### AI Integration
- **Ollama** for local AI model inference - MIT License
- **LangChain** for AI orchestration - MIT License

### Development Tools
- **Node.js** - MIT License
- **Python** - PSF License
- **TypeScript** - Apache 2.0 License

## 💰 **Cost Breakdown: $0.00**

This entire application can be built and deployed with **zero cost**:
- ✅ All frameworks and libraries are free and open-source
- ✅ Ollama runs locally on your machine (no API costs)
- ✅ No paid services or subscriptions required
- ✅ All features work without any paid upgrades

## Project Structure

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
│   └── tailwind.config.js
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

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- Python (v3.9 or higher)
- Ollama installed and running

### Installation

1. Clone the repository
2. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   ```

3. Install backend dependencies:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

4. Start Ollama service:
   ```bash
   ollama serve
   ```

5. Pull required AI model:
   ```bash
   ollama pull llama2
   ```

### Running the Application

1. Start the backend:
   ```bash
   cd backend
   uvicorn main:app --reload
   ```

2. Start the frontend:
   ```bash
   cd frontend
   npm start
   ```

The application will be available at `http://localhost:3000`

## API Endpoints

- `POST /api/upload/resume` - Upload and analyze resume
- `POST /api/upload/job-description` - Upload job description
- `POST /api/analyze/match` - Compare resume with job description
- `POST /api/generate/questions` - Generate interview questions
- `POST /api/interview/start` - Start mock interview
- `POST /api/interview/answer` - Submit answer for scoring
- `GET /api/analysis/weak-areas` - Get weak area analysis

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.
