import React from 'react';
import { Page } from '../types';
import { Sparkles, CheckCircle2, Lock, HelpCircle } from 'lucide-react';

interface FooterProps {
  setCurrentPage: (page: Page) => void;
}

export const Footer: React.FC<FooterProps> = ({ setCurrentPage }) => {
  return (
    <footer className="bg-white/80 dark:bg-slate-950/80 text-slate-600 dark:text-slate-400 border-t border-slate-200/80 dark:border-slate-800/80 pt-12 pb-8 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-slate-100 dark:border-slate-800">
          
          {/* Col 1: Brand */}
          <div className="space-y-4 md:col-span-1">
            <div 
              onClick={() => setCurrentPage('home')}
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg text-slate-900 dark:text-white tracking-tight">
                Resume<span className="text-indigo-600 dark:text-indigo-400">Pilot</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400 font-medium">
              A rule-based resume analyzer built to identify common parsing, formatting, and keyword gaps before you apply.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Private & Confidential Workspace</span>
            </div>
          </div>

          {/* Col 2: Core Platform Pages */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
              Product & Features
            </h4>
            <ul className="space-y-2 text-sm font-medium">
              <li>
                <button 
                  onClick={() => setCurrentPage('home')} 
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  Home Page
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setCurrentPage('analyzer')} 
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Resume Analyzer</span>
                  <span className="px-1.5 py-0.2 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[10px] rounded-full font-bold">AI</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setCurrentPage('saved')} 
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  Saved Analyses
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setCurrentPage('pricing')} 
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  Pricing Tiers & Credits
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Account & Support */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
              Account & Help
            </h4>
            <ul className="space-y-2 text-sm font-medium">
              <li>
                <button 
                  onClick={() => setCurrentPage('signin')} 
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  Sign In / Account Access
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setCurrentPage('settings')} 
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  Account Settings
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setCurrentPage('privacy-help')} 
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  Privacy Policy & Terms
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setCurrentPage('privacy-help')} 
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>Help & Support Center</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Trust & Method */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
              ATS Methodology
            </h4>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400 font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                <span>Designed for ATS Standards</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed font-medium">
                Evaluates standard resume layout, section headings, and keyword alignment used by recruitment tools.
              </p>
            </div>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-4">
          <p>© {new Date().getFullYear()} ResumePilot Inc. All rights reserved. Engineered for Career Success.</p>
          <div className="flex items-center gap-6 font-medium">
            <button onClick={() => setCurrentPage('privacy-help')} className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
              Privacy Policy
            </button>
            <button onClick={() => setCurrentPage('privacy-help')} className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
              Terms of Service
            </button>
            <button onClick={() => setCurrentPage('privacy-help')} className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
              Contact Support
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
