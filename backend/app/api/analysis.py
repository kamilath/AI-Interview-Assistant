from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.models import ApiResponse, AnalysisResult
from app.services import AIService
from app.storage import get_resume, get_job_description

router = APIRouter()

# In-memory storage for analysis results (in production, use a database)
analysis_results = {}

class AnalysisRequest(BaseModel):
    resumeId: str
    jobDescriptionId: str

@router.post("/match", response_model=ApiResponse)
async def analyze_match(request: AnalysisRequest):
    """Analyze how well a resume matches a job description"""
    
    # Validate that both documents exist
    resume = get_resume(request.resumeId)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    job_desc = get_job_description(request.jobDescriptionId)
    if not job_desc:
        raise HTTPException(status_code=404, detail="Job description not found")
    
    try:
        # Use AI service to analyze match
        ai_service = AIService()
        analysis_data = ai_service.analyze_resume_job_match(
            resume.content, 
            job_desc.content
        )
        
        # Ensure analysis_data is not None
        if analysis_data is None:
            analysis_data = {}
        
        # Create analysis result
        analysis_result = AnalysisResult(
            skill_match=analysis_data.get("skill_match", 0.5) * 100,  # Convert to percentage
            missing_skills=analysis_data.get("missing_skills", []),
            strong_matches=analysis_data.get("strong_matches", []),
            recommendations=analysis_data.get("recommendations", [])
        )
        
        # Store analysis result
        analysis_key = f"{request.resumeId}_{request.jobDescriptionId}"
        analysis_results[analysis_key] = analysis_result
        
        return ApiResponse(
            success=True,
            data={
                "skillMatch": analysis_result.skill_match,
                "missingSkills": analysis_result.missing_skills,
                "strongMatches": analysis_result.strong_matches,
                "recommendations": analysis_result.recommendations
            },
            message="Analysis completed successfully"
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error during analysis: {str(e)}"
        )

@router.get("/results/{analysis_id}")
async def get_analysis_results(analysis_id: str):
    """Get analysis results by ID"""
    
    if analysis_id not in analysis_results:
        raise HTTPException(status_code=404, detail="Analysis results not found")
    
    return ApiResponse(
        success=True,
        data=analysis_results[analysis_id].dict()
    )
