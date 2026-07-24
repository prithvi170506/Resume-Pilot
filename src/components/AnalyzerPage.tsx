import { TiltCard, SpotlightCard } from './PremiumUI';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Page, UserProfile, AnalysisResult, AnalyzeRequestPayload } from '../types';
import { SAMPLE_PRESETS, SamplePreset } from '../data/sampleData';
import { ResumeScanAnimation, AnalysisState } from './ResumeScanAnimation';
import { 
  FileText, 
  Briefcase, 
  Upload, 
  Trash2, 
  ArrowRight, 
  RefreshCw, 
  FileCheck2, 
  AlertCircle,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

interface AnalyzerPageProps {
  user: UserProfile | null;
  setCurrentPage: (page: Page) => void;
  onAnalysisComplete: (result: AnalysisResult) => void;
  selectedPresetId?: string | null;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export const AnalyzerPage: React.FC<AnalyzerPageProps> = ({
  user,
  setCurrentPage,
  onAnalysisComplete,
  selectedPresetId,
  addToast
}) => {
  const [resumeMode, setResumeMode] = useState<'paste' | 'upload'>('paste');
  const [resumeText, setResumeText] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isParsingDocument, setIsParsingDocument] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  
  const [jobDescription, setJobDescription] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [analysisState, setAnalysisState] = useState<AnalysisState>('idle');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const timeoutIdRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup pending network calls and timers on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current);
      }
    };
  }, []);

  // Load preset if provided
  useEffect(() => {
    if (selectedPresetId) {
      const preset = SAMPLE_PRESETS.find((p) => p.id === selectedPresetId);
      if (preset) {
        handleLoadPreset(preset);
      }
    }
  }, [selectedPresetId]);

  const [isDragging, setIsDragging] = useState(false);

  const handleLoadPreset = (preset: SamplePreset) => {
    setResumeMode('paste');
    setResumeText(preset.resumeText);
    setJobDescription(preset.jobDescription);
    setJobTitle(preset.role);
    setCompanyName(preset.company);
    setParseError(null);
    addToast(`Loaded preset sample: "${preset.label}"`, 'info');
  };

  // Client-Side Pre-Validation Layer (Size limits, password protection, binary header integrity)
  const validateFileClientSide = async (file: File): Promise<{ valid: boolean; error?: string }> => {
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB limit

    if (file.size > MAX_FILE_SIZE) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      return {
        valid: false,
        error: `File size exceeds the 10MB limit (current file is ${sizeMb}MB). Please upload a smaller document.`
      };
    }

    if (file.size === 0) {
      return {
        valid: false,
        error: 'Uploaded file is empty (0 bytes). Please select a valid document.'
      };
    }

    const nameLower = file.name.toLowerCase();

    try {
      // Read initial 8KB slice for binary header inspection
      const slice = file.slice(0, 8192);
      const buffer = await slice.arrayBuffer();
      const bytes = new Uint8Array(buffer);

      // PDF Validation
      if (nameLower.endsWith('.pdf') || file.type === 'application/pdf') {
        let headerStr = '';
        for (let i = 0; i < bytes.length; i++) {
          headerStr += String.fromCharCode(bytes[i]);
        }

        // Check magic PDF signature %PDF-
        if (!headerStr.includes('%PDF-')) {
          return {
            valid: false,
            error: 'Invalid PDF header integrity. The file appears to be corrupted, truncated, or improperly renamed.'
          };
        }

        // Check PDF encryption dictionary markers
        const tailSlice = file.size > 8192 ? await file.slice(Math.max(0, file.size - 8192)).arrayBuffer() : buffer;
        const tailBytes = new Uint8Array(tailSlice);
        let tailStr = '';
        for (let i = 0; i < tailBytes.length; i++) {
          tailStr += String.fromCharCode(tailBytes[i]);
        }

        if (/\/Encrypt\b/.test(headerStr) || /\/Encrypt\b/.test(tailStr) || /\/Filter\s*\/Standard/.test(headerStr)) {
          return {
            valid: false,
            error: 'Document is password protected or encrypted. Please remove password protection before uploading.'
          };
        }
      }

      // DOCX Validation
      if (nameLower.endsWith('.docx') || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        // Legacy .doc check (0xD0 0xCF 0x11 0xE0)
        if (bytes.length >= 4 && bytes[0] === 0xD0 && bytes[1] === 0xCF && bytes[2] === 0x11 && bytes[3] === 0xE0) {
          return {
            valid: false,
            error: 'This file is a legacy .doc binary file. Please save or convert it as a modern .docx document and try again.'
          };
        }

        // Check ZIP signature for DOCX (0x50 0x4B 0x03 0x04)
        if (bytes.length < 4 || bytes[0] !== 0x50 || bytes[1] !== 0x4b || bytes[2] !== 0x03 || bytes[3] !== 0x04) {
          return {
            valid: false,
            error: 'Invalid DOCX header integrity. The file appears to be corrupted or improperly renamed.'
          };
        }

        let headerStr = '';
        for (let i = 0; i < bytes.length; i++) {
          headerStr += String.fromCharCode(bytes[i]);
        }

        if (headerStr.includes('EncryptedPackage') || headerStr.includes('EncryptedStream') || headerStr.includes('Microsoft.Container.DataSpaces')) {
          return {
            valid: false,
            error: 'Document is password protected or encrypted. Please save as an unencrypted DOCX file and try again.'
          };
        }
      }
    } catch (err) {
      console.warn('Client-side file inspection warning:', err);
    }

    return { valid: true };
  };

  const processFile = async (file: File) => {
    setUploadedFileName(file.name);
    setParseError(null);
    setIsParsingDocument(true);

    // 1. Client-side Pre-Validation Check
    const validation = await validateFileClientSide(file);
    if (!validation.valid) {
      const errorMsg = validation.error || 'File validation failed.';
      setIsParsingDocument(false);
      setParseError(errorMsg);
      addToast(errorMsg, 'error');
      return;
    }

    try {
      if (file.name.endsWith('.txt') || file.name.endsWith('.md')) {
        const text = await file.text();
        setResumeText(text || '');
        setIsParsingDocument(false);
        addToast(`File "${file.name}" uploaded successfully!`, 'success');
      } else {
        const reader = new FileReader();
        reader.onload = async () => {
          const base64 = reader.result as string;
          try {
            const resp = await fetch('/api/parse-document', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                fileBase64: base64,
                fileName: file.name,
                fileType: file.type
              })
            });

            const data = await resp.json();
            if (!resp.ok || !data.success) {
              throw new Error(data.error || 'Failed to parse document text.');
            }

            setResumeText(data.text);
            setIsParsingDocument(false);
            addToast(`Successfully extracted text from "${file.name}"`, 'success');
          } catch (err: any) {
            console.error('Document parsing error:', err);
            setIsParsingDocument(false);
            setParseError(err.message || 'Unable to extract text from file.');
            addToast(err.message || 'Parsing failed.', 'error');
          }
        };
        reader.readAsDataURL(file);
      }
    } catch (err: any) {
      setIsParsingDocument(false);
      setParseError('Failed to read file from disk.');
      addToast('Error reading uploaded file.', 'error');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleClear = () => {
    setResumeText('');
    setJobDescription('');
    setJobTitle('');
    setCompanyName('');
    setUploadedFileName(null);
    setParseError(null);
    addToast('Cleared all workspace inputs.', 'info');
  };

  const handleCancelAnalysis = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
      timeoutIdRef.current = null;
    }
    setIsLoading(false);
    setAnalysisState('cancelled');
    setAnalysisResult(null);
    setAnalysisError(null);
    addToast('Analysis cancelled.', 'info');
  };

  const handleRunAnalysis = async () => {
    if (!resumeText.trim()) {
      addToast('Please enter or upload a candidate resume.', 'error');
      return;
    }

    if (user && user.plan === 'free' && user.scansUsed >= user.scansLimit) {
      addToast('Free limit reached. Upgrade to Pro Pilot for unlimited scans!', 'error');
      setCurrentPage('pricing');
      return;
    }

    // Cancel any ongoing fetch or timeout before starting a new scan
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setAnalysisState('analyzing');
    setAnalysisResult(null);
    setAnalysisError(null);

    // Maximum 60-second timeout safeguard
    timeoutIdRef.current = setTimeout(() => {
      controller.abort();
      setAnalysisError('Analysis is taking longer than expected. Please try again.');
      setAnalysisState('failed');
    }, 60000);

    try {
      const payload: AnalyzeRequestPayload = {
        resumeText,
        jobDescription: jobDescription.trim() || undefined,
        jobTitle: jobTitle.trim() || undefined,
        companyName: companyName.trim() || undefined
      };

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current);
      }

      if (!response.ok) {
        throw new Error('We could not read this resume correctly. Please try a text-based PDF, DOCX file, or paste your resume text.');
      }

      const resJson = await response.json();
      const result: AnalysisResult = resJson.data || resJson;

      setAnalysisResult(result);
      setAnalysisState('finalizing');
    } catch (err: any) {
      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current);
      }

      if (err.name === 'AbortError') {
        console.log('Analysis request was aborted or cancelled.');
        return;
      }

      console.error('Analysis error:', err);
      setAnalysisError('We could not read this resume correctly. Please try a text-based PDF, DOCX file, or paste your resume text.');
      setAnalysisState('failed');
    }
  };

  const handleScanComplete = useCallback(() => {
    if (analysisResult) {
      setIsLoading(false);
      setAnalysisState('completed');
      onAnalysisComplete(analysisResult);
      addToast('ATS Readiness calculation complete!', 'success');
      setCurrentPage('results');
    }
  }, [analysisResult, onAnalysisComplete, addToast, setCurrentPage]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-800 dark:text-slate-100">
      
      {/* Header & Preset Quick Loader */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-sm font-semibold">
            <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Rule-Based ATS Engine</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            ATS Resume Checker
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-base font-normal leading-relaxed">
            Upload your resume and optionally paste a job description to calculate your ATS Readiness Score.
          </p>
        </div>

        {/* Preset Selector dropdown & Clear button */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="space-y-1">
            <label className="block text-xs uppercase font-bold text-slate-500 dark:text-slate-400">
              Sample Presets
            </label>
            <select
              onChange={(e) => {
                const p = SAMPLE_PRESETS.find((x) => x.id === e.target.value);
                if (p) handleLoadPreset(p);
              }}
              defaultValue=""
              className="px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-600 cursor-pointer"
            >
              <option value="" disabled>Select sample preset...</option>
              {SAMPLE_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} ({p.company})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleClear}
            className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 hover:text-rose-600 transition-colors cursor-pointer mt-5"
            title="Clear all fields"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Dual Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Box: Resume Input */}
        <SpotlightCard className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-xl">
              <FileText className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              <span>1. Resume Document</span>
            </div>

            {/* Input Mode Switch */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-full border border-slate-200 dark:border-slate-700 text-xs">
              <button
                type="button"
                onClick={() => setResumeMode('paste')}
                className={`px-4 py-1.5 rounded-full font-bold transition-all cursor-pointer ${
                  resumeMode === 'paste' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                Paste Text
              </button>
              <button
                type="button"
                onClick={() => setResumeMode('upload')}
                className={`px-4 py-1.5 rounded-full font-bold transition-all cursor-pointer ${
                  resumeMode === 'upload' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                Upload File
              </button>
            </div>
          </div>

          {resumeMode === 'paste' ? (
            <div className="space-y-2">
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste candidate resume text here (Summary, Experience, Education, Skills)..."
                rows={16}
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-indigo-600 dark:focus:border-indigo-500 text-base font-normal text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 resize-none transition-all leading-relaxed"
              />
              <div className="flex justify-between items-center text-sm text-slate-500 dark:text-slate-400 px-1 font-medium">
                <span>{resumeText.length} characters</span>
                <span>{resumeText.split(/\s+/).filter(Boolean).length} words</span>
              </div>
            </div>
          ) : (
            <div className="space-y-6 perspective-[1000px]">
              <TiltCard className="p-1">
                <motion.div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  animate={{
                    borderColor: isDragging ? '#818cf8' : 'rgba(51, 65, 85, 0.5)',
                    backgroundColor: isDragging ? 'rgba(79, 70, 229, 0.1)' : 'rgba(15, 23, 42, 0.6)',
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  className="relative flex flex-col items-center justify-center min-h-[320px] rounded-[22px] border-2 border-dashed transition-colors cursor-pointer overflow-hidden group"
                >
                  <input
                    type="file"
                    id="resume-upload"
                    accept=".txt,.md,.doc,.docx,.pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                    disabled={isParsingDocument}
                  />
                  <label htmlFor="resume-upload" className="absolute inset-0 w-full h-full cursor-pointer z-20" />

                  {/* Dynamic Glowing Orb behind icon */}
                  <motion.div
                    animate={{ 
                      scale: isDragging ? 1.5 : 1, 
                      opacity: isDragging ? 0.8 : 0.2,
                      rotate: isDragging ? 90 : 0
                    }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="absolute w-48 h-48 bg-indigo-500/30 rounded-full blur-[60px] pointer-events-none z-0"
                  />

                  {/* Animated Upload Icon */}
                  <div className="relative z-10 flex flex-col items-center space-y-6 pointer-events-none">
                    <motion.div
                      animate={{ y: isDragging ? -10 : 0 }}
                      className="w-20 h-20 rounded-3xl bg-indigo-500/10 border border-indigo-400/30 flex items-center justify-center shadow-[0_0_40px_rgba(79,70,229,0.2)] group-hover:shadow-[0_0_60px_rgba(79,70,229,0.4)] transition-shadow duration-500"
                    >
                      {isParsingDocument ? (
                        <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
                      ) : (
                        <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}>
                          <Upload className="w-8 h-8 text-indigo-300" />
                        </motion.div>
                      )}
                    </motion.div>
                    
                    <div className="text-center space-y-2">
                      <h3 className="text-2xl font-black text-white tracking-tight">
                        {isParsingDocument ? 'Parsing Document...' : isDragging ? 'Drop to Scan' : 'Upload your Resume'}
                      </h3>
                      <p className="text-sm text-slate-400 font-medium max-w-[260px] mx-auto leading-relaxed">
                        {isParsingDocument 
                          ? 'Extracting raw layout and typography arrays...' 
                          : 'Drag and drop your PDF, DOCX, or TXT file here. Maximum file size is 10MB.'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </TiltCard>

              {/* Success State Chips */}
              <AnimatePresence>
                {uploadedFileName && !parseError && !isParsingDocument && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.9 }}
                    className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between text-sm shadow-[0_0_30px_rgba(16,185,129,0.1)] backdrop-blur-md"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div>
                        <p className="text-emerald-50 font-bold">{uploadedFileName}</p>
                        <p className="text-emerald-400/80 text-xs">Text extracted successfully</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setUploadedFileName(null);
                        setResumeText('');
                      }}
                      className="text-emerald-400 hover:text-emerald-300 bg-emerald-900/50 hover:bg-emerald-800/50 px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer"
                    >
                      Change File
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
              
              {parseError && (
                <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 space-y-2 text-rose-800 dark:text-rose-200">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <AlertCircle className="w-5 h-5 text-rose-600" />
                    <span>Parsing Failed</span>
                  </div>
                  <p className="text-sm leading-relaxed">{parseError}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setParseError(null);
                      const el = document.getElementById('resume-upload') as HTMLInputElement;
                      if (el) el.click();
                    }}
                    className="mt-2 px-4 py-2 rounded-xl bg-rose-600 text-white font-bold text-sm hover:bg-rose-700 transition-colors cursor-pointer inline-flex items-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Retry Document Upload</span>
                  </button>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Extracted Resume Text Preview:</label>
                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  rows={8}
                  placeholder="Extracted file text will appear here for verification..."
                  className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-normal text-slate-700 dark:text-slate-300 resize-none leading-relaxed"
                />
              </div>
            </div>
          )}
        </SpotlightCard>

        {/* Right Box: Target Job Description Input */}
        <SpotlightCard className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-xl">
              <Briefcase className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              <span>2. Target Job Description</span>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              Optional
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">
                Target Job Title
              </label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Software Engineer"
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:border-indigo-600"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">
                Company Name
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Acme Corp"
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:border-indigo-600"
              />
            </div>
          </div>

          <div className="space-y-2">
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste target job description here to compare keyword coverage. If left empty, a General ATS Readiness Check will be run."
              rows={14}
              className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-indigo-600 dark:focus:border-indigo-500 text-base font-normal text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 resize-none transition-all leading-relaxed"
            />
            <div className="flex justify-between items-center text-sm text-slate-500 dark:text-slate-400 px-1 font-medium">
              <span>{jobDescription.length} characters</span>
              <span>{jobDescription.split(/\s+/).filter(Boolean).length} words</span>
            </div>
          </div>
        </SpotlightCard>

      </div>

      {/* Main Execution Trigger Bar */}
      <div className="p-8 rounded-3xl bg-indigo-600 dark:bg-indigo-700 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
        <div className="space-y-1 text-center md:text-left">
          <h3 className="font-extrabold text-white text-2xl">Ready to Check Resume</h3>
          <p className="text-sm text-indigo-100 font-normal">
            Calculates deterministic rule-based ATS readiness score across 6 core criteria.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunAnalysis}
          disabled={isLoading}
          className={`px-8 py-4 rounded-full font-extrabold text-base transition-all shadow-lg flex items-center justify-center gap-3 cursor-pointer active:scale-[0.98] ${
            isLoading
              ? 'bg-indigo-800 text-indigo-200 cursor-not-allowed opacity-80'
              : 'bg-white text-indigo-700 hover:bg-indigo-50'
          }`}
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin text-indigo-600" />
              <span>Scanning Resume...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-5 h-5 text-indigo-600" />
              <span>Check My Resume</span>
              <ArrowRight className="w-5 h-5 ml-1 text-indigo-600" />
            </>
          )}
        </button>
      </div>

      {/* Scanning Animation Modal Overlay during scan */}
      {isLoading && (
        <ResumeScanAnimation
          fileName={uploadedFileName}
          hasJobDescription={!!jobDescription.trim()}
          jobTitle={jobTitle}
          analysisResult={analysisResult}
          analysisError={analysisError}
          analysisState={analysisState}
          onComplete={handleScanComplete}
          onCancel={handleCancelAnalysis}
          onRetry={() => {
            setAnalysisError(null);
            handleRunAnalysis();
          }}
        />
      )}

    </div>
  );
};
