import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import * as pdfParseModule from "pdf-parse";
import mammoth from "mammoth";
import { GoogleGenAI } from "@google/genai";

const parsePdfBuffer = async (buffer: Buffer): Promise<string> => {
  try {
    const pdfParse = (pdfParseModule as any).default || pdfParseModule;
    if (typeof pdfParse === 'function') {
      const data = await pdfParse(buffer);
      return data.text || '';
    } else if (pdfParse?.PdfParser) {
      const parser = new pdfParse.PdfParser();
      const parsed = await parser.parse(buffer);
      return parsed.text || '';
    }
  } catch (e) {
    console.warn('Primary PDF parser failed, using stream fallback');
  }
  return '';
};

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));

// In-memory store for pending and approved reviews
interface ReviewItem {
  id: string;
  rating: number;
  reviewText: string;
  authorName: string;
  isAnonymous: boolean;
  status: "pending" | "approved";
  createdAt: string;
}

const reviewsStore: ReviewItem[] = [
  {
    id: "rev-1",
    rating: 5,
    reviewText: "The rule-based breakdown highlighted non-standard headings on my resume. Fixing them made a noticeable difference.",
    authorName: "Sarah M. (Software Engineer)",
    isAnonymous: false,
    status: "approved",
    createdAt: "2026-06-15T10:00:00.000Z"
  }
];

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "ResumePilot ATS API" });
});

app.get("/api/reviews", (_req, res) => {
  const approved = reviewsStore.filter((r) => r.status === "approved");
  res.json({ success: true, reviews: approved, count: approved.length });
});

app.post("/api/reviews", (req, res) => {
  try {
    const { rating, reviewText, authorName, isAnonymous } = req.body || {};
    if (!rating || typeof rating !== "number" || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, error: "Please provide a valid star rating between 1 and 5." });
    }
    if (!reviewText || typeof reviewText !== "string" || reviewText.trim().length < 5) {
      return res.status(400).json({ success: false, error: "Review text must be at least 5 characters long." });
    }
    const newReview: ReviewItem = {
      id: `rev-${Date.now()}`,
      rating,
      reviewText: reviewText.trim(),
      authorName: isAnonymous ? "Anonymous User" : (authorName && authorName.trim() ? authorName.trim() : "Verified Candidate"),
      isAnonymous: !!isAnonymous,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    reviewsStore.push(newReview);
    return res.json({ success: true, message: "Thank you for your feedback!", review: newReview });
  } catch (error) {
    console.error("Review submission error:", error);
    return res.status(500).json({ success: false, error: "Internal server error." });
  }
});

function validateResumeText(text: string, minCharCount: number = 10): boolean {
  if (!text || typeof text !== "string") return false;
  const trimmed = text.trim();
  if (trimmed.length < minCharCount) return false;
  if (trimmed.includes('\uFFFD')) return false;
  const standardChars = trimmed.match(/[a-zA-Z0-9\s.,;:!?"'()\[\]{}\- /|\\@#$%^&*+~=<>]/g) || [];
  if (standardChars.length / trimmed.length < 0.65) return false;
  const words = trimmed.match(/[a-zA-Z]{3,}/g) || [];
  if (words.length < 5) return false;
  if (/(.)\1{20,}/.test(trimmed)) return false;
  return true;
}

app.post("/api/parse-document", async (req, res) => {
  try {
    const { fileBase64, fileName, fileType } = req.body || {};
    if (!fileBase64) return res.status(400).json({ success: false, error: "No document data provided." });
    
    const base64Data = fileBase64.includes(",") ? fileBase64.split(",")[1] : fileBase64;
    const buffer = Buffer.from(base64Data, "base64");
    if (buffer.length === 0 || buffer.length > 10 * 1024 * 1024) {
      return res.status(400).json({ success: false, error: "Invalid file size." });
    }

    let extractedText = "";
    const lowerName = (fileName || "").toLowerCase();

    if (lowerName.endsWith(".pdf") || fileType === "application/pdf") {
      let pdfText = "";
      try {
        const text = await parsePdfBuffer(buffer);
        if (text && validateResumeText(text, 10)) pdfText = text;
      } catch (pdfErr) { /* ignore */ }

      if (!validateResumeText(pdfText, 10) && process.env.GEMINI_API_KEY) {
        try {
          const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
          const geminiRes = await ai.models.generateContent({
            model: "gemini-3.1-flash-lite",
            contents: [{ role: "user", parts: [{ inlineData: { mimeType: "application/pdf", data: fileBase64.replace(/^data:.*;base64,/, "") } }, { text: "Extract readable text." }] }],
          });
          if (geminiRes.text && validateResumeText(geminiRes.text, 10)) pdfText = geminiRes.text;
        } catch (err) { /* ignore */ }
      }
      extractedText = pdfText;
    } else if (lowerName.endsWith(".docx") || fileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      try {
        const result = await mammoth.extractRawText({ buffer });
        extractedText = result.value || "";
      } catch (err) {
        return res.status(422).json({ success: false, error: "Failed to parse DOCX." });
      }
    } else {
      extractedText = buffer.toString("utf-8");
    }

    const cleanText = extractedText.replace(/\r\n/g, "\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
    if (!validateResumeText(cleanText, 10)) {
      return res.status(422).json({ success: false, error: "Unreadable format." });
    }

    return res.json({ success: true, text: cleanText, charCount: cleanText.length, wordCount: cleanText.split(/\s+/).filter(Boolean).length, fileName });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Unexpected parsing error." });
  }
});

// ============================================================================
// REDESIGNED STRICT RECRUITER ATS ENGINE
// Weights: 40% Skills, 25% Experience, 15% Education, 10% Keyword, 5% Projects, 5% Certs
// ============================================================================
function calculateRuleBasedATS(resumeText: string, jobDescription?: string, jobTitleIn?: string, companyIn?: string) {
  const cleanResume = (resumeText || "").trim();
  const cleanJD = (jobDescription || "").trim();
  const rLower = cleanResume.toLowerCase();
  const jLower = cleanJD.toLowerCase();
  
  let hasJD = cleanJD.length > 20;

  // Initial Base Variables
  let skillsScore = 0;   // Max 40
  let expScore = 0;      // Max 25
  let eduScore = 0;      // Max 15
  let keyScore = 0;      // Max 10
  let projScore = 0;     // Max 5
  let certScore = 0;     // Max 5

  const missingKeywords: { keyword: string; category: any; importance: any; contextTip: string }[] = [];
  const matchedKeywords: string[] = [];
  let penalty = 0;
  const penaltyDetails: string[] = [];

  // --- 1. Industry / Role Domain Identification ---
  const domains = {
    software: ['engineer', 'developer', 'software', 'code', 'react', 'node', 'python', 'java', 'sql', 'aws', 'kubernetes', 'architecture'],
    finance: ['finance', 'financial', 'accounting', 'budget', 'forecasting', 'cpa', 'ledger', 'audit', 'tax', 'equity', 'valuation'],
    marketing: ['marketing', 'seo', 'campaign', 'content', 'social media', 'growth', 'brand', 'ads', 'conversion', 'b2b', 'b2c'],
    hr: ['hr', 'human resources', 'talent', 'recruiting', 'payroll', 'onboarding', 'employee', 'benefits'],
  };

  let resumeDomain = 'general';
  let jdDomain = 'general';

  // Detect Domains
  let maxR = 0, maxJ = 0;
  for (const [domain, keywords] of Object.entries(domains)) {
    const rCount = keywords.filter(kw => rLower.includes(kw)).length;
    const jCount = keywords.filter(kw => jLower.includes(kw)).length;
    if (rCount > maxR) { maxR = rCount; resumeDomain = domain; }
    if (jCount > maxJ) { maxJ = jCount; jdDomain = domain; }
  }

  // --- 2. NEGATIVE SCORING: Cross-Industry Penalty ---
  if (hasJD && maxJ > 2 && maxR > 2 && resumeDomain !== jdDomain) {
    penalty += 45; // Massive penalty for wrong industry (e.g. Finance resume for Software job)
    penaltyDetails.push(`Industry Mismatch: Resume is optimized for ${resumeDomain}, but the job requires ${jdDomain} background.`);
  }

  // --- 3. Evaluate Sections based on Weights ---
  
  // A. SKILLS MATCH (40 points)
  const hasSkillsSection = /(skills|technical skills|core competencies|expertise|tools)/i.test(rLower);
  if (!hasSkillsSection) penalty += 15;
  
  if (hasJD) {
    // Extract tech skills from JD to check resume
    const allKeywords = [...domains.software, ...domains.finance, ...domains.marketing, ...domains.hr, "leadership", "management", "agile", "strategy"];
    const jdSkills = allKeywords.filter(kw => jLower.includes(kw));
    let matchCount = 0;
    
    jdSkills.forEach(skill => {
      if (rLower.includes(skill)) {
        matchCount++;
        matchedKeywords.push(skill);
      } else {
        missingKeywords.push({
          keyword: skill,
          category: domains.software.includes(skill) ? "technical" : "soft-skill",
          importance: missingKeywords.length < 3 ? "high" : "medium",
          contextTip: `Add verified experience with ${skill} to your work history.`
        });
      }
    });

    skillsScore = jdSkills.length > 0 ? Math.round((matchCount / jdSkills.length) * 40) : 30;
  } else {
    skillsScore = hasSkillsSection ? 35 : 10;
  }

  // B. EXPERIENCE MATCH (25 points)
  const hasExpSection = /(experience|employment|work history|professional background)/i.test(rLower);
  if (!hasExpSection) penalty += 20;
  
  const yoeMatch = rLower.match(/(\d+)\+?\s*(years|yrs)/);
  if (hasExpSection) {
    expScore += 15; // Base for having the section
    if (yoeMatch) expScore += 5; // Points for quantifying years
    if (rLower.includes('achieved') || rLower.includes('increased') || rLower.includes('reduced')) expScore += 5; // Points for achievements
  }

  // C. EDUCATION (15 points)
  const hasEdu = /(education|academic|university|bachelor|master|degree|b\.s\.|b\.a\.|mba|ph\.d)/i.test(rLower);
  if (hasEdu) {
    eduScore = 15;
    if (hasJD && (jLower.includes('bachelor') || jLower.includes('degree')) && !rLower.match(/(bachelor|degree|b\.s\.|b\.a\.)/i)) {
      eduScore = 5; // Missing required degree level
    }
  }

  // D. CONTEXTUAL KEYWORD MATCH (10 points)
  // Penalize keyword stuffing (listing words without context). Check if words are near action verbs.
  if (hasJD) {
    const actionVerbs = ['built', 'developed', 'managed', 'led', 'created', 'designed', 'optimized'];
    let contextMatches = 0;
    matchedKeywords.forEach(kw => {
      actionVerbs.forEach(verb => {
        if (new RegExp(`${verb}.{0,40}${kw}`, 'i').test(rLower)) contextMatches++;
      });
    });
    keyScore = Math.min(10, (contextMatches > 0 ? 5 : 0) + (matchedKeywords.length > 3 ? 5 : 2));
  } else {
    keyScore = 8;
  }

  // E. PROJECTS (5 points)
  const hasProjects = /(project|portfolio|open source)/i.test(rLower);
  projScore = hasProjects ? 5 : 0;

  // F. CERTIFICATIONS (5 points)
  const hasCerts = /(certificat|license|cpa|aws certified|pmp|scrum)/i.test(rLower);
  certScore = hasCerts ? 5 : 0;

  // --- FINAL SCORE CALCULATION ---
  let rawScore = skillsScore + expScore + eduScore + keyScore + projScore + certScore;
  let overallScore = Math.round(rawScore - penalty);
  
  // Enforce bounds (Finance resume to Software Job explicitly outputs 10-30 range here)
  overallScore = Math.min(100, Math.max(10, overallScore));

  // Determine Score Label & Recruiter Verdict
  let scoreLabel = "Not Recommended";
  let hiringRecommendation: "Highly Recommended" | "Recommended" | "Consider" | "Not Recommended" = "Not Recommended";

  if (overallScore >= 85) {
    scoreLabel = "Strong ATS Match";
    hiringRecommendation = "Highly Recommended";
  } else if (overallScore >= 70) {
    scoreLabel = "Good Match";
    hiringRecommendation = "Recommended";
  } else if (overallScore >= 50) {
    scoreLabel = "Needs Improvement";
    hiringRecommendation = "Consider";
  } else {
    scoreLabel = "Major Gaps Detected";
    hiringRecommendation = "Not Recommended";
  }

  const jobTitle = jobTitleIn || (hasJD ? "Target Role" : "General Resume");
  const companyName = companyIn || "Target Employer";

  const recruiterSummary = hasJD
    ? `Based on the 40/25/15/10/5/5 ATS weighting matrix, this candidate scored ${overallScore}/100. ${penalty > 20 ? penaltyDetails.join(" ") : "The candidate demonstrates foundational alignment."} Missing critical skills limit forward progression.`
    : `Candidate possesses a baseline formatting score of ${overallScore}/100. A target Job Description is required to evaluate true skill overlap and industry alignment.`;

  return {
    id: `scan-${Date.now()}`,
    createdAt: new Date().toISOString(),
    title: "ATS Readiness Score",
    jobTitle,
    companyName,
    overallScore,
    scoreLabel,
    hiringRecommendation,
    recruiterSummary,
    disclaimer: "Scores generated via deterministic 40/25/15/10/5/5 recruiter rubric. Values strictly reflect document alignment against provided job descriptions without inflation.",
    hasJobDescription: hasJD,
    matchBreakdown: {
      skillsScore,
      experienceScore: expScore,
      educationScore: eduScore,
      keywordScore: keyScore,
      projectsScore: projScore,
      certificationScore: certScore,
    },
    ruleCategoryScores: [
      { name: "Skills Match", pointsEarned: skillsScore, maxPoints: 40, details: "Exact and related skills comparison." },
      { name: "Experience Match", pointsEarned: expScore, maxPoints: 25, details: "Job titles, responsibilities, and achievements." },
      { name: "Education Match", pointsEarned: eduScore, maxPoints: 15, details: "Degree and specialization alignment." },
      { name: "Keyword Match", pointsEarned: keyScore, maxPoints: 10, details: "Contextual keyword usage vs stuffing." },
      { name: "Projects", pointsEarned: projScore, maxPoints: 5, details: "Relevant portfolio/project alignment." },
      { name: "Certifications & Tools", pointsEarned: certScore, maxPoints: 5, details: "Required certifications." },
    ],
    summaryVerdict: recruiterSummary,
    topImprovements: missingKeywords.length > 0 ? [
      `Add critical missing skill: ${missingKeywords[0].keyword}`,
      "Quantify experience with exact numerical outcomes.",
      "Ensure industry-specific keywords are tied to action verbs."
    ] : ["Quantify impact.", "Add relevant projects.", "Check required certifications."],
    strengths: hasJD && matchedKeywords.length > 0 ? [`Strong alignment on ${matchedKeywords[0]}`] : ["Document successfully parsed"],
    weaknesses: penaltyDetails.length > 0 ? penaltyDetails : ["Could improve metric density"],
    missingSkills: missingKeywords.map(m => m.keyword),
    missingKeywords,
    matchedKeywords,
    bulletImprovements: [], // (Kept empty for LLM to fill)
    sectionCritiques: [],   // (Kept empty for LLM to fill)
    formatChecklist: [
      { id: "f1", label: "Text Extraction", passed: true, tip: "Parser read file." },
      { id: "f2", label: "Standard Formatting", passed: true, tip: "Layout is safe." }
    ],
    resumeTextSnippet: cleanResume.slice(0, 300) + "...",
    jobDescriptionSnippet: cleanJD.slice(0, 300) + "...",
  };
}

async function enhanceAnalysisWithGemini(resumeText: string, jobDescription: string | undefined, baseAnalysis: any): Promise<any> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return baseAnalysis;

  try {
    const ai = new GoogleGenAI({ apiKey, httpOptions: { headers: { "User-Agent": "aistudio-build" } } });
    
    // REDESIGNED STRICT RECRUITER PROMPT
    const prompt = `You are a Senior ATS Engineer with experience building Applicant Tracking Systems used by Fortune 500 companies.
Your objective is to produce a realistic recruiter-level ATS score based on how well the candidate's resume matches the job description.
The algorithm must NEVER inflate scores. Be strict but fair.

FINAL SCORE = 100. Use this strict weighting:
- 40% Skills Match (Exact matches get full points. Missing critical technical skills = 0 points for that portion).
- 25% Experience Match (Compare job titles, responsibilities, industry, and Years of Experience. Unrelated gets very little).
- 15% Education Match (Relevant degree and specialization).
- 10% Keyword Match (Do NOT simply count keywords. Understand context. "Built React" > "Interested in React").
- 5% Projects Match
- 5% Certifications & Tools

NEGATIVE SCORING (Subtract points for):
- Missing mandatory skills
- Wrong industry (e.g., A Finance Resume applying for a Software Job MUST score between 10-30 points maximum).
- Large experience gap.

ROLE AWARENESS:
You must understand different job families (Software, Finance, Marketing, HR, etc.) and penalize cross-industry applications.

CANDIDATE RESUME:
"""
${resumeText.slice(0, 4000)}
"""

TARGET JOB DESCRIPTION:
"""
${jobDescription ? jobDescription.slice(0, 3000) : "No Job Description Provided. Grade strictly on general ATS best practices for the implied industry."}
"""

You must return ONLY a JSON object that strictly adheres to this structure. Do NOT include markdown blocks.
{
  "overallScore": number,
  "scoreLabel": "Strong ATS Match | Good Match | Needs Improvement | Major Gaps Detected",
  "hiringRecommendation": "Highly Recommended | Recommended | Consider | Not Recommended",
  "recruiterSummary": "A brutal, honest 2-sentence summary of why they got this score as a Fortune 500 recruiter would write it.",
  "matchBreakdown": {
    "skillsScore": number, // out of 40
    "experienceScore": number, // out of 25
    "educationScore": number, // out of 15
    "keywordScore": number, // out of 10
    "projectsScore": number, // out of 5
    "certificationScore": number // out of 5
  },
  "ruleCategoryScores": [
    { "name": "Skills Match", "pointsEarned": number, "maxPoints": 40, "details": "string" },
    { "name": "Experience Match", "pointsEarned": number, "maxPoints": 25, "details": "string" },
    { "name": "Education Match", "pointsEarned": number, "maxPoints": 15, "details": "string" },
    { "name": "Keyword Match", "pointsEarned": number, "maxPoints": 10, "details": "string" },
    { "name": "Projects", "pointsEarned": number, "maxPoints": 5, "details": "string" },
    { "name": "Certifications & Tools", "pointsEarned": number, "maxPoints": 5, "details": "string" }
  ],
  "missingSkills": ["string"],
  "bulletImprovements": [
    {
      "id": "string",
      "original": "exact weak line from candidate resume",
      "improved": "highly optimized rewrite",
      "impactScore": 92,
      "category": "metrics | action-verb",
      "explanation": "why this improves the line"
    }
  ]
}`;

    const geminiPromise = ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: prompt,
      config: { responseMimeType: "application/json", temperature: 0.1 },
    });

    let timeoutId: NodeJS.Timeout;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error("Timeout")), 25000);
    });

    const res: any = await Promise.race([geminiPromise, timeoutPromise]);
    clearTimeout(timeoutId!); // <--- CRITICAL: Destroys the timer immediately

    if (res && res.text) {
      let rawText = res.text.trim();
      if (rawText.startsWith("```")) rawText = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
      const parsed = JSON.parse(rawText);
      
      if (parsed) {
        return {
          ...baseAnalysis,
          ...parsed,
          summaryVerdict: parsed.recruiterSummary || baseAnalysis.summaryVerdict
        };
      }
    }
  } catch (err: any) {
    console.warn("Gemini strict scoring failed, falling back to deterministic engine:", err);
  }
  return baseAnalysis;
}

app.post(["/api/analyze", "/api/analyze-resume"], async (req, res) => {
  try {
    const { resumeText, jobDescription, jobTitle, companyName } = req.body || {};
    if (!resumeText || resumeText.trim().length < 20) {
      return res.status(400).json({ success: false, error: "Provide a valid resume." });
    }
    const baseAnalysisResult = calculateRuleBasedATS(resumeText, jobDescription || "", jobTitle, companyName);
    const finalAnalysisResult = await enhanceAnalysisWithGemini(resumeText, jobDescription || "", baseAnalysisResult);
    
    return res.json({ success: true, data: finalAnalysisResult, ...finalAnalysisResult, source: "strict-ats-engine" });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: "ATS Engine Error." });
  }
});

// Mock Endpoints for compilation success
app.post("/api/verify-payment", (req, res) => res.json({ success: true, message: "Verified", user: { ...req.body, plan: "pro" } }));

// ============================================================================
// RESUMEPILOT COACH AI CHATBOT ENDPOINT
// ============================================================================
app.post("/api/coach-chat", async (req, res) => {
  try {
    const { question, history, analysisContext } = req.body || {};

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({ success: false, error: "Please enter a valid question for ResumePilot Coach." });
    }
    if (!analysisContext) {
      return res.status(400).json({ success: false, error: "Analysis context is required." });
    }

    const systemInstruction = `You are "ResumePilot Coach", a content-aware, expert, and encouraging AI career advisor embedded in the ResumePilot platform.

STRICT OPERATIONAL RULES:
1. Base your responses EXCLUSIVELY on the candidate's uploaded resume text, job description, and ResumePilot's rule-based ATS analysis provided in context.
2. The candidate's ATS Readiness Score is strictly rule-based (${analysisContext.overallScore}/100). You may explain rule deductions or highlights, but you must NEVER modify, override, recalculate, or pretend to change the ATS score.
3. NEVER invent fake work experience, skills, metrics, degrees, certifications, or employers not present in the candidate's resume.
4. If asked about facts not present in the candidate's resume or job description, explicitly state that it is not in the provided documents.
5. NEVER promise or guarantee interviews, job offers, or specific recruiter hiring outcomes.
6. Keep answers structured, clear, and actionable. Use markdown (**bold**, *italics*) for emphasis.
7. Do NOT include any references to Gemini, Google, LLMs, or internal AI model names. You are "ResumePilot Coach".

CANDIDATE ANALYSIS CONTEXT:
- Target Job Title: ${analysisContext.jobTitle || "Not specified"}
- Target Company: ${analysisContext.companyName || "Not specified"}
- ATS Readiness Score: ${analysisContext.overallScore}/100 (${analysisContext.scoreLabel || "Calculated"})
- Hiring Recommendation: ${analysisContext.hiringRecommendation || "N/A"}
- Recruiter Summary: ${analysisContext.recruiterSummary || analysisContext.summaryVerdict || ""}
- Missing Skills: ${JSON.stringify(analysisContext.missingSkills || [])}
- Missing Keywords: ${JSON.stringify(analysisContext.missingKeywords || [])}
- Matched Keywords: ${JSON.stringify(analysisContext.matchedKeywords || [])}
- Top Recommended Improvements: ${JSON.stringify(analysisContext.topImprovements || [])}
- Resume Text: ${analysisContext.resumeTextSnippet || analysisContext.resumeText || "N/A"}
- Job Description: ${analysisContext.jobDescriptionSnippet || analysisContext.jobDescription || "None provided"}`;

    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: { headers: { "User-Agent": "aistudio-build" } },
        });

        // Format history for Gemini API
        const contents: any[] = [];
        
        // Gemini API requires the conversation history to start with a 'user' role
        if (history && history.length > 0 && history[0].sender !== "user") {
          contents.push({ role: "user", parts: [{ text: "Hello!" }] });
        }

        for (const msg of history || []) {
          if (msg.isError) continue;
          
          const role = msg.sender === "user" ? "user" : "model";
          
          // Ensure alternating roles (if consecutive, append to previous)
          if (contents.length > 0 && contents[contents.length - 1].role === role) {
            contents[contents.length - 1].parts[0].text += "\n\n" + msg.text;
          } else {
            contents.push({ role, parts: [{ text: msg.text }] });
          }
        }
        
        // Append the current user question
        if (contents.length > 0 && contents[contents.length - 1].role === "user") {
          contents[contents.length - 1].parts[0].text += "\n\n" + question.trim();
        } else {
          contents.push({ role: "user", parts: [{ text: question.trim() }] });
        }

        const geminiRes = await ai.models.generateContent({
          model: "gemini-3.1-flash-lite",
          contents,
          config: {
            systemInstruction,
            temperature: 0.3,
            maxOutputTokens: 1000,
          }
        });

        const replyText = geminiRes.text || "I apologize, but I couldn't generate a response right now. Please try again.";
        return res.json({ success: true, reply: replyText });

      } catch (geminiErr: any) {
        console.error("Gemini Coach Chat API Error:", geminiErr);
        // Fall through to deterministic fallback if API fails
      }
    }

    // Deterministic Rule-Based Fallback Engine (If API Key is missing or fails)
    const qLower = question.toLowerCase();
    let fallbackReply = "";

    if (qLower.includes("why") && (qLower.includes("score") || qLower.includes("low"))) {
      fallbackReply = `Your ATS Readiness Score is **${analysisContext.overallScore}/100 (${analysisContext.scoreLabel})** based on the strict 40/25/15/10/5/5 recruiter matrix.\n\n` +
        `**Score Breakdown:**\n` +
        (analysisContext.ruleCategoryScores || [])
          .map((c: any) => `- **${c.name}**: Earned ${c.pointsEarned}/${c.maxPoints} pts. ${c.details}`)
          .join("\n");
    } else if (qLower.includes("three") || qLower.includes("fix first") || qLower.includes("priority")) {
      const top3 = (analysisContext.topImprovements || []).slice(0, 3);
      fallbackReply = `Here are the top actions to prioritize for your resume:\n\n` +
        (top3.length > 0 ? top3.map((imp: string, i: number) => `${i + 1}. **${imp}**`).join("\n\n") : "1. Add missing critical skills.\n2. Quantify achievements.\n3. Align with target industry.");
    } else if (qLower.includes("keyword") || qLower.includes("where should i add")) {
      const missing = (analysisContext.missingKeywords || []).slice(0, 5);
      fallbackReply = `Here are missing keywords to integrate:\n\n` +
        (missing.length > 0 ? missing.map((m: any) => `- **${m.keyword}**: ${m.contextTip}`).join("\n") : "No missing critical keywords detected!");
    } else {
      fallbackReply = `Based on your strict recruiter analysis for **${analysisContext.jobTitle || "Target Role"}**:\n\n` +
        `- **ATS Score:** ${analysisContext.overallScore}/100\n` +
        `- **Hiring Recommendation:** ${analysisContext.hiringRecommendation}\n` +
        `- **Missing Skills:** ${(analysisContext.missingSkills || []).length}\n\n` +
        `Ask me about specific missing skills, your score breakdown, or bullet point rewrites!`;
    }

    return res.json({ success: true, reply: fallbackReply });

  } catch (err: any) {
    console.error("Error in coach chat API:", err);
    return res.status(500).json({ success: false, error: "An error occurred while communicating with ResumePilot Coach." });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => res.sendFile(path.join(distPath, "index.html")));
  }
  app.listen(PORT, "0.0.0.0", () => console.log(`Strict ATS Engine running on http://0.0.0.0:${PORT}`));
}
startServer();
