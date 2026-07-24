/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Page, UserProfile, AnalysisResult } from './types';

/**
 * Validates resume text for minimum length and readability/complexity.
 * Returns false if the text is empty, corrupted (mojibake), or below the minimum character count.
 */
export function validateResumeText(text: string, minCharCount: number = 10): boolean {
  if (!text || typeof text !== "string") return false;
  const trimmed = text.trim();
  if (trimmed.length < minCharCount) return false;

  // 1. Instantly reject if there are Unicode replacement characters (decoding failure)
  if (trimmed.includes('\uFFFD')) return false;

  // 2. Check ratio of standard readable characters to prevent mojibake/binary strings
  // This matches standard alphanumeric characters, whitespaces, and common punctuation.
  const standardChars = trimmed.match(/[a-zA-Z0-9\s.,;:!?"'()\[\]{}\-–—/|\\@#$%^&*+~=<>]/g) || [];
  const standardRatio = standardChars.length / trimmed.length;

  // If less than 65% of the document is standard readable text, it is corrupted font encoding
  if (standardRatio < 0.65) return false;

  // 3. Ensure there are at least some legitimate standard words
  const words = trimmed.match(/[a-zA-Z]{3,}/g) || [];
  if (words.length < 5) return false;

  // 4. Check for excessive repetitive character sequences (e.g. "aaaaaaaaaaaaaa")
  if (/(.)\1{20,}/.test(trimmed)) return false;

  return true;
}
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { AnalyzerPage } from './components/AnalyzerPage';
import { ResultsPage } from './components/ResultsPage';
import { PricingPage } from './components/PricingPage';
import { SignInPage } from './components/SignInPage';
import { SavedAnalysesPage } from './components/SavedAnalysesPage';
import { AccountSettingsPage } from './components/AccountSettingsPage';
import { PrivacyHelpPage } from './components/PrivacyHelpPage';
import { ToastContainer, ToastMessage } from './components/Toast';
import { motion, AnimatePresence } from 'motion/react';
import { AuroraBackground, linearEasing } from './components/PremiumUI';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>(() => {
    const hash = window.location.hash.replace('#', '') as Page;
    const validPages: Page[] = ['home', 'analyzer', 'results', 'pricing', 'signin', 'saved', 'settings', 'privacy-help'];
    return validPages.includes(hash) ? hash : 'home';
  });
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);

  // Global Theme State: 'light' | 'dark'
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('resumepilot_theme');
    if (saved === 'light' || saved === 'dark') return saved;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    window.history.replaceState({ page: currentPage }, '', `#${currentPage}`);

    const handlePopState = (event: PopStateEvent) => {
      if (event.state && event.state.page) {
        setCurrentPage(event.state.page); // Navigate back in React without reloading
      } else {
        const hash = window.location.hash.replace('#', '') as Page;
        const validPages: Page[] = ['home', 'analyzer', 'results', 'pricing', 'signin', 'saved', 'settings', 'privacy-help'];
        setCurrentPage(validPages.includes(hash) ? hash : 'home');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigatePage = (page: Page) => {
    if (page !== currentPage) {
      setCurrentPage(page);
      window.history.pushState({ page }, '', `#${page}`);
      window.scrollTo({ top: 0, behavior: 'smooth' }); // Optional: Scroll to top on page change
    }
  };

  useEffect(() => {
    localStorage.setItem('resumepilot_theme', theme);
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.removeAttribute('data-theme');
    if (theme === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    } else {
      root.classList.add('light');
      root.setAttribute('data-theme', 'light');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Global Font Size State: 'small' | 'medium' | 'large'
  const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large'>(() => {
    const saved = localStorage.getItem('resumepilot_fontsize');
    if (saved === 'small' || saved === 'medium' || saved === 'large') return saved;
    return 'medium';
  });

  useEffect(() => {
    localStorage.setItem('resumepilot_fontsize', fontSize);
    document.documentElement.setAttribute('data-font-size', fontSize);
  }, [fontSize]);

  const handleUpdateFontSize = (newSize: 'small' | 'medium' | 'large') => {
    setFontSize(newSize);
    if (user) {
      setUser({ ...user, fontSizePreference: newSize });
    }
  };

  // User state
  const [user, setUser] = useState<UserProfile | null>(() => {
    const stored = localStorage.getItem('resumepilot_user');
    if (stored) {
      try { return JSON.parse(stored); } catch (e) { console.error(e); }
    }
    // Default logged-in candidate profile for seamless preview
    return {
      id: 'usr-pro-1',
      name: 'Alex Rivera',
      email: 'alex.rivera@techcorp.com',
      plan: 'pro',
      scansUsed: 1,
      scansLimit: 9999,
      defaultResumeText: 'ALEX RIVERA\nSenior Software Engineer\nalex.rivera@email.com',
      createdAt: new Date().toISOString()
    };
  });

  // Active Analysis Result
  const [activeAnalysis, setActiveAnalysis] = useState<AnalysisResult | null>(null);

  // Saved Analyses list
  const [savedAnalyses, setSavedAnalyses] = useState<AnalysisResult[]>(() => {
    const stored = localStorage.getItem('resumepilot_saved_scans');
    if (stored) {
      try { return JSON.parse(stored); } catch (e) { console.error(e); }
    }
    // Seed default saved analysis
    return [
      {
        id: 'scan-seed-1',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        jobTitle: 'Senior Full Stack Lead',
        companyName: 'TechCorp Global',
        overallScore: 88,
        matchBreakdown: {
          keywordMatchScore: 92,
          experienceAlignmentScore: 86,
          skillsGapScore: 84,
          formattingScore: 90
        },
        summaryVerdict: 'Your resume demonstrates outstanding alignment with the Senior Full Stack Engineering Lead role at TechCorp Global. Incorporating missing infrastructure keywords will maximize top-tier recruiter visibility.',
        strengths: [
          'High density of relevant React, TypeScript, and Node.js technologies',
          'Quantified impact metric bullets (38% speed reduction, $2M ARR lift)',
          'Clean ATS-compliant single column layout'
        ],
        weaknesses: [
          'Missing Kubernetes and GraphQL explicit keyword mentions',
          'Could expand on cross-functional team leadership size'
        ],
        missingKeywords: [
          { keyword: 'GraphQL', category: 'technical', importance: 'high', contextTip: 'Add GraphQL schema design to work experience bullets.' },
          { keyword: 'Kubernetes', category: 'technical', importance: 'high', contextTip: 'Mention container orchestration experience under cloud skills.' },
          { keyword: 'CI/CD Pipelines', category: 'technical', importance: 'medium', contextTip: 'Highlight GitHub Actions automated deployments.' }
        ],
        bulletImprovements: [
          {
            id: 'b-seed-1',
            original: 'Responsible for building frontend web features and fixing bugs.',
            improved: 'Spearheaded high-performance frontend architecture using React & TypeScript, boosting page load speeds by 38% and driving a 14% conversion lift.',
            impactScore: 94,
            category: 'metrics',
            explanation: 'Replaced passive phrasing with strong action verbs and quantified conversion metrics.'
          }
        ],
        sectionCritiques: [
          {
            sectionName: 'Work Experience',
            score: 90,
            status: 'excellent',
            highlights: ['Strong metric achievements'],
            recommendations: ['Add team size context to leadership bullets']
          }
        ],
        interviewQuestions: [
          {
            question: 'How do you approach optimizing React state management in large scale applications?',
            category: 'technical',
            difficulty: 'hard',
            suggestedAnswerStrategy: 'Discuss memoization, Context API vs Redux, and minimizing unnecessary render cycles.'
          }
        ],
        formatChecklist: [
          { id: 'f1', label: 'Single Column Layout', passed: true, tip: 'Multi-column tables can confuse ATS parsers.' },
          { id: 'f2', label: 'Standard Section Headings', passed: true, tip: 'Use Experience, Education, and Skills.' }
        ]
      }
    ];
  });

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts((prev) => [...prev, { id, text, type }]);
  }, []);

  const handleDismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync state to local storage
  useEffect(() => {
    if (user) {
      localStorage.setItem('resumepilot_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('resumepilot_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('resumepilot_saved_scans', JSON.stringify(savedAnalyses));
  }, [savedAnalyses]);

  // Auth Handlers
  const handleSignIn = (newUser: UserProfile) => {
    setUser(newUser);
  };

  const handleSignOut = () => {
    setUser(null);
    addToast('Signed out of account.', 'info');
    navigatePage('home');
  };

  const handleUpdateUser = (updated: Partial<UserProfile>) => {
    if (!user) return;
    setUser({ ...user, ...updated });
  };

  // Upgrades plan ONLY after server verification
  const handleUpgradePlan = (updatedUser: UserProfile) => {
    setUser(updatedUser);
    addToast(`Successfully verified payment and upgraded to ${updatedUser.plan.toUpperCase()} Plan!`, 'success');
  };

  // Analysis Handlers
  const handleAnalysisComplete = (result: AnalysisResult) => {
    setActiveAnalysis(result);
    if (user && user.plan === 'free') {
      setUser({
        ...user,
        scansUsed: user.scansUsed + 1
      });
    }
  };

  const handleSaveAnalysis = (result: AnalysisResult) => {
    setSavedAnalyses((prev) => {
      if (prev.some((s) => s.id === result.id)) return prev;
      return [result, ...prev];
    });
  };

  const handleDeleteAnalysis = (id: string) => {
    setSavedAnalyses((prev) => prev.filter((s) => s.id !== id));
  };

  const isAnalysisSaved = activeAnalysis ? savedAnalyses.some((s) => s.id === activeAnalysis.id) : false;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between selection:bg-indigo-600 selection:text-white font-sans transition-colors duration-200">
      <AuroraBackground />
      {/* Navbar with Theme Toggle Switch */}
      <Navbar
        currentPage={currentPage}
        setCurrentPage={navigatePage}
        user={user}
        onSignOut={handleSignOut}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Main Page View Routing with Animated Route Transitions */}
      <main className="flex-1 overflow-x-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            // Linear style: Short translate, fast duration, exponential ease
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ 
              duration: 0.35, 
              ease: linearEasing 
            }}
            className="w-full"
          >
            {currentPage === 'home' && (
              <HomePage
                setCurrentPage={navigatePage}
                onSelectPreset={(presetId) => setSelectedPresetId(presetId)}
              />
            )}

            {currentPage === 'analyzer' && (
              <AnalyzerPage
                user={user}
                setCurrentPage={navigatePage}
                onAnalysisComplete={handleAnalysisComplete}
                selectedPresetId={selectedPresetId}
                addToast={addToast}
              />
            )}

            {currentPage === 'results' && (
              <ResultsPage
                analysis={activeAnalysis}
                user={user}
                setCurrentPage={navigatePage}
                onSaveAnalysis={handleSaveAnalysis}
                isSaved={isAnalysisSaved}
                addToast={addToast}
              />
            )}

            {currentPage === 'pricing' && (
              <PricingPage
                user={user}
                setCurrentPage={navigatePage}
                onUpgradePlan={handleUpgradePlan}
                addToast={addToast}
              />
            )}

            {currentPage === 'signin' && (
              <SignInPage
                setCurrentPage={navigatePage}
                onSignIn={handleSignIn}
                addToast={addToast}
              />
            )}

            {currentPage === 'saved' && (
              <SavedAnalysesPage
                savedAnalyses={savedAnalyses}
                setCurrentPage={navigatePage}
                onSelectResult={(result) => setActiveAnalysis(result)}
                onDeleteAnalysis={handleDeleteAnalysis}
                addToast={addToast}
              />
            )}

            {currentPage === 'settings' && (
              <AccountSettingsPage
                user={user}
                setCurrentPage={navigatePage}
                onUpdateUser={handleUpdateUser}
                addToast={addToast}
                fontSize={fontSize}
                onUpdateFontSize={handleUpdateFontSize}
              />
            )}

            {currentPage === 'privacy-help' && (
              <PrivacyHelpPage
                setCurrentPage={navigatePage}
                addToast={addToast}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <Footer setCurrentPage={navigatePage} />

      {/* Toast System */}
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />

    </div>
  );
}
