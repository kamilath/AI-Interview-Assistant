from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from datetime import datetime
import uuid

from app.models import ApiResponse, PreparationTip, PersonalizedPreparationPlan
from app.services.preparation import PreparationService

router = APIRouter()

@router.get("/plan", response_model=ApiResponse)
async def get_personalized_plan(user_id: str = "default"):
    """Generate a personalized interview preparation plan"""
    
    try:
        preparation_service = PreparationService()
        plan = preparation_service.generate_personalized_plan(user_id)
        
        # Convert to camelCase for frontend
        plan_data = {
            "userId": plan.user_id,
            "tips": [
                {
                    "id": tip.id,
                    "title": tip.title,
                    "description": tip.description,
                    "category": tip.category,
                    "priority": tip.priority,
                    "difficultyLevel": tip.difficulty_level,
                    "estimatedTime": tip.estimated_time,
                    "actionItems": tip.action_items,
                    "resources": tip.resources
                }
                for tip in plan.tips
            ],
            "focusAreas": plan.focus_areas,
            "recommendedPracticeOrder": plan.recommended_practice_order,
            "estimatedTotalTime": plan.estimated_total_time,
            "createdAt": plan.created_at.isoformat()
        }
        
        return ApiResponse(
            success=True,
            data=plan_data,
            message="Personalized preparation plan generated successfully"
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error generating preparation plan: {str(e)}"
        )

@router.get("/tips", response_model=ApiResponse)
async def get_all_tips(category: Optional[str] = None, priority: Optional[str] = None):
    """Get all available preparation tips with optional filtering"""
    
    try:
        preparation_service = PreparationService()
        all_tips = []
        
        # Get tips from database
        for cat, tips in preparation_service.tip_database.items():
            for tip in tips:
                # Apply filters
                if category and tip.category != category:
                    continue
                if priority and tip.priority != priority:
                    continue
                
                all_tips.append({
                    "id": tip.id,
                    "title": tip.title,
                    "description": tip.description,
                    "category": tip.category,
                    "priority": tip.priority,
                    "difficultyLevel": tip.difficulty_level,
                    "estimatedTime": tip.estimated_time,
                    "actionItems": tip.action_items,
                    "resources": tip.resources
                })
        
        return ApiResponse(
            success=True,
            data={"tips": all_tips},
            message=f"Retrieved {len(all_tips)} preparation tips"
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error retrieving preparation tips: {str(e)}"
        )

@router.get("/categories", response_model=ApiResponse)
async def get_tip_categories():
    """Get all available tip categories with descriptions"""
    
    try:
        categories = {
            "general": {
                "name": "General Interview Skills",
                "description": "Essential interview preparation applicable to all roles",
                "icon": "briefcase"
            },
            "technical": {
                "name": "Technical Skills",
                "description": "Technical interview preparation and problem-solving",
                "icon": "code"
            },
            "behavioral": {
                "name": "Behavioral Questions",
                "description": "STAR method and behavioral interview techniques",
                "icon": "users"
            },
            "communication": {
                "name": "Communication Skills",
                "description": "Verbal and non-verbal communication improvement",
                "icon": "message-circle"
            },
            "hr": {
                "name": "HR & Salary",
                "description": "HR questions and salary negotiation preparation",
                "icon": "dollar-sign"
            }
        }
        
        return ApiResponse(
            success=True,
            data={"categories": categories},
            message="Retrieved preparation tip categories"
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error retrieving categories: {str(e)}"
        )

@router.post("/tip/{tip_id}/complete", response_model=ApiResponse)
async def mark_tip_completed(tip_id: str, user_id: str = "default", notes: Optional[str] = None):
    """Mark a preparation tip as completed for a user"""
    
    try:
        # In a real implementation, this would save to a database
        # For now, we'll just return a success response
        
        completion_data = {
            "tipId": tip_id,
            "userId": user_id,
            "completedAt": datetime.now().isoformat(),
            "notes": notes
        }
        
        return ApiResponse(
            success=True,
            data=completion_data,
            message="Tip marked as completed successfully"
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error marking tip as completed: {str(e)}"
        )

@router.get("/progress/{user_id}", response_model=ApiResponse)
async def get_preparation_progress(user_id: str = "default"):
    """Get user's preparation progress and completion statistics"""
    
    try:
        # In a real implementation, this would query the database
        # For now, we'll return mock progress data
        
        progress_data = {
            "userId": user_id,
            "totalTips": 8,
            "completedTips": 3,
            "inProgressTips": 2,
            "notStartedTips": 3,
            "completionPercentage": 37.5,
            "estimatedTimeRemaining": "2.5 hours",
            "focusAreaProgress": {
                "general": {"completed": 2, "total": 2},
                "technical": {"completed": 1, "total": 2},
                "behavioral": {"completed": 0, "total": 2},
                "communication": {"completed": 0, "total": 2},
                "hr": {"completed": 0, "total": 1}
            },
            "recentActivity": [
                {
                    "tipId": str(uuid.uuid4()),
                    "title": "Research the Company Thoroughly",
                    "completedAt": "2024-01-15T10:30:00Z",
                    "timeSpent": "25 minutes"
                },
                {
                    "tipId": str(uuid.uuid4()),
                    "title": "Master the STAR Method",
                    "completedAt": "2024-01-14T14:15:00Z",
                    "timeSpent": "30 minutes"
                },
                {
                    "tipId": str(uuid.uuid4()),
                    "title": "Prepare Your 'Tell Me About Yourself' Answer",
                    "completedAt": "2024-01-13T09:45:00Z",
                    "timeSpent": "20 minutes"
                }
            ]
        }
        
        return ApiResponse(
            success=True,
            data=progress_data,
            message="Preparation progress retrieved successfully"
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error retrieving preparation progress: {str(e)}"
        )
