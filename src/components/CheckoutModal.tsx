import React, { useState } from 'react';
import { UserProfile } from '../types';
import { 
  X, 
  CreditCard, 
  ShieldCheck, 
  CheckCircle2, 
  Lock, 
  AlertCircle, 
  Loader2, 
  Sparkles,
  Smartphone,
  Building2,
  Check
} from 'lucide-react';

export interface PlanSelection {
  id: 'pro' | 'enterprise';
  title: string;
  priceFormatted: string;
  billingCycle: 'monthly' | 'annual';
  amountINR: number;
}

interface CheckoutModalProps {
  user: UserProfile | null;
  selectedPlan: PlanSelection | null;
  onClose: () => void;
  onPaymentSuccess: (updatedUser: UserProfile) => void;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  user,
  selectedPlan,
  onClose,
  onPaymentSuccess,
  addToast
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [upiId, setUpiId] = useState('');

  if (!selectedPlan) return null;

  const handleSimulatePayment = async () => {
    setIsVerifying(true);
    try {
      // Call server backend to verify payment and process plan update
      const response = await fetch('/api/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || `usr-${Date.now()}`,
          plan: selectedPlan.id,
          billingCycle: selectedPlan.billingCycle,
          amountINR: selectedPlan.amountINR,
          testPaymentId: `pay_test_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
        })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setIsSuccess(true);
        addToast(`Payment verified by server! Upgraded to ${selectedPlan.title}.`, 'success');
        
        setTimeout(() => {
          const updatedUser: UserProfile = {
            id: result.user?.id || user?.id || `usr-${Date.now()}`,
            name: user?.name || 'Candidate',
            email: user?.email || 'user@example.com',
            plan: selectedPlan.id,
            scansUsed: user?.scansUsed || 0,
            scansLimit: 9999,
            defaultResumeText: user?.defaultResumeText,
            createdAt: user?.createdAt || new Date().toISOString()
          };
          onPaymentSuccess(updatedUser);
        }, 1200);
      } else {
        addToast(result.error || 'Server payment verification failed. Please try again.', 'error');
        setIsVerifying(false);
      }
    } catch (err) {
      console.error("Payment verification error:", err);
      addToast('Network error verifying payment with server.', 'error');
      setIsVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md transition-all animate-fadeIn">
      <div 
        className="relative w-full max-w-xl rounded-3xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-white/10 shadow-2xl p-6 sm:p-8 space-y-6 text-slate-800 dark:text-slate-100 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="space-y-2 border-b border-slate-200/80 dark:border-slate-800 pb-4 pr-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-bold font-mono">
            <Lock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>256-Bit SSL Encrypted Checkout</span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Secure Plan Subscription
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            You are subscribing to <strong className="text-slate-900 dark:text-white">{selectedPlan.title}</strong> ({selectedPlan.billingCycle} billing).
          </p>
        </div>

        {/* Notice Banner */}
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 space-y-1">
          <div className="flex items-center gap-2 font-bold text-xs">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>Payments standard mode notice</span>
          </div>
          <p className="text-xs font-medium leading-relaxed pl-6">
            Payments are coming soon. Your plan will not change until payment is completed.
          </p>
        </div>

        {/* Order Summary Box */}
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">
            <span>Selected Plan</span>
            <span>Billing Total</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-base font-extrabold text-slate-900 dark:text-white">{selectedPlan.title}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                {selectedPlan.billingCycle === 'annual' ? 'Billed Annually' : 'Billed Monthly'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 font-mono">
                {selectedPlan.priceFormatted}
              </p>
              <p className="text-[10px] text-slate-400 font-mono">Includes taxes</p>
            </div>
          </div>
        </div>

        {/* Payment Gateway Interface (Indian Gateway Placeholder) */}
        <div className="space-y-3">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider font-mono">
            Payment Method (Indian Gateway Ready)
          </label>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setPaymentMethod('upi')}
              className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                paymentMethod === 'upi'
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-600 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
              }`}
            >
              <Smartphone className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>UPI / GPay</span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('card')}
              className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                paymentMethod === 'card'
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-600 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
              }`}
            >
              <CreditCard className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Card</span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('netbanking')}
              className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                paymentMethod === 'netbanking'
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-600 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
              }`}
            >
              <Building2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Net Banking</span>
            </button>
          </div>

          {paymentMethod === 'upi' && (
            <div className="pt-2">
              <input
                type="text"
                placeholder="Enter UPI ID (e.g. user@okaxis, user@paytm)"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-600"
              />
            </div>
          )}
        </div>

        {/* Test Payment Mode Section */}
        <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-indigo-600 text-white font-mono">
              TEST PAYMENT MODE
            </span>
            <span className="text-[11px] text-indigo-700 dark:text-indigo-300 font-mono font-bold">
              Server Verification Enabled
            </span>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
            Since real production credentials are pending setup, click below to execute a simulated checkout transaction. The server will verify the payment before upgrading your plan.
          </p>

          <button
            onClick={handleSimulatePayment}
            disabled={isVerifying || isSuccess}
            className={`w-full py-3.5 rounded-full font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
              isSuccess
                ? 'bg-emerald-600 text-white cursor-default'
                : isVerifying
                ? 'bg-indigo-500 text-white cursor-wait'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white active:scale-[0.98]'
            }`}
          >
            {isSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>Payment Verified by Server!</span>
              </>
            ) : isVerifying ? (
              <>
                <Loader2 className="w-4 h-4 text-white animate-spin" />
                <span>Verifying Transaction with Server...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Simulate Test Payment & Verify ({selectedPlan.priceFormatted})</span>
              </>
            )}
          </button>
        </div>

        {/* Footer Guarantee Note */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Zero-risk 14-day refund guarantee
          </span>
          <button 
            onClick={onClose}
            className="text-slate-500 dark:text-slate-400 hover:underline font-medium"
          >
            Cancel and stay on Free plan
          </button>
        </div>

      </div>
    </div>
  );
};
