import PyPDF2
import docx
from typing import List
import re

def extract_text_from_pdf(file_path: str) -> str:
    """Extract text from PDF file"""
    text = ""
    with open(file_path, 'rb') as file:
        reader = PyPDF2.PdfReader(file)
        for page in reader.pages:
            text += page.extract_text()
    return text

def extract_text_from_docx(file_path: str) -> str:
    """Extract text from DOCX file"""
    doc = docx.Document(file_path)
    text = ""
    for paragraph in doc.paragraphs:
        text += paragraph.text + "\n"
    return text

def extract_text_from_txt(file_path: str) -> str:
    """Extract text from TXT file"""
    with open(file_path, 'r', encoding='utf-8') as file:
        return file.read()

def extract_skills(text: str) -> List[str]:
    """Extract skills from text using common patterns"""
    # Common technical skills
    technical_skills = [
        'python', 'java', 'javascript', 'react', 'node.js', 'sql', 'mongodb',
        'aws', 'docker', 'kubernetes', 'git', 'ci/cd', 'machine learning',
        'data analysis', 'tensorflow', 'pytorch', 'html', 'css', 'angular',
        'vue.js', 'django', 'flask', 'postgresql', 'mysql', 'redis',
        'elasticsearch', 'kafka', 'graphql', 'rest api', 'microservices'
    ]
    
    # Common soft skills
    soft_skills = [
        'leadership', 'communication', 'teamwork', 'problem solving',
        'project management', 'time management', 'critical thinking',
        'collaboration', 'adaptability', 'creativity', 'analytical skills'
    ]
    
    all_skills = technical_skills + soft_skills
    found_skills = []
    
    text_lower = text.lower()
    for skill in all_skills:
        if skill in text_lower:
            found_skills.append(skill.title())
    
    return list(set(found_skills))

def extract_experience(text: str) -> List[str]:
    """Extract experience information from text"""
    experience_patterns = [
        r'(\d+)\s*(?:years?|yrs?)\s*(?:of\s*)?(?:experience|exp)',
        r'worked\s+as\s+([^.]+)',
        r'position:\s*([^.]+)',
        r'role:\s*([^.]+)',
    ]
    
    experiences = []
    for pattern in experience_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        experiences.extend(matches)
    
    return experiences[:5]  # Return top 5 experiences

def extract_education(text: str) -> List[str]:
    """Extract education information from text"""
    education_patterns = [
        r'(bachelor|master|phd|b\.s\.|m\.s\.|b\.a\.|m\.a\.|degree)',
        r'university\s+of\s+([^\n]+)',
        r'college\s+of\s+([^\n]+)',
        r'graduated\s+from\s+([^\n]+)',
    ]
    
    education = []
    for pattern in education_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        education.extend(matches)
    
    return education[:3]  # Return top 3 education entries

def extract_requirements(text: str) -> List[str]:
    """Extract job requirements from text"""
    requirement_patterns = [
        r'requirements?:\s*([^\n]+)',
        r'qualifications?:\s*([^\n]+)',
        r'skills?:\s*([^\n]+)',
        r'experience:\s*([^\n]+)',
    ]
    
    requirements = []
    for pattern in requirement_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        requirements.extend(matches)
    
    return requirements[:10]  # Return top 10 requirements

def extract_responsibilities(text: str) -> List[str]:
    """Extract job responsibilities from text"""
    responsibility_patterns = [
        r'responsibilities?:\s*([^\n]+)',
        r'duties?:\s*([^\n]+)',
        r'you\s+will\s*([^\n]+)',
        r'role\s+includes\s*([^\n]+)',
    ]
    
    responsibilities = []
    for pattern in responsibility_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        responsibilities.extend(matches)
    
    return responsibilities[:10]  # Return top 10 responsibilities

def extract_qualifications(text: str) -> List[str]:
    """Extract job qualifications from text"""
    qualification_patterns = [
        r'(bachelor|master|phd|degree)',
        r'(\d+)\s*(?:\+?\s*)?(?:years?|yrs?)\s*(?:of\s*)?(?:experience|exp)',
        r'knowledge\s+of\s+([^\n]+)',
        r'familiar\s+with\s+([^\n]+)',
    ]
    
    qualifications = []
    for pattern in qualification_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        qualifications.extend(matches)
    
    return qualifications[:10]  # Return top 10 qualifications
