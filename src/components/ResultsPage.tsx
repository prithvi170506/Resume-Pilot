import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Page, UserProfile, AnalysisResult } from '../types';
import { CoachChatbot } from './CoachChatbot';
import { WhatIfSimulator } from './WhatIfSimulator';
import { motion, AnimatePresence, animate } from 'motion/react';
import {
   BookmarkCheck, Download, Share2, Check, CheckCircle2, AlertCircle, ArrowLeft, 
   TrendingUp, Target, HelpCircle, FileCheck2, RefreshCw, ChevronDown, ChevronUp, 
   ListTodo, Copy, Star, MessageSquare, Info, Sparkles, Award, UserX
} from 'lucide-react';

interface ResultsPageProps {
  analysis: AnalysisResult | null;
  user: UserProfile | null;
  setCurrentPage: (page: Page) => void;
  onSaveAnalysis: (result: AnalysisResult) => void;
  isSaved?: boolean;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

const ExpandableText: React.FC<{ text: string; maxWords?: number }> = ({ text, maxWords = 18 }) => {
  const [expanded, setExpanded] = useState(false);
  const words = text.split(/\s+/);
  if (words.length <= maxWords) return <span>{text}</span>;
  const truncated = words.slice(0, maxWords).join(' ') + '...';
  return (
    <span>
      {expanded ? text : truncated}{' '}
      <button onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }} className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline text-xs cursor-pointer">
        {expanded ? 'Read less' : 'Read more'}
      </button>
    </span>
  );
};

const AnimatedScoreGauge: React.FC<{ score: number }> = ({ score }) => {
  const [displayScore, setDisplayScore] = useState(0);
  useEffect(() => {
    const controls = animate(0, score, { duration: 2, ease: "easeOut", onUpdate: (value) => setDisplayScore(Math.round(value)) });
    return () => controls.stop();
  }, [score]);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const getStrokeColor = (val: number) => val >= 80 ? '#10b981' : val >= 65 ? '#6366f1' : val >= 50 ? '#f59e0b' : '#f43f5e';
  
  return (
    <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
      <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={radius} stroke="currentColor" strokeWidth="10" className="text-slate-200 dark:text-slate-800" fill="transparent" />
        <motion.circle cx="60" cy="60" r={radius} stroke={getStrokeColor(displayScore)} strokeWidth="10" strokeDasharray={circumference} initial={{ strokeDashoffset: circumference }} animate={{ strokeDashoffset: circumference - (score / 100) * circumference }} transition={{ duration: 2, ease: "easeOut" }} strokeLinecap="round" fill="transparent" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <motion.span initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, delay: 0.2 }} className="text-3xl font-extrabold font-mono tracking-tight text-slate-900 dark:text-white">
          {displayScore}
        </motion.span>
      </div>
    </div>
  );
};

export const ResultsPage: React.FC<ResultsPageProps> = ({ analysis, user, setCurrentPage, onSaveAnalysis, isSaved = false, addToast }) => {
  const [activeTab, setActiveTab] = useState<'rules' | 'keywords' | 'bullets'>('rules');
  const [copiedBulletId, setCopiedBulletId] = useState<string | null>(null);
  const [isCoachOpen, setIsCoachOpen] = useState(false);
  const [showShareCardModal, setShowShareCardModal] = useState(false);

  if (!analysis) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6 text-slate-800 dark:text-slate-200">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-800 flex items-center justify-center mx-auto text-indigo-600 dark:text-indigo-400 shadow-xs"><FileCheck2 className="w-8 h-8" /></div>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">No Active Scan Result Found</h2>
        <button onClick={() => setCurrentPage('analyzer')} className="px-6 py-3 rounded-full bg-indigo-600 text-white font-bold cursor-pointer">Go to Resume Analyzer</button>
      </div>
    );
  }

  const getRecBadge = (rec?: string) => {
    switch(rec) {
      case 'Highly Recommended': return 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-500 dark:border-emerald-500/20';
      case 'Recommended': return 'bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20';
      case 'Consider': return 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/10 dark:text-amber-500 dark:border-amber-500/20';
      case 'Not Recommended': return 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-500/10 dark:text-rose-500 dark:border-rose-500/20';
      default: return 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-10 text-slate-800 dark:text-slate-100">
      
      {/* Navbar Actions */}
      <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/80 dark:border-white/[0.06] shadow-sm flex flex-col sm:flex-row justify-between gap-4">
        <div className="space-y-1">
          <button onClick={() => setCurrentPage('analyzer')} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"><ArrowLeft className="w-4 h-4" /> Back to Analyzer</button>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{analysis.jobTitle} ATS Check</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => setShowShareCardModal(true)} className="px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors text-slate-700 dark:text-slate-300 font-extrabold text-sm flex items-center gap-2 cursor-pointer shadow-sm"><Share2 className="w-4 h-4" /> Share Score</button>
          <button onClick={() => setIsCoachOpen(!isCoachOpen)} className="px-4 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 transition-colors text-white font-extrabold text-sm flex items-center gap-2 cursor-pointer shadow-lg"><Sparkles className="w-4 h-4 text-amber-300" /> Ask Coach</button>
        </div>
      </div>

      {/* 1. EXECUTIVE RECRUITER SUMMARY */}
      <div className="p-8 rounded-[2rem] bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/80 dark:border-white/[0.06] shadow-xl space-y-6">
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/[0.06] pb-4">
          <span className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Fortune 500 ATS Evaluation</span>
          
          <div className="flex items-center gap-3">
             <span className="text-xs font-bold text-slate-500">Hiring Decision:</span>
             <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider border shadow-sm ${getRecBadge(analysis.hiringRecommendation)}`}>
               {analysis.hiringRecommendation || "Evaluating"}
             </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-4 flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-white/[0.02] rounded-3xl border border-slate-200 dark:border-white/[0.04]">
            <AnimatedScoreGauge score={analysis.overallScore} />
            <div className="mt-4 text-center">
              <span className="text-sm font-black text-slate-900 dark:text-white">Strict ATS Score</span>
            </div>
          </div>

          <div className="md:col-span-8 space-y-4">
            <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <UserX className="w-5 h-5 text-indigo-500" /> Executive Recruiter Summary
            </h3>
            <div className="bg-slate-50 dark:bg-white/[0.02] p-5 rounded-2xl border border-slate-200 dark:border-white/[0.04]">
              <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed font-medium italic">
                "{analysis.recruiterSummary || analysis.summaryVerdict}"
              </p>
            </div>
          </div>
        </div>
      </div>

      <WhatIfSimulator analysis={analysis} />

      {/* 2. DETAILED BREAKDOWN TABS */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto pb-2">
          {[
            { id: 'rules', label: 'Strict Rubric Breakdown (40/25/15/10/5/5)', icon: <FileCheck2 className="w-4 h-4 text-indigo-500" /> },
            { id: 'bullets', label: 'AI Bullet Optimizer', icon: <TrendingUp className="w-4 h-4 text-emerald-500" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer ${activeTab === tab.id ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-white'}`}
            >
              {tab.icon} <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'rules' && (
            <motion.div key="rules" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="p-8 rounded-[2rem] bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/[0.06] shadow-sm">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-6">Recruiter Algorithm Weights</h3>
              <div className="divide-y divide-slate-200 dark:divide-white/[0.06] border border-slate-200 dark:border-white/[0.06] rounded-2xl overflow-hidden bg-slate-50 dark:bg-white/[0.02]">
                {(analysis.ruleCategoryScores || []).map((cat, idx) => (
                  <div key={idx} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <span className="font-bold text-slate-900 dark:text-white text-base">{cat.name}</span>
                      <p className="text-sm text-slate-600 dark:text-slate-400">{cat.details}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className={`text-lg font-black font-mono ${cat.pointsEarned < (cat.maxPoints / 2) ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                        {cat.pointsEarned} <span className="text-sm text-slate-500">/ {cat.maxPoints} pts</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'bullets' && (
             <motion.div key="bullets" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="p-8 rounded-[2rem] bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/[0.06] space-y-6">
               <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Bullet Point Rewriter</h3>
               <div className="space-y-4">
                 {(analysis.bulletImprovements || []).map((b) => (
                   <div key={b.id} className="p-5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] space-y-3">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                       <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 dark:bg-rose-500/10 dark:border-rose-500/20 space-y-1">
                         <span className="font-bold text-rose-600 dark:text-rose-400 text-xs uppercase">Original</span>
                         <p className="text-slate-700 dark:text-slate-300 font-medium">"{b.original}"</p>
                       </div>
                       <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20 space-y-1">
                         <span className="font-bold text-emerald-700 dark:text-emerald-400 text-xs uppercase">Optimized</span>
                         <p className="text-emerald-800 dark:text-emerald-200 font-bold">"{b.improved}"</p>
                       </div>
                     </div>
                   </div>
                 ))}
               </div>
             </motion.div>
          )}
        </AnimatePresence>
      </div>

      <CoachChatbot analysis={analysis} user={user} isOpen={isCoachOpen} onClose={() => setIsCoachOpen(false)} setCurrentPage={setCurrentPage} addToast={addToast} />

      {/* SHAREABLE VISUAL CARD MODAL (PORTALED) */}
      {createPortal(
        <AnimatePresence>
          {showShareCardModal && (
            <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden p-8 flex flex-col items-center justify-center text-center space-y-6"
              >
                <button
                  onClick={() => setShowShareCardModal(false)}
                  className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors cursor-pointer"
                >
                  <AlertCircle className="w-5 h-5 opacity-0 absolute pointer-events-none" /> {/* Placeholder */}
                  <span className="sr-only">Close</span>
                  <div className="w-5 h-5 flex items-center justify-center">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </div>
                </button>
                
                <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center border border-indigo-100 dark:border-indigo-800/50">
                  <Share2 className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">Share Your Score</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Show off your ATS Readiness Score to recruiters or friends.</p>
                </div>

                <div className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-6 flex flex-col items-center justify-center space-y-4">
                  <div className="text-5xl font-black font-mono text-indigo-600 dark:text-indigo-400">{analysis.overallScore}</div>
                  <div className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest">{analysis.jobTitle || 'Resume'}</div>
                </div>

                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`I just scored ${analysis.overallScore}/100 on my resume for ${analysis.jobTitle || 'my target role'} using ATS Neural Scanner!`);
                    addToast('Copied to clipboard!', 'success');
                    setShowShareCardModal(false);
                  }}
                  className="w-full py-4 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-all shadow-lg shadow-indigo-600/20"
                >
                  Copy to Clipboard
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
};
