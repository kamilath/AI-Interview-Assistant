from fastapi import APIRouter, HTTPException, UploadFile, File
from pydantic import BaseModel
from typing import List, Dict, Any
from datetime import datetime
import uuid
from app.models import ApiResponse, InterviewQuestion, MockInterview, InterviewAnswer, InterviewResult, QuestionType, Difficulty
from app.services import AIService
from app.storage import get_resume, get_job_description

router = APIRouter()

# In-memory storage (in production, use a database)
interviews = {}
interview_results = {}

class GenerateQuestionsRequest(BaseModel):
    resumeId: str
    jobDescriptionId: str

class StartInterviewRequest(BaseModel):
    questions: List[Dict[str, Any]]

class SubmitAnswerRequest(BaseModel):
    interviewId: str
    questionId: str
    answer: str

@router.post("/generate-questions", response_model=ApiResponse)
async def generate_questions(request: GenerateQuestionsRequest):
    """Generate interview questions based on resume and job description"""
    
    # Validate that both documents exist
    resume = get_resume(request.resumeId)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    job_desc = get_job_description(request.jobDescriptionId)
    if not job_desc:
        raise HTTPException(status_code=404, detail="Job description not found")
    
    try:
        # Use AI service to generate questions
        ai_service = AIService()
        questions = ai_service.generate_questions(resume.content, job_desc.content)
        
        # Ensure questions is not None
        if questions is None:
            questions = []
        
        return ApiResponse(
            success=True,
            data={
                "questions": [
                    {
                        "id": question.id,
                        "type": question.type.value,
                        "question": question.question,
                        "category": question.category,
                        "difficulty": question.difficulty.value,
                        "suggestedAnswer": question.suggested_answer
                    }
                    for question in questions
                ]
            },
            message="Questions generated successfully"
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error generating questions: {str(e)}"
        )

@router.post("/start", response_model=ApiResponse)
async def start_interview(request: StartInterviewRequest):
    """Start a mock interview session"""
    
    try:
        # Convert question dictionaries to InterviewQuestion objects
        questions = []
        for q_data in request.questions:
            question = InterviewQuestion(
                id=q_data.get("id", str(uuid.uuid4())),
                type=QuestionType(q_data.get("type", "hr")),
                question=q_data.get("question", ""),
                category=q_data.get("category", "General"),
                difficulty=Difficulty(q_data.get("difficulty", "medium")),
                suggested_answer=q_data.get("suggested_answer")
            )
            questions.append(question)
        
        # Create mock interview
        interview = MockInterview(
            id=str(uuid.uuid4()),
            questions=questions,
            current_question_index=0,
            answers=[],
            started_at=datetime.now()
        )
        
        # Store interview
        interviews[interview.id] = interview
        
        return ApiResponse(
            success=True,
            data={
                "id": interview.id,
                "questions": [
                    {
                        "id": q.id,
                        "type": q.type.value,
                        "question": q.question,
                        "category": q.category,
                        "difficulty": q.difficulty.value,
                        "suggestedAnswer": q.suggested_answer
                    }
                    for q in interview.questions
                ],
                "currentQuestionIndex": interview.current_question_index,
                "answers": interview.answers,
                "startedAt": interview.started_at.isoformat(),
                "completedAt": interview.completed_at.isoformat() if interview.completed_at else None
            },
            message="Interview started successfully"
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error starting interview: {str(e)}"
        )

@router.post("/answer", response_model=ApiResponse)
async def submit_answer(request: SubmitAnswerRequest):
    """Submit an answer for a question in the interview"""
    
    if request.interviewId not in interviews:
        raise HTTPException(status_code=404, detail="Interview not found")
    
    interview = interviews[request.interviewId]
    
    # Find the question
    question = None
    for q in interview.questions:
        if q.id == request.questionId:
            question = q
            break
    
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")
    
    try:
        # Use AI service to analyze the answer
        ai_service = AIService()
        feedback_data = ai_service.analyze_answer(question, request.answer)
        
        # Create interview answer
        answer = InterviewAnswer(
            question_id=request.questionId,
            answer=request.answer,
            score=feedback_data.get("score", 0.5) * 100,  # Convert to percentage
            feedback=feedback_data.get("feedback", ""),
            strengths=feedback_data.get("strengths", []),
            improvements=feedback_data.get("improvements", [])
        )
        
        # Add answer to interview
        interview.answers.append(answer)
        
        # Check if interview is complete
        if len(interview.answers) >= len(interview.questions):
            interview.completed_at = datetime.now()
        
        return ApiResponse(
            success=True,
            data=answer.dict(),
            message="Answer submitted successfully"
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error analyzing answer: {str(e)}"
        )

@router.get("/results/{interview_id}", response_model=ApiResponse)
async def get_interview_results(interview_id: str):
    """Get comprehensive interview results"""
    
    if interview_id not in interviews:
        raise HTTPException(status_code=404, detail="Interview not found")
    
    interview = interviews[interview_id]
    
    if not interview.completed_at:
        raise HTTPException(status_code=400, detail="Interview not completed yet")
    
    try:
        # Calculate overall scores
        if not interview.answers:
            raise HTTPException(status_code=400, detail="No answers found")
        
        # Calculate category scores
        category_scores = {"hr": 0, "technical": 0, "behavioral": 0}
        category_counts = {"hr": 0, "technical": 0, "behavioral": 0}
        
        overall_score = 0
        communication_score = 0
        confidence_score = 0
        
        for answer in interview.answers:
            # Find the question to get its type
            question = next((q for q in interview.questions if q.id == answer.question_id), None)
            if question:
                category = question.type.value
                category_scores[category] += answer.score
                category_counts[category] += 1
            
            overall_score += answer.score
            communication_score += min(answer.score + 10, 100)  # Add bonus for communication
            confidence_score += min(answer.score + 5, 100)  # Add bonus for confidence
        
        # Calculate averages
        overall_score = overall_score / len(interview.answers)
        communication_score = communication_score / len(interview.answers)
        confidence_score = confidence_score / len(interview.answers)
        
        for category in category_scores:
            if category_counts[category] > 0:
                category_scores[category] = category_scores[category] / category_counts[category]
            else:
                category_scores[category] = 0
        
        # Identify weak and strong areas
        all_feedback = []
        for answer in interview.answers:
            all_feedback.extend(answer.improvements)
        
        weak_areas = list(set(all_feedback))[:5]  # Top 5 areas for improvement
        
        strong_areas = []
        for answer in interview.answers:
            if answer.score >= 70:
                strong_areas.extend(answer.strengths)
        strong_areas = list(set(strong_areas))[:5]  # Top 5 strong areas
        
        # Generate recommendations
        recommendations = []
        if overall_score < 60:
            recommendations.append("Practice more interview questions to improve your performance")
        if category_scores["technical"] < 60:
            recommendations.append("Focus on strengthening your technical knowledge and problem-solving skills")
        if category_scores["behavioral"] < 60:
            recommendations.append("Work on your behavioral responses using the STAR method")
        if category_scores["hr"] < 60:
            recommendations.append("Prepare better answers for common HR questions")
        if communication_score < 70:
            recommendations.append("Work on your communication clarity and confidence")
        
        # Create interview result
        result = InterviewResult(
            overall_score=overall_score,
            category_scores=category_scores,
            weak_areas=weak_areas,
            strong_areas=strong_areas,
            recommendations=recommendations,
            communication_score=communication_score,
            confidence_score=confidence_score
        )
        
        # Store results
        interview_results[interview_id] = result
        
        return ApiResponse(
            success=True,
            data={
                "overallScore": result.overall_score,
                "categoryScores": result.category_scores,
                "weakAreas": result.weak_areas,
                "strongAreas": result.strong_areas,
                "recommendations": result.recommendations,
                "communicationScore": result.communication_score,
                "confidenceScore": result.confidence_score
            },
            message="Interview results generated successfully"
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error generating results: {str(e)}"
        )

@router.post("/transcribe", response_model=ApiResponse)
async def transcribe_audio(file: UploadFile = File(...)):
    """Transcribe audio file to text"""
    
    # Validate file type
    allowed_types = ["audio/wav", "audio/mp3", "audio/m4a", "audio/webm"]
    
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400, 
            detail="Invalid file type. Only WAV, MP3, M4A, and WebM files are allowed."
        )
    
    try:
        # For now, return a mock transcription
        # In production, integrate with OpenAI Whisper, Google Speech-to-Text, etc.
        file_size = 0
        content = await file.read()
        file_size = len(content)
        
        # Generate mock transcription based on file size
        if file_size > 50000:
            transcription = "Thank you for that question. Based on my experience, I believe my skills in this area are quite strong. I've worked on several projects where I had to handle similar challenges, and I've developed effective strategies for overcoming obstacles. I'm particularly proud of my ability to work well in teams and communicate complex ideas clearly."
        elif file_size > 20000:
            transcription = "I have experience in this area and I'm confident I can handle the responsibilities. I've worked with similar technologies and have a good understanding of the requirements."
        else:
            transcription = "I have relevant experience and I'm ready to take on this challenge."
        
        return ApiResponse(
            success=True,
            data={"transcription": transcription},
            message="Audio transcribed successfully"
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error transcribing audio: {str(e)}"
        )

@router.get("/weak-areas/{interview_id}", response_model=ApiResponse)
async def get_weak_areas(interview_id: str):
    """Get weak areas analysis for an interview"""
    
    if interview_id not in interview_results:
        raise HTTPException(status_code=404, detail="Interview results not found")
    
    result = interview_results[interview_id]
    
    return ApiResponse(
        success=True,
        data=result.weak_areas,
        message="Weak areas retrieved successfully"
    )
