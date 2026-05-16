# Shared storage module for in-memory data storage
# In-memory storage for resumes and job descriptions
resumes = {}
job_descriptions = {}
interview_sessions = {}
interviews = {}
interview_results = {}

def get_resume(resume_id: str):
    return resumes.get(resume_id)

def get_job_description(job_description_id: str):
    return job_descriptions.get(job_description_id)

def store_resume(resume):
    resumes[resume.id] = resume

def store_job_description(job_description):
    job_descriptions[job_description.id] = job_description

def get_interview_session(session_id: str):
    return interview_sessions.get(session_id)

def store_interview_session(session):
    interview_sessions[session.id] = session

def get_all_interview_sessions():
    return list(interview_sessions.values())

def get_all_resumes():
    """Get all resumes"""
    return resumes

def get_all_job_descriptions():
    """Get all job descriptions"""
    return job_descriptions
