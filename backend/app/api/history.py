from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from datetime import datetime
import uuid

from app.models import ApiResponse, InterviewSession, ProgressStats
from app.storage import get_all_interview_sessions, store_interview_session, get_interview_session
from app.storage import interviews, interview_results

router = APIRouter()

@router.post("/session", response_model=ApiResponse)
async def create_interview_session(resume_id: str, job_description_id: str):
    """Create a new interview session for tracking"""
    
    try:
        # Create interview session
        session = InterviewSession(
            id=str(uuid.uuid4()),
            resume_id=resume_id,
            job_description_id=job_description_id,
            interview_id="",  # Will be set when interview starts
            created_at=datetime.now(),
            status="in_progress"
        )
        
        # Store session
        store_interview_session(session)
        
        return ApiResponse(
            success=True,
            data={
                "sessionId": session.id,
                "createdAt": session.created_at.isoformat(),
                "status": session.status
            },
            message="Interview session created successfully"
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error creating interview session: {str(e)}"
        )

@router.put("/session/{session_id}/interview", response_model=ApiResponse)
async def link_interview_to_session(session_id: str, interview_id: str):
    """Link an interview to a session"""
    
    session = get_interview_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    # Update session with interview ID
    session.interview_id = interview_id
    store_interview_session(session)
    
    return ApiResponse(
        success=True,
        data={"sessionId": session_id, "interviewId": interview_id},
        message="Interview linked to session successfully"
    )

@router.put("/session/{session_id}/complete", response_model=ApiResponse)
async def complete_interview_session(session_id: str, overall_score: float):
    """Mark an interview session as completed"""
    
    session = get_interview_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    # Update session
    session.completed_at = datetime.now()
    session.overall_score = overall_score
    session.status = "completed"
    store_interview_session(session)
    
    return ApiResponse(
        success=True,
        data={
            "sessionId": session_id,
            "completedAt": session.completed_at.isoformat(),
            "overallScore": overall_score,
            "status": session.status
        },
        message="Interview session completed successfully"
    )

@router.get("/sessions", response_model=ApiResponse)
async def get_interview_history():
    """Get all interview sessions"""
    
    try:
        sessions = get_all_interview_sessions()
        
        # Sort by creation date (newest first)
        sessions.sort(key=lambda x: x.created_at, reverse=True)
        
        # Convert to camelCase for frontend
        session_data = []
        for session in sessions:
            session_data.append({
                "id": session.id,
                "resumeId": session.resume_id,
                "jobDescriptionId": session.job_description_id,
                "interviewId": session.interview_id,
                "createdAt": session.created_at.isoformat(),
                "completedAt": session.completed_at.isoformat() if session.completed_at else None,
                "overallScore": session.overall_score,
                "status": session.status
            })
        
        return ApiResponse(
            success=True,
            data={"sessions": session_data},
            message="Interview history retrieved successfully"
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error retrieving interview history: {str(e)}"
        )

@router.get("/progress", response_model=ApiResponse)
async def get_progress_stats():
    """Get progress statistics and analytics"""
    
    try:
        sessions = get_all_interview_sessions()
        
        # Calculate basic stats
        total_interviews = len(sessions)
        completed_sessions = [s for s in sessions if s.status == "completed"]
        completed_interviews = len(completed_sessions)
        
        if completed_interviews == 0:
            # No completed interviews yet
            stats = ProgressStats(
                total_interviews=total_interviews,
                completed_interviews=0,
                average_score=0.0,
                best_score=0.0,
                worst_score=0.0,
                improvement_trend="stable",
                category_averages={"hr": 0.0, "technical": 0.0, "behavioral": 0.0},
                recent_sessions=[]
            )
        else:
            # Calculate scores
            scores = [s.overall_score for s in completed_sessions if s.overall_score is not None]
            average_score = sum(scores) / len(scores) if scores else 0.0
            best_score = max(scores) if scores else 0.0
            worst_score = min(scores) if scores else 0.0
            
            # Calculate improvement trend
            if len(scores) >= 2:
                recent_avg = sum(scores[-3:]) / min(3, len(scores))
                earlier_avg = sum(scores[:-3]) / max(1, len(scores) - 3)
                if recent_avg > earlier_avg + 5:
                    improvement_trend = "improving"
                elif recent_avg < earlier_avg - 5:
                    improvement_trend = "declining"
                else:
                    improvement_trend = "stable"
            else:
                improvement_trend = "stable"
            
            # Calculate category averages
            category_scores = {"hr": [], "technical": [], "behavioral": []}
            for session in completed_sessions:
                if session.interview_id and session.interview_id in interview_results:
                    result = interview_results[session.interview_id]
                    for category, score in result.category_scores.items():
                        category_scores[category].append(score)
            
            category_averages = {}
            for category, scores_list in category_scores.items():
                category_averages[category] = sum(scores_list) / len(scores_list) if scores_list else 0.0
            
            # Get recent sessions (last 5)
            recent_sessions = sorted(completed_sessions, key=lambda x: x.created_at, reverse=True)[:5]
            
            stats = ProgressStats(
                total_interviews=total_interviews,
                completed_interviews=completed_interviews,
                average_score=average_score,
                best_score=best_score,
                worst_score=worst_score,
                improvement_trend=improvement_trend,
                category_averages=category_averages,
                recent_sessions=recent_sessions
            )
        
        # Convert to camelCase for frontend
        stats_data = {
            "totalInterviews": stats.total_interviews,
            "completedInterviews": stats.completed_interviews,
            "averageScore": stats.average_score,
            "bestScore": stats.best_score,
            "worstScore": stats.worst_score,
            "improvementTrend": stats.improvement_trend,
            "categoryAverages": stats.category_averages,
            "recentSessions": [
                {
                    "id": s.id,
                    "resumeId": s.resume_id,
                    "jobDescriptionId": s.job_description_id,
                    "interviewId": s.interview_id,
                    "createdAt": s.created_at.isoformat(),
                    "completedAt": s.completed_at.isoformat() if s.completed_at else None,
                    "overallScore": s.overall_score,
                    "status": s.status
                }
                for s in stats.recent_sessions
            ]
        }
        
        return ApiResponse(
            success=True,
            data=stats_data,
            message="Progress statistics retrieved successfully"
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error retrieving progress statistics: {str(e)}"
        )

@router.get("/session/{session_id}", response_model=ApiResponse)
async def get_session_details(session_id: str):
    """Get detailed information about a specific session"""
    
    session = get_interview_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    # Get interview results if available
    interview_result = None
    if session.interview_id and session.interview_id in interview_results:
        result = interview_results[session.interview_id]
        interview_result = {
            "overallScore": result.overall_score,
            "categoryScores": result.category_scores,
            "weakAreas": result.weak_areas,
            "strongAreas": result.strong_areas,
            "recommendations": result.recommendations,
            "communicationScore": result.communication_score,
            "confidenceScore": result.confidence_score
        }
    
    session_data = {
        "id": session.id,
        "resumeId": session.resume_id,
        "jobDescriptionId": session.job_description_id,
        "interviewId": session.interview_id,
        "createdAt": session.created_at.isoformat(),
        "completedAt": session.completed_at.isoformat() if session.completed_at else None,
        "overallScore": session.overall_score,
        "status": session.status,
        "interviewResult": interview_result
    }
    
    return ApiResponse(
        success=True,
        data=session_data,
        message="Session details retrieved successfully"
    )
