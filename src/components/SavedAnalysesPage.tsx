import React, { useState } from 'react';
import { Page, UserProfile, AnalysisResult } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import {
   BookmarkCheck,
   Search,
   Trash2,
   Sparkles,
   ArrowRight,
  Calendar,
  Building,
  TrendingUp,
  Award,
  Trophy,
  CheckCircle2,
  Target,
  BarChart3,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer
} from 'recharts';
import { SpotlightCard, MagneticButton } from './PremiumUI'; // Applying the new premium toolkit

interface SavedAnalysesPageProps {
  savedAnalyses: AnalysisResult[];
  setCurrentPage: (page: Page) => void;
  onSelectResult: (result: AnalysisResult) => void;
  onDeleteAnalysis: (id: string) => void;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export const SavedAnalysesPage: React.FC<SavedAnalysesPageProps> = ({
  savedAnalyses,
  setCurrentPage,
  onSelectResult,
  onDeleteAnalysis,
  addToast
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterScore, setFilterScore] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [timeFilter, setTimeFilter] = useState<'all' | '30' | '90'>('all');

  const filteredAnalyses = savedAnalyses.filter((scan) => {
    const matchesSearch = 
      scan.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      scan.companyName.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;
    if (filterScore === 'high') return scan.overallScore >= 80;
    if (filterScore === 'medium') return scan.overallScore >= 65 && scan.overallScore < 80;
    if (filterScore === 'low') return scan.overallScore < 65;
    return true;
  });

  const getScoreBadge = (score: number) => {
    if (score >= 80) return 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 border-emerald-500/20';
    if (score >= 65) return 'bg-amber-100 dark:bg-amber-500/10 text-amber-800 dark:text-amber-400 border-amber-500/20';
    return 'bg-rose-100 dark:bg-rose-500/10 text-rose-800 dark:text-rose-400 border-rose-500/20';
  };

  const milestones = [
    {
      id: 'first_scan',
      title: 'First Step',
      description: 'Completed your 1st ATS Resume Scan',
      icon: <Sparkles className="w-5 h-5" />,
      unlocked: savedAnalyses.length >= 1,
      requirement: '1 Scan',
    },
    {
      id: 'high_scorer',
      title: 'ATS Master',
      description: 'Achieved an ATS score of 90+ in a scan',
      icon: <Trophy className="w-5 h-5" />,
      unlocked: savedAnalyses.some((s) => s.overallScore >= 90),
      requirement: '90+ Score',
    },
    {
      id: 'scan_veteran',
      title: 'Scan Veteran',
      description: 'Analyzed 5 or more resume iterations',
      icon: <BarChart3 className="w-5 h-5" />,
      unlocked: savedAnalyses.length >= 5,
      requirement: '5 Scans',
    },
    {
      id: 'keyword_pro',
      title: 'Keyword Pro',
      description: 'Matched 10+ target job description keywords',
      icon: <Target className="w-5 h-5" />,
      unlocked: savedAnalyses.some((s) => (s.matchedKeywords || []).length >= 10),
      requirement: '10+ Keywords',
    },
    {
      id: 'vault_keeper',
      title: 'Vault Optimizer',
      description: 'Saved 3+ historical scans in vault',
      icon: <BookmarkCheck className="w-5 h-5" />,
      unlocked: savedAnalyses.length >= 3,
      requirement: '3 Saved Scans',
    },
  ];

  const sortedScans = [...savedAnalyses].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const now = new Date();
  const filteredSortedScans = sortedScans.filter((scan) => {
    if (timeFilter === 'all') return true;
    const diffDays = Math.ceil(Math.abs(now.getTime() - new Date(scan.createdAt).getTime()) / (1000 * 60 * 60 * 24));
    if (timeFilter === '30') return diffDays <= 30;
    if (timeFilter === '90') return diffDays <= 90;
    return true;
  });

  const scores = filteredSortedScans.map((s) => s.overallScore);
  const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const maxScore = scores.length > 0 ? Math.max(...scores) : 0;
  const scoreDiff = scores.length >= 2 ? scores[scores.length - 1] - scores[0] : 0;

  const chartData = filteredSortedScans.map((scan, i) => ({
    name: scan.jobTitle ? scan.jobTitle.split(' ')[0] : `Scan #${i + 1}`,
    score: scan.overallScore,
    date: new Date(scan.createdAt).toLocaleDateString(),
    fullTitle: scan.jobTitle || 'Resume Scan',
    originalData: scan,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-800 dark:text-slate-100">
      
      {/* 1. Header (Spotlight Upgraded) */}
      <SpotlightCard className="p-8 sm:p-10 rounded-[2rem] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/50 dark:border-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-sm font-bold font-mono mb-4 shadow-sm">
            <BookmarkCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Saved Resume Scans Vault</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            Historical ATS Analyses & Progress
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base font-medium mt-2 max-w-2xl">
            Track your ATS readiness score progression, review saved reports, and celebrate unlocked milestones.
          </p>
        </div>
        <MagneticButton
          onClick={() => setCurrentPage('analyzer')}
          className="px-8 py-4 rounded-2xl bg-indigo-600 dark:bg-white text-white dark:text-slate-900 font-extrabold text-sm shadow-[0_0_20px_rgba(79,70,229,0.15)] dark:shadow-[0_0_20px_rgba(255,255,255,0.15)] flex items-center justify-center gap-2 shrink-0"
        >
          <Sparkles className="w-5 h-5 text-amber-300 dark:text-slate-900" />
          <span>New Analysis Scan</span>
        </MagneticButton>
      </SpotlightCard>

      {/* 2. SCORE HISTORY & TREND CHART SECTION */}
      {savedAnalyses.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Chart Card */}
          <SpotlightCard className="lg:col-span-8 p-6 sm:p-8 rounded-[2rem] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-[1rem] bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-sm">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">ATS Score Progress Trend</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Chronological readiness trajectory</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200/50 dark:border-white/[0.04]">
                  {(['all', '90', '30'] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setTimeFilter(filter)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
                        timeFilter === filter
                          ? 'bg-white dark:bg-white/10 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {filter === 'all' ? 'All Time' : filter === '90' ? '90 Days' : '30 Days'}
                    </button>
                  ))}
                </div>
                {scoreDiff !== 0 && (
                  <span className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border ${
                    scoreDiff > 0
                       ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20'
                       : 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-500/20'
                  }`}>
                    {scoreDiff > 0 ? `+${scoreDiff} pts` : `${scoreDiff} pts`}
                  </span>
                )}
              </div>
            </div>

            <div className="pt-6 pb-2 h-64 border-t border-slate-200/60 dark:border-white/[0.06]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  style={{ cursor: 'pointer' }}
                  onClick={(e: any) => {
                    if (e && e.activePayload && e.activePayload.length > 0) {
                      const data = e.activePayload[0].payload;
                      if (data && data.originalData) {
                        onSelectResult(data.originalData);
                        setCurrentPage('results');
                      }
                    }
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-slate-300 dark:text-white/10" opacity={0.5} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} />
                  <RechartsTooltip 
                    cursor={{ stroke: '#818cf8', strokeWidth: 1, strokeDasharray: '4 4' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl text-slate-900 dark:text-white p-4 rounded-2xl shadow-2xl text-sm border border-slate-200/50 dark:border-white/[0.08] pointer-events-none">
                            <p className="font-black mb-1">{data.fullTitle}</p>
                            <p className="text-slate-600 dark:text-slate-300 font-medium">Score: <span className="text-indigo-600 dark:text-indigo-400 font-black">{data.score}%</span></p>
                            <p className="text-slate-400 mt-1 text-xs">{data.date}</p>
                            <p className="text-indigo-500 dark:text-indigo-400 mt-2 text-[10px] uppercase font-bold tracking-wider">Click point to view report</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#6366f1" 
                    strokeWidth={4}
                    dot={{ r: 5, fill: '#6366f1', stroke: '#fff', strokeWidth: 2 }}
                    activeDot={{ 
                      r: 8, fill: '#6366f1', stroke: '#fff', strokeWidth: 3, cursor: 'pointer',
                      onClick: (event: any, payload: any) => {
                        if (payload && payload.payload && payload.payload.originalData) {
                          onSelectResult(payload.payload.originalData);
                          setCurrentPage('results');
                        }
                      }
                    }}
                    isAnimationActive={true}
                    animationBegin={200}
                    animationDuration={1200}
                    animationEasing="ease-out"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </SpotlightCard>

          {/* Key Metric Stats Card */}
          <SpotlightCard className="lg:col-span-4 p-6 sm:p-8 rounded-[2rem] flex flex-col justify-between space-y-6">
            <div className="space-y-1.5">
              <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Vault Analytics</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Aggregate scan statistics</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-white/50 dark:bg-white/[0.02] border border-slate-200/50 dark:border-white/[0.04] shadow-sm dark:shadow-none">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Scans</span>
                <p className="text-4xl font-black font-mono text-indigo-600 dark:text-indigo-400 mt-1">{savedAnalyses.length}</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/50 dark:bg-white/[0.02] border border-slate-200/50 dark:border-white/[0.04] shadow-sm dark:shadow-none">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Peak Score</span>
                <p className="text-4xl font-black font-mono text-emerald-600 dark:text-emerald-400 mt-1">{maxScore}%</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/50 dark:bg-white/[0.02] border border-slate-200/50 dark:border-white/[0.04] shadow-sm dark:shadow-none">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Avg Match</span>
                <p className="text-4xl font-black font-mono text-slate-800 dark:text-slate-200 mt-1">{avgScore}%</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/50 dark:bg-white/[0.02] border border-slate-200/50 dark:border-white/[0.04] shadow-sm dark:shadow-none">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Milestones</span>
                <p className="text-4xl font-black font-mono text-amber-500 mt-1">{milestones.filter((m) => m.unlocked).length} <span className="text-xl text-slate-400">/ 5</span></p>
              </div>
            </div>
          </SpotlightCard>
        </div>
      )}

      {/* 3. PREMIUM MILESTONE BADGES GALLERY */}
      <SpotlightCard className="p-6 sm:p-8 rounded-[2rem] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-[1rem] bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 shadow-sm">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Career Milestones</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Earn badges as you optimize your resume</p>
            </div>
          </div>
          <span className="px-4 py-2 text-sm font-extrabold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 rounded-full border border-indigo-200/50 dark:border-indigo-500/20">
            {milestones.filter((m) => m.unlocked).length} of 5 Unlocked
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {milestones.map((m) => (
            <motion.div
              key={m.id}
              whileHover={{ scale: m.unlocked ? 1.04 : 1, y: m.unlocked ? -4 : 0 }}
              className={`relative p-5 sm:p-6 rounded-[1.5rem] border text-center space-y-4 flex flex-col items-center justify-between transition-all duration-300 overflow-hidden ${
                m.unlocked
                  ? 'bg-white dark:bg-white/[0.02] border-amber-200 dark:border-amber-500/20 shadow-[0_8px_30px_rgba(245,158,11,0.08)]'
                  : 'bg-slate-50/50 dark:bg-white/[0.01] border-slate-200 dark:border-white/[0.04] opacity-70 grayscale hover:grayscale-0'
              }`}
            >
              {/* Premium Inner Glow for Unlocked Cards */}
              {m.unlocked && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-28 bg-amber-400/20 dark:bg-amber-500/20 rounded-full blur-[40px] pointer-events-none" />
              )}

              <div className={`relative z-10 p-3.5 rounded-[1rem] ${m.unlocked ? 'bg-gradient-to-b from-amber-100 to-amber-50 dark:from-amber-500/20 dark:to-amber-900/20 text-amber-600 dark:text-amber-400 ring-1 ring-amber-500/30 shadow-[0_0_20px_rgba(245,158,11,0.3)]' : 'bg-slate-200 dark:bg-white/5 text-slate-400 dark:text-slate-500'}`}>
                {m.icon}
              </div>

              <div className="relative z-10 space-y-1">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm flex items-center justify-center gap-1.5">
                  <span>{m.title}</span>
                  {m.unlocked && <CheckCircle2 className="w-4 h-4 text-emerald-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)] shrink-0" />}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  {m.description}
                </p>
              </div>

              <span className={`relative z-10 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider ${
                m.unlocked ? 'bg-emerald-100/80 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 border border-emerald-500/20' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 border border-slate-300 dark:border-slate-700'
              }`}>
                {m.unlocked ? 'Unlocked' : `Req: ${m.requirement}`}
              </span>
            </motion.div>
          ))}
        </div>
      </SpotlightCard>

      {/* 4. Filter and Search Controls */}
      <SpotlightCard className="p-4 sm:p-5 rounded-[2rem] flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by job title or company..."
            className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/[0.06] text-sm font-medium text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-500 transition-colors"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-white/[0.04] p-1.5 rounded-2xl border border-slate-200 dark:border-white/[0.04] w-full md:w-auto">
          <button onClick={() => setFilterScore('all')} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${filterScore === 'all' ? 'bg-white dark:bg-white/10 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}>
            All
          </button>
          <button onClick={() => setFilterScore('high')} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${filterScore === 'high' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}>
            High Match
          </button>
          <button onClick={() => setFilterScore('medium')} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${filterScore === 'medium' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}>
            Medium
          </button>
          <button onClick={() => setFilterScore('low')} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${filterScore === 'low' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}>
            Needs Work
          </button>
        </div>
      </SpotlightCard>

      {/* 5. Grid of Saved Analysis Cards */}
      {filteredAnalyses.length === 0 ? (
        <SpotlightCard className="p-16 text-center space-y-4 rounded-[2rem]">
          <p className="text-lg font-black text-slate-900 dark:text-white">No saved scans found matching criteria.</p>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto font-medium">
            Run a new analysis or adjust your search filters to view your historical vault.
          </p>
        </SpotlightCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredAnalyses.map((scan) => (
              <motion.div
                key={scan.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
              >
                <SpotlightCard className="p-6 sm:p-8 rounded-[2rem] space-y-5 flex flex-col justify-between h-full group">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5">
                        <h3 className="font-black text-slate-900 dark:text-white text-lg leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {scan.jobTitle}
                        </h3>
                        <p className="text-sm font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <Building className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                          <span>{scan.companyName}</span>
                        </p>
                      </div>
                      <span className={`px-3 py-1.5 rounded-xl text-xs font-black font-mono border shrink-0 ${getScoreBadge(scan.overallScore)}`}>
                        {scan.overallScore}% Match
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 font-medium line-clamp-3 leading-relaxed border-t border-slate-200/50 dark:border-white/[0.04] pt-4">
                      {scan.summaryVerdict}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono font-bold">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(scan.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-slate-200/50 dark:border-white/[0.04] flex items-center justify-between">
                    <button
                      onClick={() => {
                        onSelectResult(scan);
                        setCurrentPage('results');
                      }}
                      className="px-5 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-black text-xs flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>View Report</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        onDeleteAnalysis(scan.id);
                        addToast('Deleted scan from history.', 'info');
                      }}
                      className="p-2.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                      title="Delete scan"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
