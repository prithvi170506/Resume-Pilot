import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AnalysisResult } from '../types';
import { SpotlightCard, TiltCard, linearEasing } from './PremiumUI';

export const WhatIfSimulator: React.FC<{ analysis: AnalysisResult }> = ({ analysis }) => {
  const [simulatedFixes, setSimulatedFixes] = useState<Set<string>>(new Set());
  const potentialPointsPerFix = Math.floor((100 - analysis.overallScore) / Math.max(1, (analysis.missingKeywords?.length || 1)));
  const simulatedScore = Math.min(99, analysis.overallScore + (simulatedFixes.size * potentialPointsPerFix));
  
  const toggleFix = (keyword: string) => {
    setSimulatedFixes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(keyword)) newSet.delete(keyword); else newSet.add(keyword);
      return newSet;
    });
  };
  
  if (!analysis.missingKeywords || analysis.missingKeywords.length === 0) return null;
  
  return (
    <TiltCard className="p-8 rounded-[2rem] bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/20 shadow-xl overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
        <div className="md:col-span-4 flex flex-col items-center justify-center space-y-2">
          <div className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 font-mono">Potential Score</div>
          <motion.div key={simulatedScore} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 400, damping: 30 }} className="text-7xl font-black text-slate-900 dark:text-white font-mono drop-shadow-[0_0_20px_rgba(99,102,241,0.5)]">
            {simulatedScore}%
          </motion.div>
          <div className="text-sm text-indigo-600 dark:text-indigo-300 font-bold">+{simulatedScore - analysis.overallScore} Points Unlocked</div>
        </div>
        <div className="md:col-span-8 space-y-5">
          <div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">"What-If" Score Simulator</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Toggle the missing skills below to see how they impact your ATS ranking.</p>
          </div>
          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-3 custom-scrollbar">
            {analysis.missingKeywords.map((kw, idx) => {
              const isFixed = simulatedFixes.has(kw.keyword);
              return (
                <motion.div 
                  key={idx} onClick={() => toggleFix(kw.keyword)} whileTap={{ scale: 0.98 }}
                  className={`flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer ${isFixed ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/30' : 'bg-slate-50 border-slate-200 hover:bg-slate-100 dark:bg-slate-800/40 dark:border-white/5 dark:hover:bg-slate-800'}`}
                >
                  <span className={`text-sm font-bold ${isFixed ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-200'}`}>Add "{kw.keyword}"</span>
                  <div className={`w-12 h-6 rounded-full p-1 transition-colors ${isFixed ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'}`}>
                    <motion.div layout className="w-4 h-4 bg-white rounded-full shadow-sm" animate={{ x: isFixed ? 24 : 0 }} transition={{ type: "spring", stiffness: 500, damping: 30 }} />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </TiltCard>
  );
};
