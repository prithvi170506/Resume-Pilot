export type Page = 
  | 'home' 
  | 'analyzer' 
  | 'results' 
  | 'pricing' 
  | 'signin' 
  | 'saved' 
  | 'settings' 
  | 'privacy-help';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  plan: 'free' | 'pro' | 'enterprise';
  scansUsed: number;
  scansLimit: number;
  defaultResumeText?: string;
  defaultResumeFileName?: string;
  createdAt: string;
  fontSizePreference?: 'small' | 'medium' | 'large';
}

export interface BulletImprovement {
  id: string;
  original: string;
  improved: string;
  impactScore: number;
  category: string;
  explanation: string;
}

export interface SectionCritique {
  sectionName: string;
  score: number;
  status: 'excellent' | 'good' | 'needs-work' | 'critical';
  highlights: string[];
  recommendations: string[];
}

export interface MissingKeyword {
  keyword: string;
  category: string;
  importance: 'high' | 'medium' | 'low';
  contextTip: string;
}

export interface InterviewQuestion {
  question: string;
  rationale: string;
  suggestedAnswerStrategy: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface FormatCheckItem {
  id: string;
  label: string;
  passed: boolean;
  tip: string;
}

export interface RuleCategoryScore {
  name: string;
  pointsEarned: number;
  maxPoints: number;
  details: string;
  applicable?: boolean;
}

export interface AnalysisResult {
  id: string;
  createdAt: string;
  title?: string;
  jobTitle: string;
  companyName: string;
  overallScore: number;
  scoreLabel?: string;
  disclaimer?: string;
  hasJobDescription?: boolean;
  nonApplicableCategory?: string | null;
  
  // NEW: Recruiter-Level Feedback
  hiringRecommendation?: 'Highly Recommended' | 'Recommended' | 'Consider' | 'Not Recommended';
  recruiterSummary?: string;
  missingSkills?: string[];

  matchBreakdown: {
    skillsScore?: number;        // 40%
    experienceScore?: number;    // 25%
    educationScore?: number;     // 15%
    keywordScore?: number;       // 10%
    projectsScore?: number;      // 5%
    certificationScore?: number; // 5%
  };
  ruleCategoryScores?: RuleCategoryScore[];
  summaryVerdict: string;
  passedChecksCount?: number;
  warningCount?: number;
  issueCount?: number;
  topImprovements?: string[];
  strengths: string[];
  weaknesses: string[];
  matchedKeywords?: string[];
  missingKeywords: MissingKeyword[];
  bulletImprovements: BulletImprovement[];
  sectionCritiques: SectionCritique[];
  interviewQuestions?: InterviewQuestion[];
  formatChecklist: FormatCheckItem[];
  resumeTextSnippet: string;
  jobDescriptionSnippet: string;
}

export interface ReviewItem {
  id: string;
  rating: number;
  reviewText: string;
  authorName: string;
  isAnonymous: boolean;
  status: 'pending' | 'approved';
  createdAt: string;
}

export interface AnalyzeRequestPayload {
  resumeText: string;
  jobDescription?: string;
  jobTitle?: string;
  companyName?: string;
  industry?: string;
  tone?: string;
  depth?: 'standard' | 'comprehensive';
}
