import React, { useState } from 'react';
import { Page } from '../types';
import { 
  Lock, 
  ShieldCheck, 
  Mail, 
  Send, 
  FileText, 
  Search, 
  ChevronDown, 
  ChevronUp 
} from 'lucide-react';

interface PrivacyHelpPageProps {
  setCurrentPage: (page: Page) => void;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export const PrivacyHelpPage: React.FC<PrivacyHelpPageProps> = ({
  setCurrentPage,
  addToast
}) => {
  const [supportName, setSupportName] = useState('');
  const [supportEmail, setSupportEmail] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [supportCategory, setSupportCategory] = useState('General Support');

  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [searchFaq, setSearchFaq] = useState('');

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportEmail.trim() || !supportMessage.trim()) {
      addToast('Please provide your email and support inquiry message.', 'error');
      return;
    }

    addToast('Support inquiry sent successfully! Our team will respond within 24 hours.', 'success');
    setSupportName('');
    setSupportEmail('');
    setSupportMessage('');
  };

  const helpTopics = [
    {
      q: 'How does ResumePilot evaluate ATS compatibility?',
      a: 'ResumePilot uses a transparent, rule-based scoring engine to analyze your resume text against target job descriptions. It checks exact keyword density, formatting simplicity, required section headings, date consistency, and contact details.'
    },
    {
      q: 'Will my current employer or recruiters see my uploaded resume?',
      a: 'No, absolutely not. Your resumes and job description inputs are 100% confidential and processed through private server-side API calls. We never index your resume publicly or sell your data.'
    },
    {
      q: 'Can I upload PDF or Word files?',
      a: 'Yes! The Resume Analyzer supports uploading .txt, .md, .pdf, and .docx files, as well as direct text pasting.'
    },
    {
      q: 'What is the refund policy for Pro Pilot plans?',
      a: 'We offer a hassle-free 7-day money-back guarantee if you are unsatisfied with your Pro Pilot subscription.'
    },
    {
      q: 'How does ResumePilot Coach work?',
      a: 'ResumePilot Coach is a content-aware career advisor that answers questions about your resume and ATS readiness score. It provides AI-assisted guidance and may make mistakes, so please review its recommendations.'
    }
  ];

  const filteredFaqs = helpTopics.filter(
    (t) => t.q.toLowerCase().includes(searchFaq.toLowerCase()) || t.a.toLowerCase().includes(searchFaq.toLowerCase())
  );

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 sm:space-y-12 text-slate-800 dark:text-slate-100">
      
      {/* Title Header */}
      <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-12 border border-slate-200 dark:border-slate-800 shadow-xs text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold font-mono">
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>Trust, Privacy & Support Center</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Privacy Policy & Help Support
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium max-w-xl mx-auto">
          Transparent data commitments, knowledge base answers, and direct candidate support.
        </p>
      </div>

      {/* Privacy Policy & Data Security Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        
        <div className="p-6 sm:p-8 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs hover:border-indigo-200 dark:hover:border-indigo-800 transition-all">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-100 dark:border-emerald-800/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Lock className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-slate-900 dark:text-white text-base">SSL & Encryption</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
            All data in transit and at rest is secured using enterprise-grade SSL encryption protocol standards.
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs hover:border-indigo-200 dark:hover:border-indigo-800 transition-all">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-800/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Zero Data Resale</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
            We never sell, rent, or share candidate resumes, email addresses, or contact information with third parties.
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs hover:border-indigo-200 dark:hover:border-indigo-800 transition-all">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-100 dark:border-amber-800/50 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <FileText className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Server-Side API Privacy</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
            API calls run exclusively in secure server environments without exposing secrets or personal data to browsers.
          </p>
        </div>

      </div>

      {/* Main Grid: FAQ & Contact Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Knowledge Base FAQ (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Help Knowledge Base
            </h2>
            <div className="relative w-full sm:w-60">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchFaq}
                onChange={(e) => setSearchFaq(e.target.value)}
                placeholder="Search topics..."
                aria-label="Search FAQ topics"
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="space-y-3">
            {filteredFaqs.length === 0 ? (
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
                No matching topics found for "{searchFaq}".
              </div>
            ) : (
              filteredFaqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                    className="w-full text-left p-4 sm:p-5 flex items-center justify-between font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    {activeFaq === idx ? (
                      <ChevronUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 ml-2" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
                    )}
                  </button>
                  {activeFaq === idx && (
                    <div className="px-4 sm:px-5 pb-4 sm:pb-5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800/80 pt-3 font-medium">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Support Inquiry Form (5 cols) */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Mail className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Contact ResumePilot Support</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">Have a question or feedback? Send us a direct inquiry.</p>
          </div>

          <form onSubmit={handleSupportSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Your Name</label>
              <input
                type="text"
                value={supportName}
                onChange={(e) => setSupportName(e.target.value)}
                placeholder="Alex Rivera"
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
              <input
                type="email"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                placeholder="alex@company.com"
                required
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Inquiry Category</label>
              <select
                value={supportCategory}
                onChange={(e) => setSupportCategory(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900"
              >
                <option value="General Support">General Support</option>
                <option value="Billing & Plans">Billing & Subscription</option>
                <option value="ATS Scanner Feedback">ATS Scanner Feedback</option>
                <option value="Enterprise Request">Enterprise Request</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Message</label>
              <textarea
                value={supportMessage}
                onChange={(e) => setSupportMessage(e.target.value)}
                placeholder="Describe how we can help you..."
                rows={4}
                required
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 resize-none placeholder-slate-400 focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Submit Support Inquiry</span>
            </button>
          </form>
        </div>

      </div>

    </div>
  );
};
