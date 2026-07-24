import React, { useState } from 'react';
import { Page, UserProfile } from '../types';
import { CheckoutModal, PlanSelection } from './CheckoutModal';
import { 
  Check, 
  Sparkles, 
  Zap, 
  ChevronDown, 
  ChevronUp,
  CreditCard,
  Building,
  Lock
} from 'lucide-react';

interface PricingPageProps {
  user: UserProfile | null;
  setCurrentPage: (page: Page) => void;
  onUpgradePlan: (updatedUser: UserProfile) => void;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({
  user,
  setCurrentPage,
  onUpgradePlan,
  addToast
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);
  const [checkoutPlan, setCheckoutPlan] = useState<PlanSelection | null>(null);

  const handleOpenCheckout = (
    id: 'pro' | 'enterprise',
    title: string,
    amountINR: number,
    priceFormatted: string
  ) => {
    setCheckoutPlan({
      id,
      title,
      priceFormatted,
      billingCycle,
      amountINR
    });
  };

  const handlePaymentSuccess = (updatedUser: UserProfile) => {
    onUpgradePlan(updatedUser);
    setCheckoutPlan(null);
  };

  const faqs = [
    {
      q: 'How do free scan credits work?',
      a: 'Every new user receives 3 free ATS analysis credits upon registration. Each scan compares your resume against a target job description using Gemini AI.'
    },
    {
      q: 'How does payment verification work?',
      a: 'All subscription requests are processed through a secure checkout modal and verified server-side before upgrading your account. Test payment mode is active for sandbox testing.'
    },
    {
      q: 'Can I cancel my subscription at any time?',
      a: 'Yes, absolutely! You can manage or change your plan at any time from your Account Settings.'
    },
    {
      q: 'Is my resume data kept private and secure?',
      a: 'Yes. All data transmissions are SSL encrypted. We never sell, share, or train public AI models on your personal resume data.'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 text-slate-800 dark:text-slate-100">
      
      {/* Title & Header */}
      <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md rounded-3xl p-8 sm:p-12 border border-slate-200/80 dark:border-white/10 shadow-sm text-center max-w-4xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-bold font-mono">
          <Zap className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>Flexible Freemium Pricing (INR)</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Invest in Your Career Acceleration
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-base max-w-2xl mx-auto font-medium">
          Start free with 3 AI scans. Upgrade to Pro Pilot or Career Coach for unlimited scans, metric bullet rewrites, and interview preparation.
        </p>

        {/* Monthly vs Annual Toggle */}
        <div className="pt-4 flex items-center justify-center gap-3">
          <span className={`text-xs font-bold ${billingCycle === 'monthly' ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
            Monthly Billing
          </span>
          <button
            onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'annual' : 'monthly')}
            className="w-14 h-7 bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-full p-1 transition-colors relative cursor-pointer"
            aria-label="Toggle billing cycle"
          >
            <div
              className={`w-5 h-5 rounded-full bg-indigo-600 transition-transform ${
                billingCycle === 'annual' ? 'translate-x-7' : 'translate-x-0'
              }`}
            ></div>
          </button>
          <span className={`text-xs font-bold flex items-center gap-1.5 ${billingCycle === 'annual' ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
            Annual Billing
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold">
              Save 16%
            </span>
          </span>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
        
        {/* Tier 1: Free Candidate */}
        <div className="p-8 rounded-3xl bg-white/80 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-white/10 space-y-6 flex flex-col justify-between hover:border-indigo-300 dark:hover:border-indigo-500/50 transition-all shadow-sm">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Free Candidate</h3>
              <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-mono font-bold">
                ₹0 Free
              </span>
            </div>
            <div className="space-y-1">
              <p className="text-4xl font-extrabold text-slate-900 dark:text-white font-mono">₹0</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Forever free starter credits</p>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-4 font-medium">
              Perfect for testing your resume against a target job description.
            </p>

            <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300 pt-2 font-medium">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>3 AI Resume Scans Included</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Overall ATS Match Score (0-100)</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Top 5 Missing Keyword Alerts</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Standard Section Critiques</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => setCurrentPage('analyzer')}
            className="w-full py-3.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-sm border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
          >
            {user?.plan === 'free' ? 'Current Active Plan' : 'Start Free'}
          </button>
        </div>

        {/* Tier 2: Pro Pilot (Most Popular) */}
        <div className="relative p-8 rounded-3xl bg-indigo-600 dark:bg-indigo-700 text-white space-y-6 flex flex-col justify-between shadow-xl">
          
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-slate-900 text-white font-extrabold text-xs tracking-wider uppercase shadow-md">
            Most Popular Choice
          </div>

          <div className="space-y-4 pt-2">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-extrabold text-white flex items-center gap-1.5">
                <span>Pro Pilot</span>
                <Sparkles className="w-4 h-4 text-amber-300" />
              </h3>
              <span className="px-3 py-1 rounded-full bg-indigo-500 text-white text-xs font-mono font-bold border border-indigo-400">
                PRO AI
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-4xl font-extrabold text-white font-mono">
                {billingCycle === 'monthly' ? '₹99' : '₹999'}
                <span className="text-sm font-normal text-indigo-200">
                  /{billingCycle === 'monthly' ? 'month' : 'year'}
                </span>
              </p>
              <p className="text-xs text-indigo-100 font-medium">
                {billingCycle === 'annual' ? 'Billed ₹999 annually' : 'Billed ₹99 monthly'}
              </p>
            </div>

            <p className="text-xs text-indigo-100 leading-relaxed border-t border-indigo-500 pt-4 font-medium">
              For active job seekers who want unlimited analyses, metric bullet rewrites, and interview preparation.
            </p>

            <ul className="space-y-2.5 text-xs text-white pt-2 font-medium">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-amber-300 shrink-0" />
                <strong className="text-white">Unlimited AI Resume Scans</strong>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Deep Impact Bullet Point Rewriter</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Full Missing Skill & Keyword Matrix</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Tailored Behavioral Interview Prep</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Export PDF & Markdown Reports</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Saved History & Resume Vault</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => handleOpenCheckout(
              'pro',
              'Pro Pilot',
              billingCycle === 'monthly' ? 99 : 999,
              billingCycle === 'monthly' ? '₹99/month' : '₹999/year'
            )}
            className="w-full py-3.5 rounded-full bg-white text-indigo-700 hover:bg-indigo-50 font-extrabold text-sm shadow-md transition-all active:scale-[0.98] cursor-pointer"
          >
            {user?.plan === 'pro'
              ? 'Pro Plan Active'
              : billingCycle === 'monthly'
              ? 'Upgrade to Pro Pilot (₹99/month)'
              : 'Upgrade to Pro Pilot (₹999/year)'}
          </button>
        </div>

        {/* Tier 3: Career Coach */}
        <div className="p-8 rounded-3xl bg-white/80 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-white/10 space-y-6 flex flex-col justify-between hover:border-indigo-300 dark:hover:border-indigo-500/50 transition-all shadow-sm">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Career Coach</h3>
              <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 text-xs font-mono font-bold border border-indigo-100 dark:border-indigo-800">
                Teams
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-4xl font-extrabold text-slate-900 dark:text-white font-mono">
                {billingCycle === 'monthly' ? '₹299' : '₹2,999'}
                <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                  /{billingCycle === 'monthly' ? 'month' : 'year'}
                </span>
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Multi-client support</p>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-4 font-medium">
              Designed for career counselors, recruiters, and placement agency leads.
            </p>

            <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300 pt-2 font-medium">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span>Everything in Pro Pilot Plan</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span>Multi-Candidate Comparison Matrix</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span>Custom Branded Client Reports</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span>Priority Gemini API Speed</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => handleOpenCheckout(
              'enterprise',
              'Career Coach',
              billingCycle === 'monthly' ? 299 : 2999,
              billingCycle === 'monthly' ? '₹299/month' : '₹2,999/year'
            )}
            className="w-full py-3.5 rounded-full bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-extrabold text-sm transition-all active:scale-[0.98] cursor-pointer"
          >
            {user?.plan === 'enterprise'
              ? 'Career Coach Active'
              : billingCycle === 'monthly'
              ? 'Select Career Coach (₹299/month)'
              : 'Select Career Coach (₹2,999/year)'}
          </button>
        </div>

      </div>

      {/* Feature Comparison Matrix */}
      <div className="p-8 rounded-3xl bg-white/80 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-white/10 space-y-6 shadow-sm">
        <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white text-center">
          Detailed Plan Comparison
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-mono">
                <th className="py-3 px-4 font-bold uppercase">Feature</th>
                <th className="py-3 px-4 font-bold uppercase text-center">Free Candidate</th>
                <th className="py-3 px-4 font-bold uppercase text-center text-indigo-600 dark:text-indigo-400">Pro Pilot</th>
                <th className="py-3 px-4 font-bold uppercase text-center text-slate-900 dark:text-white">Career Coach</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300 font-medium">
              <tr>
                <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">Monthly AI Resume Scans</td>
                <td className="py-3.5 px-4 text-center">3 Free Credits</td>
                <td className="py-3.5 px-4 text-center font-bold text-indigo-600 dark:text-indigo-400">Unlimited</td>
                <td className="py-3.5 px-4 text-center font-bold text-slate-900 dark:text-white">Unlimited</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">ATS Match Score Gauge</td>
                <td className="py-3.5 px-4 text-center"><Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mx-auto" /></td>
                <td className="py-3.5 px-4 text-center"><Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mx-auto" /></td>
                <td className="py-3.5 px-4 text-center"><Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mx-auto" /></td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">Missing Keywords Identification</td>
                <td className="py-3.5 px-4 text-center">Top 5</td>
                <td className="py-3.5 px-4 text-center font-bold text-indigo-600 dark:text-indigo-400">Full Matrix</td>
                <td className="py-3.5 px-4 text-center font-bold text-slate-900 dark:text-white">Full Matrix</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">AI Impact Bullet Rewriter</td>
                <td className="py-3.5 px-4 text-center text-slate-400">—</td>
                <td className="py-3.5 px-4 text-center"><Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mx-auto" /></td>
                <td className="py-3.5 px-4 text-center"><Check className="w-4 h-4 text-slate-900 dark:text-white mx-auto" /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="max-w-3xl mx-auto space-y-6">
        <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white text-center">
          Frequently Asked Questions
        </h3>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-white/80 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-white/10 overflow-hidden shadow-xs"
            >
              <button
                onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                className="w-full text-left p-5 flex items-center justify-between font-bold text-sm text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
              >
                <span>{faq.q}</span>
                {expandedFaq === idx ? <ChevronUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </button>
              {expandedFaq === idx && (
                <div className="px-5 pb-5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3 font-medium">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Checkout Modal Flow */}
      {checkoutPlan && (
        <CheckoutModal
          user={user}
          selectedPlan={checkoutPlan}
          onClose={() => setCheckoutPlan(null)}
          onPaymentSuccess={handlePaymentSuccess}
          addToast={addToast}
        />
      )}

    </div>
  );
};
