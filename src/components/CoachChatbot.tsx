import React, { useState, useEffect, useRef } from 'react';
import { AnalysisResult, UserProfile, Page } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  X,
  Send,
  Trash2,
  Zap,
  Loader2,
  MessageSquare
} from 'lucide-react';

interface CoachChatbotProps {
  analysis: AnalysisResult;
  user: UserProfile | null;
  isOpen: boolean;
  onClose: () => void;
  setCurrentPage: (page: Page) => void;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isError?: boolean;
}

// PREMIUM MARKDOWN PARSER: Converts **bold** and *italic* into rich HTML text
const formatMessageText = (text: string) => {
  return text.split('\n').map((line, i) => {
    // Preserve empty lines for spacing
    if (line.trim() === '') {
      return <div key={i} className="h-3" />;
    }

    // Parse **bold** syntax
    const boldRegex = /(\*\*.*?\*\*)/g;
    const parts = line.split(boldRegex).map((part, j) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={j} className="font-black text-white">{part.slice(2, -2)}</strong>;
      }
      
      // Parse *italic* syntax
      const italicRegex = /(\*.*?\*)/g;
      return part.split(italicRegex).map((subPart, k) => {
        if (subPart.startsWith('*') && subPart.endsWith('*')) {
          return <em key={k} className="italic text-slate-300 font-medium">{subPart.slice(1, -1)}</em>;
        }
        return subPart;
      });
    });

    return (
      <p key={i} className="mb-1.5 last:mb-0 leading-relaxed">
        {parts}
      </p>
    );
  });
};

export const CoachChatbot: React.FC<CoachChatbotProps> = ({
  analysis,
  user,
  isOpen,
  onClose,
  addToast
}) => {
  const plan = user?.plan || 'free';
  const maxQuestions = plan === 'enterprise' ? 50 : plan === 'pro' ? 25 : 5;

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

  const [messages, setMessages] = useState<Message[]>(() => {
    const key = `resumepilot_coach_${analysis.id}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      try { return JSON.parse(stored); } catch (e) { console.error(e); }
    }

    // Clean, perfectly formatted initial greeting without double quotes
    let proactiveTips = `Hello! I am your **ResumePilot Coach**. I've analyzed your resume for **${analysis.jobTitle || 'your target role'}**.\n\nYour ATS Readiness Score is **${analysis.overallScore}/100**. Here are 2 proactive tips calculated from your scan report:\n`;

    if (analysis.missingKeywords && analysis.missingKeywords.length > 0) {
      const topMissing = analysis.missingKeywords[0];
      proactiveTips += `\n💡 **Proactive Tip 1 (Missing Keyword):** Add **${topMissing.keyword}** to your Skills or Work Experience section. ${topMissing.contextTip || ''}`;
    }

    if (analysis.bulletImprovements && analysis.bulletImprovements.length > 0) {
      const topBullet = analysis.bulletImprovements[0];
      proactiveTips += `\n\n💡 **Proactive Tip 2 (Bullet Optimization):** Rewrite this bullet point:\n• *Original:* ${topBullet.original.slice(0, 55)}...\n• *Improved:* ${topBullet.improved}`;
    }

    return [{
      id: 'init-1',
      sender: 'assistant',
      text: proactiveTips,
      timestamp: new Date().toISOString()
    }];
  });

  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const questionsUsed = messages.filter(m => m.sender === 'user').length;
  const questionsLeft = Math.max(0, maxQuestions - questionsUsed);

  useEffect(() => {
    if (messages.length > 0) {
      try {
        localStorage.setItem(`resumepilot_coach_${analysis.id}`, JSON.stringify(messages));
      } catch (err) {
        console.warn("Storage quota exceeded. Chat history will not be saved.");
      }
    }
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, analysis.id, isOpen]);

  const handleSend = async (textToSend: string = inputValue) => {
    if (!textToSend.trim()) return;

    if (questionsLeft <= 0) {
      addToast('You have reached your question limit for this plan.', 'error');
      return;
    }

    const newUserMsg: Message = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: textToSend.trim(),
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInputValue('');
    setIsTyping(true);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    // Set 30-second timeout for the chat response
    timeoutIdRef.current = setTimeout(() => {
      controller.abort();
    }, 30000);

    try {
      const response = await fetch('/api/coach-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: textToSend,
          history: messages.slice(-6), // Send last 6 messages for context
          analysisContext: analysis
        }),
        signal: controller.signal
      });

      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current);
      }

      const data = await response.json();

      if (response.ok && data.success) {
        setMessages(prev => [...prev, {
          id: `ast-${Date.now()}`,
          sender: 'assistant',
          text: data.reply,
          timestamp: new Date().toISOString()
        }]);
      } else {
        throw new Error(data.error || 'Failed to get response');
      }
    } catch (err: any) {
      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current);
      }
      if (err.name === 'AbortError') {
        setMessages(prev => [...prev, {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          text: 'The request took too long or was cancelled. Please try again.',
          timestamp: new Date().toISOString(),
          isError: true
        }]);
        return;
      }
      
      setMessages(prev => [...prev, {
        id: `err-${Date.now()}`,
        sender: 'assistant',
        text: 'I apologize, but I am having trouble connecting to the server right now. Please try again.',
        timestamp: new Date().toISOString(),
        isError: true
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClear = () => {
    localStorage.removeItem(`resumepilot_coach_${analysis.id}`);
    setMessages(messages.slice(0, 1));
    addToast('Chat history cleared.', 'info');
  };

  const suggestedQuestions = [
    "Why is my ATS Readiness Score low?",
    "Which three issues should I fix first?",
    "Where should I add missing keywords?"
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95, pointerEvents: 'none' }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed bottom-6 right-6 w-full max-w-[420px] h-[650px] max-h-[85vh] z-50 flex flex-col bg-slate-900/95 backdrop-blur-2xl border border-white/[0.08] rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.4)] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-white/[0.06] bg-slate-900/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[12px] bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-white text-sm">ResumePilot Coach</h3>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-white/10 text-indigo-300">AI</span>
                </div>
                <p className="text-[11px] text-slate-400 font-medium">Content-aware ATS advisor</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={handleClear} className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors" title="Clear chat">
                <Trash2 className="w-4 h-4" />
              </button>
              <button onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Limits Bar */}
          <div className="px-5 py-2 bg-indigo-950/30 border-b border-white/[0.04] flex items-center justify-between text-[11px] font-mono">
            <div className="flex items-center gap-1.5 text-indigo-300">
              <Zap className="w-3.5 h-3.5" />
              <span>Questions left: {questionsLeft} / {maxQuestions}</span>
            </div>
            <span className="text-slate-500 font-bold uppercase">{plan} plan</span>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex flex-col max-w-[85%] ${msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'}`}
              >
                <div 
                  className={`p-4 text-sm shadow-sm ${
                    msg.sender === 'user'
                      ? 'bg-indigo-600 text-white rounded-[1.2rem] rounded-br-sm'
                      : msg.isError
                      ? 'bg-rose-950/50 border border-rose-500/30 text-rose-200 rounded-[1.2rem] rounded-bl-sm'
                      : 'bg-slate-800/80 border border-white/[0.06] text-slate-300 rounded-[1.2rem] rounded-bl-sm'
                  }`}
                >
                  {/* The newly applied formatter parses the Markdown into rich text */}
                  {formatMessageText(msg.text)}
                </div>
              </motion.div>
            ))}
            
            {isTyping && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-slate-400 text-xs font-medium ml-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Coach is thinking...</span>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Questions & Input Area */}
          <div className="p-4 bg-slate-900 border-t border-white/[0.06]">
            {messages.length === 1 && (
              <div className="flex gap-2 overflow-x-auto pb-3 custom-scrollbar">
                {suggestedQuestions.map((sq, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(sq)}
                    className="shrink-0 px-4 py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] text-xs font-medium text-slate-300 transition-colors"
                  >
                    {sq}
                  </button>
                ))}
              </div>
            )}

            <div className="relative flex items-center">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask ResumePilot Coach a question..."
                disabled={questionsLeft <= 0 || isTyping}
                className="w-full pl-5 pr-14 py-4 rounded-[1.2rem] bg-slate-950/50 border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition-all disabled:opacity-50"
              />
              <button
                onClick={() => handleSend()}
                disabled={!inputValue.trim() || questionsLeft <= 0 || isTyping}
                className="absolute right-2 p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4 ml-0.5" />
              </button>
            </div>
            <p className="text-center text-[10px] text-slate-500 mt-3 font-medium">
              ResumePilot Coach provides AI-assisted guidance and may make mistakes.
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
