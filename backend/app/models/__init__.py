from pydantic import BaseModel
from typing import List, Optional, Dict
from datetime import datetime
import uuid
from enum import Enum

class DocumentType(str, Enum):
    RESUME = "resume"
    JOB_DESCRIPTION = "job_description"

class QuestionType(str, Enum):
    HR = "hr"
    TECHNICAL = "technical"
    BEHAVIORAL = "behavioral"

class Difficulty(str, Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"

class Document(BaseModel):
    id: str
    file_name: str
    content: str
    uploaded_at: datetime
    document_type: DocumentType

class Resume(Document):
    skills: List[str] = []
    experience: List[str] = []
    education: List[str] = []

class JobDescription(Document):
    requirements: List[str] = []
    responsibilities: List[str] = []
    qualifications: List[str] = []

class AnalysisResult(BaseModel):
    skill_match: float
    missing_skills: List[str]
    strong_matches: List[str]
    recommendations: List[str]

class InterviewQuestion(BaseModel):
    id: str
    type: QuestionType
    question: str
    category: str
    difficulty: Difficulty
    suggested_answer: Optional[str] = None

class InterviewAnswer(BaseModel):
    question_id: str
    answer: str
    score: float
    feedback: str
    strengths: List[str]
    improvements: List[str]

class MockInterview(BaseModel):
    id: str
    questions: List[InterviewQuestion]
    current_question_index: int
    answers: List[InterviewAnswer]
    started_at: datetime
    completed_at: Optional[datetime] = None

class InterviewResult(BaseModel):
    overall_score: float
    category_scores: Dict[str, float]
    weak_areas: List[str]
    strong_areas: List[str]
    recommendations: List[str]
    communication_score: float
    confidence_score: float

class InterviewSession(BaseModel):
    id: str
    resume_id: str
    job_description_id: str
    interview_id: str
    created_at: datetime
    completed_at: Optional[datetime] = None
    overall_score: Optional[float] = None
    status: str  # "in_progress", "completed", "abandoned"

class ProgressStats(BaseModel):
    total_interviews: int
    completed_interviews: int
    average_score: float
    best_score: float
    worst_score: float
    improvement_trend: str  # "improving", "declining", "stable"
    category_averages: Dict[str, float]
    recent_sessions: List[InterviewSession]

class PreparationTip(BaseModel):
    id: str
    title: str
    description: str
    category: str  # "general", "technical", "behavioral", "hr", "communication"
    priority: str  # "high", "medium", "low"
    difficulty_level: str  # "beginner", "intermediate", "advanced"
    estimated_time: str  # "5-10 min", "10-20 min", "20-30 min"
    action_items: List[str]
    resources: List[str]  # Links or references to helpful materials

class PersonalizedPreparationPlan(BaseModel):
    user_id: str
    tips: List[PreparationTip]
    focus_areas: List[str]  # Areas that need most attention
    recommended_practice_order: List[str]  # Suggested order of practice
    estimated_total_time: str
    created_at: datetime

class ApiResponse(BaseModel):
    success: bool
    data: Optional[dict] = None
    error: Optional[str] = None
    message: Optional[str] = None
