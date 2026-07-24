import React, { useState } from 'react';
import { Page, UserProfile } from '../types';
import { 
  User, 
  Settings, 
  CreditCard, 
  Save, 
  FileText, 
  ShieldCheck,
  Type
} from 'lucide-react';

interface AccountSettingsPageProps {
  user: UserProfile | null;
  setCurrentPage: (page: Page) => void;
  onUpdateUser: (updated: Partial<UserProfile>) => void;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
  fontSize: 'small' | 'medium' | 'large';
  onUpdateFontSize: (size: 'small' | 'medium' | 'large') => void;
}

export const AccountSettingsPage: React.FC<AccountSettingsPageProps> = ({
  user,
  setCurrentPage,
  onUpdateUser,
  addToast,
  fontSize,
  onUpdateFontSize
}) => {
  const [name, setName] = useState(user?.name || 'Alex Rivera');
  const [email, setEmail] = useState(user?.email || 'alex.rivera@techcorp.com');
  const [defaultResumeText, setDefaultResumeText] = useState(user?.defaultResumeText || '');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({
      name,
      email,
      defaultResumeText,
      fontSizePreference: fontSize
    });
    addToast('Account profile, preferences, and default resume saved!', 'success');
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4 text-slate-800 dark:text-slate-100">
        <div className="p-8 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <User className="w-12 h-12 text-indigo-600 dark:text-indigo-400 mx-auto" />
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Please Sign In</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Sign in to manage your account settings, text preferences, and credit usage.</p>
          <button
            type="button"
            onClick={() => setCurrentPage('signin')}
            className="px-6 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-xs cursor-pointer"
          >
            Sign In Now
          </button>
        </div>
      </div>
    );
  }

  const usagePercent = Math.min(100, Math.round((user.scansUsed / user.scansLimit) * 100));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-800 dark:text-slate-100">
      
      {/* Title */}
      <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold font-mono mb-2">
          <Settings className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>User Preferences & Billing</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Account Settings</h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 font-medium">
          Manage your candidate profile, text size preferences, credit limits, and default resume vault.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Column: Plan Usage Meter */}
        <div className="space-y-6">
          <div className="p-6 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">
                Subscription Plan
              </span>
              <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold uppercase font-mono ${
                user.plan === 'free' 
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300' 
                  : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
              }`}>
                {user.plan} Plan
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-600 dark:text-slate-400">Scan Credits Used</span>
                <span className="text-slate-900 dark:text-white font-mono">
                  {user.plan === 'free' ? `${user.scansUsed} / ${user.scansLimit}` : 'Unlimited Pro'}
                </span>
              </div>

              {user.plan === 'free' && (
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden p-0.5 border border-slate-200 dark:border-slate-700">
                  <div
                    className="bg-indigo-600 dark:bg-indigo-500 h-full rounded-full transition-all"
                    style={{ width: `${usagePercent}%` }}
                  ></div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setCurrentPage('pricing')}
              className="w-full py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
            >
              <CreditCard className="w-4 h-4" />
              <span>{user.plan === 'free' ? 'Upgrade to Pro ($19)' : 'Manage Plan & Billing'}</span>
            </button>
          </div>

          <div className="p-5 rounded-[2rem] bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-400 font-medium">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Data Protection Guarantee</span>
            </div>
            <p className="leading-relaxed">
              Your resume vault is encrypted and only used when running analyses requested by you.
            </p>
          </div>
        </div>

        {/* Right Column: Profile, Font Settings & Vault Form */}
        <div className="md:col-span-2 space-y-6">
          <form onSubmit={handleSaveProfile} className="p-6 sm:p-8 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6 shadow-xs">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">Candidate Profile & Display</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 font-medium focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 font-medium focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900"
                />
              </div>
            </div>

            {/* Global Font Size Preference Selector */}
            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div>
                <label className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Type className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Website Font Size</span>
                </label>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                  Choose the text size that feels most comfortable for you.
                </p>
              </div>

              <div 
                role="radiogroup" 
                aria-label="Font size preference"
                className="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800"
              >
                {(['small', 'medium', 'large'] as const).map((sizeOption) => {
                  const isSelected = fontSize === sizeOption;
                  const labels = {
                    small: 'Small',
                    medium: 'Medium',
                    large: 'Large'
                  };
                  return (
                    <button
                      key={sizeOption}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => onUpdateFontSize(sizeOption)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onUpdateFontSize(sizeOption);
                        }
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer text-center flex items-center justify-center gap-1 ${
                        isSelected
                          ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs border border-slate-200 dark:border-slate-700'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      <span>{labels[sizeOption]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Default Resume Vault */}
            <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Default Resume Vault Text</span>
                </label>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">Auto-populates analyzer</span>
              </div>
              <textarea
                value={defaultResumeText}
                onChange={(e) => setDefaultResumeText(e.target.value)}
                placeholder="Paste your primary master resume here to save time on future scans..."
                rows={8}
                className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-800 dark:text-slate-200 resize-none leading-relaxed focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-3.5 rounded-full bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 text-white font-extrabold text-xs flex items-center gap-2 transition-all shadow-xs cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Account Settings</span>
            </button>
          </form>
        </div>

      </div>

    </div>
  );
};
