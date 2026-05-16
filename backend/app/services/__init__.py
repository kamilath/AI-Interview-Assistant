import requests
from typing import List, Dict, Any
from app.models import InterviewQuestion, QuestionType, Difficulty
import json

class AIService:
    def __init__(self):
        self.ollama_url = "http://localhost:11434/api/generate"
        self.model = "llama2"  # Default model, can be changed
    
    def generate_questions(self, resume_text: str, job_description_text: str) -> List[InterviewQuestion]:
        """Generate interview questions based on resume and job description"""
        
        prompt = f"""
        Based on the following resume and job description, generate 10 interview questions.
        Mix of HR, technical, and behavioral questions. Include difficulty levels.
        
        Resume:
        {resume_text[:2000]}
        
        Job Description:
        {job_description_text[:2000]}
        
        Generate questions in the following JSON format:
        [
            {{
                "type": "hr|technical|behavioral",
                "question": "question text",
                "category": "category name",
                "difficulty": "easy|medium|hard",
                "suggested_answer": "brief suggested answer"
            }}
        ]
        
        Ensure the questions are relevant to the job requirements and the candidate's background.
        """
        
        try:
            response = requests.post(
                self.ollama_url,
                json={
                    "model": self.model,
                    "prompt": prompt,
                    "stream": False
                }
            )
            
            if response.status_code == 200:
                result = response.json()
                questions_text = result.get("response", "")
                
                try:
                    questions_data = json.loads(questions_text)
                    questions = []
                    
                    for i, q_data in enumerate(questions_data):
                        question = InterviewQuestion(
                            id=f"q_{i+1}",
                            type=QuestionType(q_data.get("type", "hr")),
                            question=q_data.get("question", ""),
                            category=q_data.get("category", "General"),
                            difficulty=Difficulty(q_data.get("difficulty", "medium")),
                            suggested_answer=q_data.get("suggested_answer")
                        )
                        questions.append(question)
                    
                    return questions
                    
                except json.JSONDecodeError:
                    # Fallback: create questions from text response
                    return self._create_fallback_questions(resume_text, job_description_text)
            else:
                return self._create_fallback_questions(resume_text, job_description_text)
        
        except Exception as e:
            print(f"Error generating questions: {e}")
            return self._create_fallback_questions(resume_text, job_description_text)
    
    def _create_fallback_questions(self, resume_text: str, job_description_text: str) -> List[InterviewQuestion]:
        """Create fallback questions if AI generation fails"""
        
        fallback_questions = [
            InterviewQuestion(
                id="q_1",
                type=QuestionType.HR,
                question="Tell me about yourself and your background.",
                category="Introduction",
                difficulty=Difficulty.EASY,
                suggested_answer="Provide a brief overview of your professional background, highlighting relevant experience."
            ),
            InterviewQuestion(
                id="q_2",
                type=QuestionType.HR,
                question="Why are you interested in this position?",
                category="Motivation",
                difficulty=Difficulty.EASY,
                suggested_answer="Explain your interest in the role and how it aligns with your career goals."
            ),
            InterviewQuestion(
                id="q_3",
                type=QuestionType.TECHNICAL,
                question="What technical skills do you consider your strongest?",
                category="Technical Skills",
                difficulty=Difficulty.MEDIUM,
                suggested_answer="Highlight your key technical skills and provide examples of how you've used them."
            ),
            InterviewQuestion(
                id="q_4",
                type=QuestionType.BEHAVIORAL,
                question="Describe a challenging situation you faced at work and how you handled it.",
                category="Problem Solving",
                difficulty=Difficulty.MEDIUM,
                suggested_answer="Use the STAR method to describe the situation, task, action, and result."
            ),
            InterviewQuestion(
                id="q_5",
                type=QuestionType.TECHNICAL,
                question="How do you stay updated with the latest technology trends?",
                category="Learning",
                difficulty=Difficulty.EASY,
                suggested_answer="Mention blogs, courses, conferences, or other learning methods you use."
            )
        ]
        
        return fallback_questions
    
    def analyze_answer(self, question: InterviewQuestion, answer: str) -> Dict[str, Any]:
        """Analyze an interview answer and provide feedback"""
        
        prompt = f"""
        Analyze the following interview answer and provide feedback.
        
        Question: {question.question}
        Answer: {answer}
        
        Provide feedback in the following JSON format:
        {{
            "score": 0.0-1.0,
            "feedback": "detailed feedback",
            "strengths": ["strength1", "strength2"],
            "improvements": ["improvement1", "improvement2"]
        }}
        
        Consider relevance, clarity, completeness, and communication skills.
        """
        
        try:
            response = requests.post(
                self.ollama_url,
                json={
                    "model": self.model,
                    "prompt": prompt,
                    "stream": False
                }
            )
            
            if response.status_code == 200:
                result = response.json()
                feedback_text = result.get("response", "")
                
                try:
                    feedback_data = json.loads(feedback_text)
                    return feedback_data
                except json.JSONDecodeError:
                    return self._create_fallback_feedback(answer)
            else:
                return self._create_fallback_feedback(answer)
        
        except Exception as e:
            print(f"Error analyzing answer: {e}")
            return self._create_fallback_feedback(answer)
    
    def _create_fallback_feedback(self, answer: str) -> Dict[str, Any]:
        """Create fallback feedback if AI analysis fails"""
        
        answer_length = len(answer.split())
        
        # Basic scoring based on answer length
        if answer_length < 10:
            score = 0.3
            feedback = "Your answer is too brief. Try to provide more detail and examples."
        elif answer_length < 30:
            score = 0.6
            feedback = "Good start, but consider adding more specific examples or details."
        else:
            score = 0.8
            feedback = "Well-structured answer with good detail."
        
        return {
            "score": score,
            "feedback": feedback,
            "strengths": ["Clear communication"] if answer_length > 20 else [],
            "improvements": ["Add more specific examples"] if answer_length < 30 else []
        }
    
    def analyze_resume_job_match(self, resume_text: str, job_description_text: str) -> Dict[str, Any]:
        """Analyze how well a resume matches a job description"""
        
        prompt = f"""
        Analyze the match between the following resume and job description.
        
        Resume:
        {resume_text[:2000]}
        
        Job Description:
        {job_description_text[:2000]}
        
        Provide analysis in the following JSON format:
        {{
            "skill_match": 0.0-1.0,
            "missing_skills": ["skill1", "skill2"],
            "strong_matches": ["skill1", "skill2"],
            "recommendations": ["recommendation1", "recommendation2"]
        }}
        
        Focus on skills, experience, and qualifications alignment.
        """
        
        try:
            response = requests.post(
                self.ollama_url,
                json={
                    "model": self.model,
                    "prompt": prompt,
                    "stream": False
                }
            )
            
            if response.status_code == 200:
                result = response.json()
                analysis_text = result.get("response", "")
                
                try:
                    analysis_data = json.loads(analysis_text)
                    return analysis_data
                except json.JSONDecodeError:
                    return self._create_fallback_analysis(resume_text, job_description_text)
            else:
                return self._create_fallback_analysis(resume_text, job_description_text)
        
        except Exception as e:
            print(f"Error analyzing match: {e}")
            return self._create_fallback_analysis(resume_text, job_description_text)
    
    def _create_fallback_analysis(self, resume_text: str, job_description_text: str) -> Dict[str, Any]:
        """Create fallback analysis if AI analysis fails"""
        
        # Simple keyword-based matching as fallback
        common_tech_skills = ["python", "java", "javascript", "react", "node.js", "sql", "aws", "docker"]
        
        resume_skills = [skill for skill in common_tech_skills if skill.lower() in resume_text.lower()]
        job_skills = [skill for skill in common_tech_skills if skill.lower() in job_description_text.lower()]
        
        matching_skills = list(set(resume_skills) & set(job_skills))
        missing_skills = list(set(job_skills) - set(resume_skills))
        
        skill_match = len(matching_skills) / len(job_skills) if job_skills else 0.5
        
        return {
            "skill_match": skill_match,
            "missing_skills": missing_skills,
            "strong_matches": matching_skills,
            "recommendations": [
                "Highlight your relevant experience in your resume",
                "Consider learning the missing skills",
                "Tailor your resume to the job description"
            ]
        }
