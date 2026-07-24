import React, { useState, useEffect } from 'react';
import { Page, ReviewItem } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  CheckCircle2, 
  FileText, 
  Search, 
  TrendingUp, 
  Lock, 
  ChevronDown, 
  Star,
  MessageSquare,
  FileCheck,
  AlertCircle,
  HelpCircle,
  ArrowDown
} from 'lucide-react';
import { linearEasing, TiltCard, MagneticButton } from './PremiumUI';

interface HomePageProps {
  setCurrentPage: (page: Page) => void;
  onSelectPreset?: (presetId: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ setCurrentPage, onSelectPreset }) => {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(true);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // Fetch verified approved reviews from server API
  useEffect(() => {
    fetch('/api/reviews')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
        }
        setIsLoadingReviews(false);
      })
      .catch((err) => {
        console.warn('Could not load reviews:', err);
        setIsLoadingReviews(false);
      });
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const faqItems = [
    {
      question: 'How does the ATS Readiness Score work?',
      answer: 'ResumePilot uses deterministic rule-based checks to scan your resume text against core ATS standards: layout structure, standard section headings, contact information completeness, date consistency, and target keyword matches from job descriptions.'
    },
    {
      question: 'Does a high score guarantee an interview?',
      answer: 'No tool can guarantee job interviews. Our score provides realistic guidance based on standard ATS parsing rules and recruiter preferences. Final hiring decisions depend on human evaluation and specific employer requirements.'
    },
    {
      question: 'Is my resume data kept private?',
      answer: 'Yes. Your uploaded document and resume text are processed solely to calculate your score and critique. We do not sell or share your personal information, and you can clear your workspace data at any time.'
    },
    {
      question: 'What document formats are supported?',
      answer: 'ResumePilot supports PDF (.pdf), Microsoft Word (.docx), plain text (.txt), and Markdown (.md) files up to 10MB.'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16 text-slate-800 dark:text-slate-100">
      {/* 1. PREMIUM ORCHESTRATED HERO SECTION */}
      <motion.section 
        initial="hidden"
        animate="show"
        variants={{
          hidden: { opacity: 0 },
          show: {
            opacity: 1,
            transition: { staggerChildren: 0.04, delayChildren: 0.05 } // Micro-stagger
          }
        }}
        className="text-center space-y-7 max-w-4xl mx-auto pt-4 sm:pt-10"
      >
        {/* Badge Reveal */}
        <motion.div 
          variants={{
            hidden: { opacity: 0, y: 12, filter: 'blur(4px)' },
            show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.6, ease: linearEasing } }
          }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-800/40 backdrop-blur-md border border-white/[0.08] text-slate-300 text-xs font-semibold shadow-sm"
        >
          <ShieldCheck className="w-4 h-4 text-indigo-400" />
          <span className="tracking-wide">Rule-based ATS Analysis</span>
        </motion.div>

        {/* Cinematic Headline */}
        <motion.h1 
          variants={{
            hidden: { opacity: 0, y: 20, filter: 'blur(6px)' },
            show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: linearEasing } }
          }}
          className="text-4xl sm:text-6xl lg:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 tracking-tight leading-[1.05] pb-2"
        >
          Understand how ready your resume is for the algorithm.
        </motion.h1>

        {/* Supporting Text */}
        <motion.p 
          variants={{
            hidden: { opacity: 0, y: 12, filter: 'blur(4px)' },
            show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.6, ease: linearEasing } }
          }}
          className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed font-medium max-w-2xl mx-auto"
        >
          ResumePilot audits structural readability, format integrity, and exact job-description keyword overlaps used by modern HR parsers.
        </motion.p>

        {/* Buttons */}
        <motion.div 
          variants={{
            hidden: { opacity: 0, y: 12 },
            show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: linearEasing } }
          }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
        >
          <MagneticButton
            onClick={() => setCurrentPage('analyzer')}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 dark:bg-white text-white dark:text-slate-900 font-bold text-sm shadow-[0_0_20px_rgba(79,70,229,0.15)] dark:shadow-[0_0_20px_rgba(255,255,255,0.15)] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-300 dark:text-slate-900" />
            Scan my resume
          </MagneticButton>
          
          <MagneticButton
            onClick={() => scrollToSection('scoring-works')}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-white font-bold text-sm border border-slate-200/80 dark:border-white/[0.08] flex items-center justify-center gap-2 cursor-pointer"
          >
            View Methodology
            <ArrowDown className="w-4 h-4" />
          </MagneticButton>
        </motion.div>

        {/* Lock note */}
        <motion.div
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { delay: 0.6 } } }} 
           className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-500 font-medium pt-2"
        >
          <Lock className="w-3.5 h-3.5 text-indigo-500" />
          <span>Locally processed. 100% private.</span>
        </motion.div>
      </motion.section>

      {/* 2. INTERACTIVE RESUME REPORT PREVIEW */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.4 }}
        className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Sample ATS Scan Report</h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Example breakdown for a Senior Software Engineer candidate
            </p>
          </div>

          <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold border border-emerald-200 dark:border-emerald-800">
            Score: 85 / 100
          </span>
        </div>

        {/* Report Preview Breakdown Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div 
            whileHover={{ y: -2 }}
            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-slate-900 dark:text-white">Structure & Formatting</span>
              <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">25 / 25 pts</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
              <motion.div initial={{ width: 0 }} whileInView={{ width: '100%' }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="bg-emerald-500 h-full" />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Single-column layout, clear standard headings detected.</p>
          </motion.div>

          <motion.div 
            whileHover={{ y: -2 }}
            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-slate-900 dark:text-white">Required Sections</span>
              <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">20 / 20 pts</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
              <motion.div initial={{ width: 0 }} whileInView={{ width: '100%' }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.1 }} className="bg-emerald-500 h-full" />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Experience, Education, and Skills sections present.</p>
          </motion.div>

          <motion.div 
            whileHover={{ y: -2 }}
            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-slate-900 dark:text-white">Job Keyword Match</span>
              <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">20 / 30 pts</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
              <motion.div initial={{ width: 0 }} whileInView={{ width: '66%' }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.2 }} className="bg-amber-500 h-full" />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Missing keywords: "TypeScript", "CI/CD Pipeline".</p>
          </motion.div>
        </div>

        {/* Preset Loader Link inside Sample */}
        <div className="pt-2 text-center">
          <button
            onClick={() => {
              if (onSelectPreset) onSelectPreset('fullstack');
              setCurrentPage('analyzer');
            }}
            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer inline-flex items-center gap-1"
          >
            <span>Try this sample resume scan in the Analyzer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </motion.section>

      {/* 3. THREE-STEP EXPLANATION */}
      <section className="space-y-8">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Simple 3-Step Process
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            How ResumePilot helps you prepare your candidate document.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <TiltCard className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-extrabold flex items-center justify-center text-base">
              1
            </div>
            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">Upload Your Resume</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
              Paste text or upload PDF/DOCX files. Option to paste a job description for keyword alignment.
            </p>
          </TiltCard>

          <TiltCard className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-extrabold flex items-center justify-center text-base">
              2
            </div>
            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">Review ATS Checks</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
              Get an instant rule-based Readiness Score breaking down formatting, section titles, and dates.
            </p>
          </TiltCard>

          <TiltCard className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-extrabold flex items-center justify-center text-base">
              3
            </div>
            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">Improve Weak Areas</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
              Incorporate missing keywords, rewrite bullet points with action verbs, and fix layout gaps.
            </p>
          </TiltCard>
        </div>
      </section>

      {/* INDUSTRY BENCHMARKS & EDUCATIONAL INSIGHTS */}
      <section className="space-y-6">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-bold font-mono">
            <TrendingUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Role-Specific ATS Insights</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Industry ATS Benchmarks & Guidance
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 font-normal">
            Understand how candidate resumes score across different professional domains and standard ATS filters.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase">Tech & Engineering</span>
              <span className="text-xs font-extrabold font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">82% Avg</span>
            </div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Software Engineer</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Top technical resumes emphasize language stacks, cloud frameworks, and concrete system performance benchmarks (e.g., latency, active sessions).
            </p>
          </div>

          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase">Product & Strategy</span>
              <span className="text-xs font-extrabold font-mono text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">80% Avg</span>
            </div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Product Manager</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Leading PM resumes align agile roadmap execution, cross-functional team sizes, product adoption growth %, and revenue metrics.
            </p>
          </div>

          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase">Data & Analytics</span>
              <span className="text-xs font-extrabold font-mono text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-800">78% Avg</span>
            </div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Data Scientist</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Data resumes stand out when highlighting statistical modeling libraries (Python, SQL), dataset volumes, and predictive accuracy percentages.
            </p>
          </div>

          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase">Growth & Sales</span>
              <span className="text-xs font-extrabold font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">81% Avg</span>
            </div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Marketing Manager</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Focuses on campaign ROI, conversion rates, customer acquisition cost (CAC) improvements, and digital tool ecosystem keywords.
            </p>
          </div>
        </div>
      </section>

      {/* 4. TRUST AND PRIVACY / HOW THE SCORE WORKS */}
      <section id="scoring-works" className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Transparent Methodology</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            How the ATS Readiness Score Works
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-normal max-w-2xl">
            ResumePilot uses deterministic rules to evaluate standard resume structure. Results are guidance based on standard recruitment best practices, not a guarantee of employer hiring outcomes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
            <p className="font-bold text-slate-900 dark:text-white text-sm">Resume Parsing Quality</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">Verifies readable text stream without image-only corruption.</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
            <p className="font-bold text-slate-900 dark:text-white text-sm">Required Sections</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">Checks for standard Work Experience, Education, and Skills headings.</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
            <p className="font-bold text-slate-900 dark:text-white text-sm">Contact Information</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">Ensures email address, phone number, and location presence.</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
            <p className="font-bold text-slate-900 dark:text-white text-sm">ATS-Safe Formatting</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">Prefers single-column structure and standard font formatting.</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
            <p className="font-bold text-slate-900 dark:text-white text-sm">Date Consistency</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">Audits employment timeline formatting for chronological clarity.</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
            <p className="font-bold text-slate-900 dark:text-white text-sm">Job Keyword Coverage</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">Compares candidate skills against target job description terms.</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
          <p className="font-bold text-slate-800 dark:text-slate-200 mb-1">Disclaimer</p>
          <p>
            Different employers use different ATS software and custom configurations. ResumePilot does not claim to reproduce every employer’s private ATS system.
          </p>
        </div>
      </section>

      {/* 5. VERIFIED REVIEWS ONLY */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Verified Candidate Feedback</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Real reviews submitted by users after checking their resume.</p>
          </div>
          <MessageSquare className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
        </div>

        {isLoadingReviews ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Loading candidate feedback...
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No reviews submitted yet</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto font-normal">
              Be the first to share your experience! Run an analysis on your resume and leave feedback on the results page.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-normal italic">
                  "{rev.reviewText}"
                </p>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 font-medium">
                  <span>{rev.authorName || 'Verified Candidate'}</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified User
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 6. SMALL FAQ SECTION */}
      <section className="space-y-6">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Frequently Asked Questions</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Everything you need to know about resume readiness checking.</p>
        </div>

        <div className="space-y-3 max-w-3xl mx-auto">
          {faqItems.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between font-bold text-sm text-slate-900 dark:text-white cursor-pointer"
                >
                  <span>{item.question}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal border-t border-slate-100 dark:border-slate-800 pt-3">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. FINAL CTA */}
      <section className="p-8 sm:p-12 rounded-3xl bg-indigo-600 text-white text-center space-y-6 shadow-md">
        <div className="space-y-2 max-w-xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Ready to Check Your Resume?</h2>
          <p className="text-sm text-indigo-100 font-normal">
            Run a free rule-based ATS readiness check in seconds.
          </p>
        </div>

        <button
          onClick={() => setCurrentPage('analyzer')}
          className="px-8 py-4 rounded-2xl bg-white text-indigo-700 font-extrabold text-base shadow-lg hover:bg-indigo-50 transition-colors inline-flex items-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-5 h-5 text-indigo-600" />
          <span>Check my resume now</span>
          <ArrowRight className="w-5 h-5 text-indigo-600" />
        </button>
      </section>

    </div>
  );
};
