import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, AlertCircle, X } from 'lucide-react';
import { AnalysisResult } from '../types';

export type AnalysisState = 'idle' | 'analyzing' | 'finalizing' | 'completed' | 'failed' | 'cancelled';

interface ResumeScanAnimationProps {
  fileName?: string | null;
  hasJobDescription: boolean;
  jobTitle?: string;
  analysisResult: AnalysisResult | null;
  analysisError: string | null;
  analysisState: AnalysisState;
  onComplete: () => void;
  onCancel: () => void;
  onRetry: () => void;
}

const STAGES = [
  { id: 1, label: 'Extracting document typography & structure...' },
  { id: 2, label: 'Running rule-based ATS header checks...' },
  { id: 3, label: 'Matching target skills & keyword density...' },
  { id: 4, label: 'Calculating ATS Readiness Score...' },
];

const EXTRACTED_PARTICLES = ['React', 'TypeScript', 'Node.js', 'ATS Score', 'Leadership', 'Metrics %'];

export const ResumeScanAnimation: React.FC<ResumeScanAnimationProps> = ({
  fileName,
  hasJobDescription,
  jobTitle,
  analysisResult,
  analysisError,
  analysisState,
  onComplete,
  onCancel,
  onRetry,
}) => {
  const [currentStage, setCurrentStage] = useState(0);
  const [progress, setProgress] = useState(10);

  useEffect(() => {
    if (analysisState !== 'analyzing') return;

    // Reset state on new analysis
    setCurrentStage(0);
    setProgress(10);

    const stageInterval = setInterval(() => {
      setCurrentStage((prev) => (prev < STAGES.length - 1 ? prev + 1 : prev));
    }, 1200);

    const progressInterval = setInterval(() => {
      setProgress((prev) => (prev < 90 ? prev + Math.floor(Math.random() * 8) + 2 : prev));
    }, 200);

    return () => {
      clearInterval(stageInterval);
      clearInterval(progressInterval);
    };
  }, [analysisState]);

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (analysisResult && analysisState === 'finalizing') {
      setProgress(100);
      const timer = setTimeout(() => {
        onCompleteRef.current();
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [analysisResult, analysisState]);

  // PORTAL RENDER: This teleports the modal outside of the animated page wrapper
  // forcing it to perfectly center on the user's viewport screen.
  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 15 }}
        className="relative w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-800 p-8 shadow-2xl text-white overflow-hidden space-y-6"
      >
        {/* Top Cancel Button */}
        <button
          onClick={onCancel}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer z-20"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Badge */}
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-white">AI Neural Scanner</h3>
            <p className="text-xs text-slate-400">
              {fileName || 'Pasted Resume Content'} {jobTitle ? `→ ${jobTitle}` : ''}
            </p>
          </div>
        </div>

        {analysisState === 'failed' ? (
          <div className="p-6 rounded-2xl bg-rose-950/40 border border-rose-800 space-y-4 text-center">
            <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
            <p className="text-sm font-semibold text-rose-200">{analysisError}</p>
            <button
              onClick={onRetry}
              className="px-6 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition-all cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            {/* Visual Document & Laser Scanner Container */}
            <div className="relative h-48 w-full rounded-2xl bg-slate-950 border border-slate-800/80 overflow-hidden flex items-center justify-center">
              {/* Document Skeleton Silhouette */}
              <div className="w-3/4 h-36 bg-slate-900/80 rounded-xl p-4 border border-slate-800/60 space-y-2.5 opacity-70">
                <div className="w-1/3 h-3 bg-indigo-500/40 rounded-full" />
                <div className="w-full h-2 bg-slate-700/50 rounded-full" />
                <div className="w-5/6 h-2 bg-slate-700/50 rounded-full" />
                <div className="w-2/3 h-2 bg-slate-700/50 rounded-full" />
                <div className="pt-2 flex gap-2">
                  <div className="w-12 h-4 bg-indigo-600/30 rounded-md border border-indigo-500/30" />
                  <div className="w-12 h-4 bg-amber-600/30 rounded-md border border-amber-500/30" />
                </div>
              </div>

              {/* Animated Glowing Laser Scanning Line */}
              <motion.div
                animate={{ y: [-80, 80, -80] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#22d3ee] z-10"
              />

              {/* Particle Chips Flying Out */}
              <AnimatePresence>
                {EXTRACTED_PARTICLES.map((particle, idx) => (
                  <motion.span
                    key={particle}
                    initial={{ opacity: 0, scale: 0, y: 10 }}
                    animate={{
                      opacity: [0, 1, 0],
                      scale: [0.7, 1, 0.8],
                      y: [-10, -50 - idx * 8],
                      x: (idx % 2 === 0 ? 1 : -1) * (20 + idx * 15),
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 2.5,
                      delay: idx * 0.4,
                      ease: 'easeOut',
                    }}
                    className="absolute z-10 px-2.5 py-1 rounded-full bg-indigo-900/80 border border-indigo-400/40 text-[10px] font-mono text-cyan-300 shadow-md pointer-events-none"
                  >
                    + {particle}
                  </motion.span>
                ))}
              </AnimatePresence>
            </div>

            {/* Stage Progress & Status */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs font-mono font-bold">
                <span className="text-slate-300">{STAGES[currentStage]?.label}</span>
                <span className="text-cyan-400">{progress}%</span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
                <motion.div
                  className="h-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 rounded-full"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          </>
        )}
      </motion.div>
    </div>,
    document.body
  );
};
