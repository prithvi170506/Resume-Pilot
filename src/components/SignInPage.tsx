import React, { useState } from 'react';
import { Page, UserProfile } from '../types';
import { Sparkles, Mail, Lock, User, ArrowRight, ShieldCheck, Eye, EyeOff } from 'lucide-react';

interface SignInPageProps {
  setCurrentPage: (page: Page) => void;
  onSignIn: (user: UserProfile) => void;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export const SignInPage: React.FC<SignInPageProps> = ({
  setCurrentPage,
  onSignIn,
  addToast
}) => {
  const [mode, setMode] = useState<'signin' | 'register' | 'demo'>('demo');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleDemoSignIn = (userType: 'pro' | 'free') => {
    const demoUser: UserProfile = userType === 'pro'
      ? {
          id: 'usr-pro-1',
          name: 'Alex Rivera',
          email: 'alex.rivera@techcorp.com',
          plan: 'pro',
          scansUsed: 12,
          scansLimit: 9999,
          createdAt: new Date().toISOString()
        }
      : {
          id: 'usr-free-1',
          name: 'Jordan Taylor',
          email: 'jordan.taylor@email.com',
          plan: 'free',
          scansUsed: 1,
          scansLimit: 3,
          createdAt: new Date().toISOString()
        };

    onSignIn(demoUser);
    addToast(`Signed in as ${demoUser.name} (${demoUser.plan.toUpperCase()} Plan)`, 'success');
    setCurrentPage('analyzer');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      addToast('Please fill in both email and password.', 'error');
      return;
    }

    const newUser: UserProfile = {
      id: `usr-${Date.now()}`,
      name: name.trim() || email.split('@')[0],
      email: email.trim(),
      plan: 'free',
      scansUsed: 0,
      scansLimit: 3,
      createdAt: new Date().toISOString()
    };

    onSignIn(newUser);
    addToast(`Welcome to ResumePilot, ${newUser.name}!`, 'success');
    setCurrentPage('analyzer');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 space-y-8 text-slate-800 dark:text-slate-100">
      
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white mx-auto shadow-md shadow-indigo-200 dark:shadow-none">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Welcome to ResumePilot
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          Sign in or load a test account to run AI ATS analyses.
        </p>
      </div>

      {/* Main Glass Card */}
      <div className="p-8 rounded-3xl bg-white/80 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-white/10 shadow-sm space-y-6">
        
        {/* Mode Switcher */}
        <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-bold">
          <button
            type="button"
            onClick={() => setMode('demo')}
            className={`py-1.5 rounded-full transition-all cursor-pointer ${
              mode === 'demo' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Demo Accounts
          </button>
          <button
            type="button"
            onClick={() => setMode('signin')}
            className={`py-1.5 rounded-full transition-all cursor-pointer ${
              mode === 'signin' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`py-1.5 rounded-full transition-all cursor-pointer ${
              mode === 'register' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Register
          </button>
        </div>

        {mode === 'demo' ? (
          <div className="space-y-4 pt-2">
            <p className="text-xs text-slate-600 dark:text-slate-300 font-medium text-center">
              Select a pre-configured candidate persona to explore features instantly:
            </p>

            <button
              onClick={() => handleDemoSignIn('pro')}
              className="w-full p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 hover:border-indigo-400 text-left space-y-1 transition-all cursor-pointer group"
            >
              <div className="flex justify-between items-center">
                <span className="font-extrabold text-indigo-900 dark:text-indigo-200 text-sm group-hover:text-indigo-600 transition-colors">
                  Alex Rivera (Pro Candidate)
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-mono font-bold uppercase">
                  Pro Active
                </span>
              </div>
              <p className="text-xs text-indigo-700/80 dark:text-indigo-300/80 font-medium">
                Unlimited scans enabled • Saved history populated
              </p>
            </button>

            <button
              onClick={() => handleDemoSignIn('free')}
              className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 text-left space-y-1 transition-all cursor-pointer group"
            >
              <div className="flex justify-between items-center">
                <span className="font-extrabold text-slate-900 dark:text-white text-sm group-hover:text-indigo-600 transition-colors">
                  Jordan Taylor (Free Starter)
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-mono font-bold uppercase">
                  Free Plan
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                3 starter scan credits included
              </p>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            {mode === 'register' && (
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex Rivera"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="candidate@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-600"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{mode === 'signin' ? 'Sign In to Account' : 'Create Candidate Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

      </div>

      {/* Security Footer Note */}
      <div className="text-center text-[11px] text-slate-400 font-medium flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-4 h-4 text-emerald-600" />
        <span>Private & Encrypted Candidate Session Data</span>
      </div>

    </div>
  );
};
