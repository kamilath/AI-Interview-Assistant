from typing import List, Dict, Any
from datetime import datetime
import uuid

from app.models import PreparationTip, PersonalizedPreparationPlan, InterviewSession, InterviewResult
from app.storage import get_all_interview_sessions, interview_results

class PreparationService:
    def __init__(self):
        self.tip_database = self._initialize_tip_database()
    
    def _initialize_tip_database(self) -> Dict[str, List[PreparationTip]]:
        """Initialize a comprehensive database of preparation tips"""
        return {
            "general": [
                PreparationTip(
                    id=str(uuid.uuid4()),
                    title="Research the Company Thoroughly",
                    description="Study the company's mission, values, recent news, and job requirements to show genuine interest.",
                    category="general",
                    priority="high",
                    difficulty_level="beginner",
                    estimated_time="20-30 min",
                    action_items=[
                        "Visit the company's website and 'About Us' page",
                        "Read recent press releases and news articles",
                        "Study the job description in detail",
                        "Research key executives and interviewers if possible"
                    ],
                    resources=[
                        "Company's official website",
                        "LinkedIn company page",
                        "Industry news websites"
                    ]
                ),
                PreparationTip(
                    id=str(uuid.uuid4()),
                    title="Prepare Your 'Tell Me About Yourself' Answer",
                    description="Craft a compelling 2-3 minute introduction that highlights your relevant experience.",
                    category="general",
                    priority="high",
                    difficulty_level="beginner",
                    estimated_time="15-20 min",
                    action_items=[
                        "Identify 3-5 key achievements relevant to the role",
                        "Practice your response until it sounds natural",
                        "Time yourself to keep it under 3 minutes",
                        "Record yourself and review for clarity and confidence"
                    ],
                    resources=[
                        "STAR method guidelines",
                        "Resume and job description"
                    ]
                ),
                PreparationTip(
                    id=str(uuid.uuid4()),
                    title="Prepare Questions to Ask the Interviewer",
                    description="Show your interest and engagement by preparing thoughtful questions about the role and company.",
                    category="general",
                    priority="medium",
                    difficulty_level="beginner",
                    estimated_time="10-15 min",
                    action_items=[
                        "Research company culture and values",
                        "Prepare questions about team structure and growth opportunities",
                        "Ask about challenges and success metrics for the role",
                        "Avoid questions about salary unless appropriate timing"
                    ],
                    resources=[
                        "Company career page",
                        "Industry salary benchmarks"
                    ]
                )
            ],
            "technical": [
                PreparationTip(
                    id=str(uuid.uuid4()),
                    title="Review Core Technical Concepts",
                    description="Refresh your knowledge of fundamental concepts relevant to the position.",
                    category="technical",
                    priority="high",
                    difficulty_level="intermediate",
                    estimated_time="30-45 min",
                    action_items=[
                        "Identify key technologies mentioned in job description",
                        "Review documentation and tutorials for each technology",
                        "Practice coding problems related to these technologies",
                        "Prepare examples of projects using these technologies"
                    ],
                    resources=[
                        "Official documentation",
                        "Online coding platforms",
                        "Technical blogs and tutorials"
                    ]
                ),
                PreparationTip(
                    id=str(uuid.uuid4()),
                    title="Practice Problem-Solving Out Loud",
                    description="Practice explaining your thought process while solving technical problems.",
                    category="technical",
                    priority="high",
                    difficulty_level="intermediate",
                    estimated_time="20-30 min",
                    action_items=[
                        "Choose 3-5 common technical problems",
                        "Practice solving them while explaining each step",
                        "Time yourself to simulate interview conditions",
                        "Record and review your explanations for clarity"
                    ],
                    resources=[
                        "LeetCode or similar platforms",
                        "Whiteboard or paper for practice",
                        "Recording device for self-review"
                    ]
                ),
                PreparationTip(
                    id=str(uuid.uuid4()),
                    title="Prepare System Design Examples",
                    description="Be ready to discuss system architecture and design decisions.",
                    category="technical",
                    priority="medium",
                    difficulty_level="advanced",
                    estimated_time="45-60 min",
                    action_items=[
                        "Study common system design patterns",
                        "Practice designing systems for specific requirements",
                        "Prepare to explain trade-offs and scalability considerations",
                        "Review past projects and their architectural decisions"
                    ],
                    resources=[
                        "System design interview guides",
                        "Architecture pattern documentation",
                        "Your past project documentation"
                    ]
                )
            ],
            "behavioral": [
                PreparationTip(
                    id=str(uuid.uuid4()),
                    title="Master the STAR Method",
                    description="Structure your behavioral answers using Situation, Task, Action, and Result.",
                    category="behavioral",
                    priority="high",
                    difficulty_level="beginner",
                    estimated_time="20-30 min",
                    action_items=[
                        "Identify 5-7 key experiences from your past",
                        "Structure each using the STAR format",
                        "Practice telling these stories concisely",
                        "Ensure each story highlights relevant skills"
                    ],
                    resources=[
                        "STAR method examples",
                        "Your resume and performance reviews"
                    ]
                ),
                PreparationTip(
                    id=str(uuid.uuid4()),
                    title="Prepare Stories for Common Behavioral Questions",
                    description="Have ready stories for questions about teamwork, leadership, and handling challenges.",
                    category="behavioral",
                    priority="high",
                    difficulty_level="intermediate",
                    estimated_time="25-35 min",
                    action_items=[
                        "List common behavioral questions for your industry",
                        "Match your experiences to each question type",
                        "Practice telling each story in 2-3 minutes",
                        "Focus on positive outcomes and lessons learned"
                    ],
                    resources=[
                        "Common behavioral interview questions list",
                        "Your past performance reviews"
                    ]
                ),
                PreparationTip(
                    id=str(uuid.uuid4()),
                    title="Practice Handling Difficult Questions",
                    description="Prepare for questions about weaknesses, failures, and conflicts.",
                    category="behavioral",
                    priority="medium",
                    difficulty_level="intermediate",
                    estimated_time="15-20 min",
                    action_items=[
                        "Identify genuine weaknesses and improvement efforts",
                        "Prepare examples of learning from failures",
                        "Practice conflict resolution scenarios",
                        "Focus on growth and self-awareness"
                    ],
                    resources=[
                        "Guides for handling tough interview questions",
                        "Self-reflection exercises"
                    ]
                )
            ],
            "communication": [
                PreparationTip(
                    id=str(uuid.uuid4()),
                    title="Practice Speaking Clearly and Confidently",
                    description="Work on your verbal communication to make a strong impression.",
                    category="communication",
                    priority="high",
                    difficulty_level="beginner",
                    estimated_time="15-20 min",
                    action_items=[
                        "Practice speaking at a moderate pace",
                        "Record yourself to identify filler words",
                        "Practice breathing exercises for calmness",
                        "Work on maintaining eye contact (even in practice)"
                    ],
                    resources=[
                        "Voice recording app",
                        "Mirror for practice",
                        "Public speaking resources"
                    ]
                ),
                PreparationTip(
                    id=str(uuid.uuid4()),
                    title="Improve Your Body Language",
                    description="Practice confident posture and gestures to support your verbal communication.",
                    category="communication",
                    priority="medium",
                    difficulty_level="beginner",
                    estimated_time="10-15 min",
                    action_items=[
                        "Practice good posture while sitting and standing",
                        "Avoid fidgeting and nervous habits",
                        "Practice appropriate hand gestures",
                        "Work on maintaining a confident facial expression"
                    ],
                    resources=[
                        "Body language guides",
                        "Mirror for self-observation"
                    ]
                ),
                PreparationTip(
                    id=str(uuid.uuid4()),
                    title="Develop Active Listening Skills",
                    description="Practice listening carefully to questions and responding thoughtfully.",
                    category="communication",
                    priority="medium",
                    difficulty_level="intermediate",
                    estimated_time="20-25 min",
                    action_items=[
                        "Practice paraphrasing questions before answering",
                        "Take a moment to think before responding",
                        "Practice nodding and showing engagement",
                        "Work on asking clarifying questions when needed"
                    ],
                    resources=[
                        "Active listening techniques",
                        "Practice partner or recording device"
                    ]
                )
            ],
            "hr": [
                PreparationTip(
                    id=str(uuid.uuid4()),
                    title="Prepare Salary Negotiation Talking Points",
                    description="Be ready to discuss compensation professionally and confidently.",
                    category="hr",
                    priority="medium",
                    difficulty_level="intermediate",
                    estimated_time="20-30 min",
                    action_items=[
                        "Research market rates for your position and experience",
                        "Prepare your salary range based on research",
                        "Practice discussing total compensation package",
                        "Prepare to discuss benefits and non-monetary factors"
                    ],
                    resources=[
                        "Salary comparison websites",
                        "Glassdoor and LinkedIn salary data",
                        "Industry compensation reports"
                    ]
                ),
                PreparationTip(
                    id=str(uuid.uuid4()),
                    title="Prepare for 'Why This Company?' Questions",
                    description="Show genuine interest and alignment with company values and mission.",
                    category="hr",
                    priority="high",
                    difficulty_level="beginner",
                    estimated_time="15-20 min",
                    action_items=[
                        "Research company's mission and values",
                        "Identify specific aspects that appeal to you",
                        "Connect your career goals with company direction",
                        "Prepare examples of how you fit the culture"
                    ],
                    resources=[
                        "Company website and social media",
                        "Employee reviews and testimonials",
                        "Industry news about the company"
                    ]
                )
            ]
        }
    
    def generate_personalized_plan(self, user_id: str) -> PersonalizedPreparationPlan:
        """Generate a personalized preparation plan based on user's interview history"""
        
        # Get user's interview history
        sessions = get_all_interview_sessions()
        user_sessions = [s for s in sessions if s.status == "completed"]
        
        # Analyze performance patterns
        weak_categories = self._identify_weak_categories(user_sessions)
        strong_categories = self._identify_strong_categories(user_sessions)
        performance_trend = self._analyze_performance_trend(user_sessions)
        
        # Select relevant tips based on analysis
        selected_tips = self._select_relevant_tips(weak_categories, strong_categories, performance_trend)
        
        # Determine focus areas and practice order
        focus_areas = self._determine_focus_areas(weak_categories, performance_trend)
        practice_order = self._create_practice_order(selected_tips, weak_categories)
        
        # Calculate total estimated time
        total_time = self._calculate_total_time(selected_tips)
        
        return PersonalizedPreparationPlan(
            user_id=user_id,
            tips=selected_tips,
            focus_areas=focus_areas,
            recommended_practice_order=practice_order,
            estimated_total_time=total_time,
            created_at=datetime.now()
        )
    
    def _identify_weak_categories(self, sessions: List[InterviewSession]) -> List[str]:
        """Identify categories where the user performs poorly"""
        if not sessions:
            return ["general", "technical", "behavioral", "communication"]
        
        category_scores = {"hr": [], "technical": [], "behavioral": []}
        
        for session in sessions:
            if session.interview_id and session.interview_id in interview_results:
                result = interview_results[session.interview_id]
                for category, score in result.category_scores.items():
                    category_scores[category].append(score)
        
        weak_categories = []
        for category, scores in category_scores.items():
            if scores:
                avg_score = sum(scores) / len(scores)
                if avg_score < 60:  # Below 60% is considered weak
                    weak_categories.append(category)
        
        return weak_categories if weak_categories else ["general"]  # Default if no clear weaknesses
    
    def _identify_strong_categories(self, sessions: List[InterviewSession]) -> List[str]:
        """Identify categories where the user performs well"""
        if not sessions:
            return []
        
        category_scores = {"hr": [], "technical": [], "behavioral": []}
        
        for session in sessions:
            if session.interview_id and session.interview_id in interview_results:
                result = interview_results[session.interview_id]
                for category, score in result.category_scores.items():
                    category_scores[category].append(score)
        
        strong_categories = []
        for category, scores in category_scores.items():
            if scores:
                avg_score = sum(scores) / len(scores)
                if avg_score >= 75:  # 75% and above is considered strong
                    strong_categories.append(category)
        
        return strong_categories
    
    def _analyze_performance_trend(self, sessions: List[InterviewSession]) -> str:
        """Analyze if user is improving, declining, or stable"""
        if len(sessions) < 2:
            return "stable"
        
        # Get recent scores
        recent_scores = []
        for session in sorted(sessions, key=lambda x: x.created_at)[-5:]:  # Last 5 sessions
            if session.overall_score is not None:
                recent_scores.append(session.overall_score)
        
        if len(recent_scores) < 2:
            return "stable"
        
        # Compare recent performance with earlier performance
        recent_avg = sum(recent_scores[-2:]) / 2  # Last 2 sessions
        earlier_avg = sum(recent_scores[:-2]) / max(1, len(recent_scores) - 2)  # Earlier sessions
        
        if recent_avg > earlier_avg + 5:
            return "improving"
        elif recent_avg < earlier_avg - 5:
            return "declining"
        else:
            return "stable"
    
    def _select_relevant_tips(self, weak_categories: List[str], strong_categories: List[str], trend: str) -> List[PreparationTip]:
        """Select tips based on user's performance analysis"""
        selected_tips = []
        
        # Always include general tips
        selected_tips.extend(self.tip_database["general"][:2])
        
        # Add tips for weak categories (higher priority)
        for category in weak_categories:
            if category in self.tip_database:
                # Take high and medium priority tips for weak areas
                tips = [t for t in self.tip_database[category] if t.priority in ["high", "medium"]]
                selected_tips.extend(tips[:2])  # Limit to 2 tips per weak area
        
        # Add communication tips if declining trend
        if trend == "declining":
            selected_tips.extend(self.tip_database["communication"][:2])
        
        # Add some tips for strong categories (maintenance)
        for category in strong_categories:
            if category in self.tip_database:
                # Only take high priority tips for strong areas (maintenance)
                tips = [t for t in self.tip_database[category] if t.priority == "high"]
                selected_tips.extend(tips[:1])  # Limit to 1 tip per strong area
        
        # Remove duplicates and limit total tips
        unique_tips = []
        seen_ids = set()
        for tip in selected_tips:
            if tip.id not in seen_ids:
                unique_tips.append(tip)
                seen_ids.add(tip.id)
        
        return unique_tips[:8]  # Limit to 8 tips total
    
    def _determine_focus_areas(self, weak_categories: List[str], trend: str) -> List[str]:
        """Determine the main focus areas for preparation"""
        focus_areas = []
        
        # Add weak categories as focus areas
        for category in weak_categories:
            focus_areas.append(f"Improve {category.title()} skills")
        
        # Add trend-based focus areas
        if trend == "declining":
            focus_areas.append("Rebuild confidence and communication")
        elif trend == "stable":
            focus_areas.append("Break through performance plateau")
        
        # Add general focus areas
        focus_areas.extend(["Practice interview consistency", "Enhance question response quality"])
        
        return focus_areas[:5]  # Limit to 5 focus areas
    
    def _create_practice_order(self, tips: List[PreparationTip], weak_categories: List[str]) -> List[str]:
        """Create a recommended order for practicing tips"""
        # Sort tips by priority and relevance to weak areas
        priority_order = {"high": 0, "medium": 1, "low": 2}
        
        def tip_priority(tip):
            priority = priority_order.get(tip.priority, 3)
            # Boost priority for weak areas
            if tip.category in weak_categories:
                priority -= 1
            return priority
        
        sorted_tips = sorted(tips, key=tip_priority)
        return [tip.title for tip in sorted_tips]
    
    def _calculate_total_time(self, tips: List[PreparationTip]) -> str:
        """Calculate total estimated time for all tips"""
        time_mapping = {
            "5-10 min": 7.5,
            "10-20 min": 15,
            "15-20 min": 17.5,
            "20-30 min": 25,
            "25-35 min": 30,
            "30-45 min": 37.5,
            "45-60 min": 52.5
        }
        
        total_minutes = sum(time_mapping.get(tip.estimated_time, 20) for tip in tips)
        
        if total_minutes < 60:
            return f"{int(total_minutes)} minutes"
        else:
            hours = total_minutes / 60
            return f"{hours:.1f} hours"
