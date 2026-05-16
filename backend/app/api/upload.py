from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse
import os
import uuid
from datetime import datetime
import aiofiles
from app.models import Resume, JobDescription, DocumentType, ApiResponse
from app.utils import extract_text_from_pdf, extract_text_from_docx, extract_text_from_txt, extract_skills, extract_experience, extract_education, extract_requirements, extract_responsibilities, extract_qualifications
from app.storage import store_resume, store_job_description

router = APIRouter()

@router.post("/resume", response_model=ApiResponse)
async def upload_resume(file: UploadFile = File(...)):
    """Upload and process a resume file"""
    
    # Validate file type
    allowed_types = ["application/pdf", "application/msword", 
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document", 
                    "text/plain"]
    
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400, 
            detail="Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed."
        )
    
    # Generate unique filename
    file_id = str(uuid.uuid4())
    file_extension = file.filename.split('.')[-1]
    file_path = f"uploads/resume_{file_id}.{file_extension}"
    
    # Save file
    os.makedirs("uploads", exist_ok=True)
    async with aiofiles.open(file_path, 'wb') as f:
        content = await file.read()
        await f.write(content)
    
    # Extract text based on file type
    try:
        if file.content_type == "application/pdf":
            text = extract_text_from_pdf(file_path)
        elif file.content_type in ["application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]:
            text = extract_text_from_docx(file_path)
        else:  # text/plain
            text = extract_text_from_txt(file_path)
        
        # Extract information
        skills = extract_skills(text)
        experience = extract_experience(text)
        education = extract_education(text)
        
        # Create resume object
        resume = Resume(
            id=file_id,
            file_name=file.filename,
            content=text,
            uploaded_at=datetime.now(),
            document_type=DocumentType.RESUME,
            skills=skills,
            experience=experience,
            education=education
        )
        
        # Store in shared storage
        store_resume(resume)
        
        return ApiResponse(
            success=True,
            data=resume.dict(),
            message="Resume uploaded and processed successfully"
        )
        
    except Exception as e:
        # Clean up file if processing failed
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(
            status_code=500,
            detail=f"Error processing resume: {str(e)}"
        )

@router.post("/job-description", response_model=ApiResponse)
async def upload_job_description(file: UploadFile = File(...)):
    """Upload and process a job description file"""
    
    # Validate file type
    allowed_types = ["application/pdf", "application/msword", 
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document", 
                    "text/plain"]
    
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400, 
            detail="Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed."
        )
    
    # Generate unique filename
    file_id = str(uuid.uuid4())
    file_extension = file.filename.split('.')[-1]
    file_path = f"uploads/job_{file_id}.{file_extension}"
    
    # Save file
    os.makedirs("uploads", exist_ok=True)
    async with aiofiles.open(file_path, 'wb') as f:
        content = await file.read()
        await f.write(content)
    
    # Extract text based on file type
    try:
        if file.content_type == "application/pdf":
            text = extract_text_from_pdf(file_path)
        elif file.content_type in ["application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]:
            text = extract_text_from_docx(file_path)
        else:  # text/plain
            text = extract_text_from_txt(file_path)
        
        # Extract information
        requirements = extract_requirements(text)
        responsibilities = extract_responsibilities(text)
        qualifications = extract_qualifications(text)
        
        # Create job description object
        job_desc = JobDescription(
            id=file_id,
            file_name=file.filename,
            content=text,
            uploaded_at=datetime.now(),
            document_type=DocumentType.JOB_DESCRIPTION,
            requirements=requirements,
            responsibilities=responsibilities,
            qualifications=qualifications
        )
        
        # Store in shared storage
        store_job_description(job_desc)
        
        return ApiResponse(
            success=True,
            data=job_desc.dict(),
            message="Job description uploaded and processed successfully"
        )
        
    except Exception as e:
        # Clean up file if processing failed
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(
            status_code=500,
            detail=f"Error processing job description: {str(e)}"
        )

@router.get("/resume/{resume_id}")
async def get_resume(resume_id: str):
    """Get a previously uploaded resume"""
    if resume_id not in resumes:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    return ApiResponse(
        success=True,
        data=resumes[resume_id].dict()
    )

@router.get("/job-description/{job_id}")
async def get_job_description(job_id: str):
    """Get a previously uploaded job description"""
    if job_id not in job_descriptions:
        raise HTTPException(status_code=404, detail="Job description not found")
    
    return ApiResponse(
        success=True,
        data=job_descriptions[job_id].dict()
    )
