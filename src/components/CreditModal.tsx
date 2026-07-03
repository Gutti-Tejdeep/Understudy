import React from 'react';
import { CREDIT_PACKAGES } from '../data/presets';
import { CreditPackage } from '../types';
import { CreditCard, Check, Sparkles, X, ShieldCheck, Zap } from 'lucide-react';

interface CreditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPurchase: (pkg: CreditPackage) => void;
  credits: number;
  isUnlimited: boolean;
}

export const CreditModal: React.FC<CreditModalProps> = ({
  isOpen,
  onClose,
  onPurchase,
  credits,
  isUnlimited,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative text-slate-100 animate-in fade-in zoom-in duration-200">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center max-w-md mx-auto mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-400 mb-3 border border-indigo-500/30">
            <CreditCard className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white">Understudy Rehearsal Passes</h2>
          <p className="text-xs text-slate-400 mt-1">
            High-stakes preparation on demand. Pay only when an important conversation arises, or subscribe for unlimited executive practice.
          </p>

          <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-medium text-slate-300">
            <span>Current Balance:</span>
            <span className="font-bold text-indigo-400">
              {isUnlimited ? 'Unlimited Pro Pass' : `${credits} ${credits === 1 ? 'Credit' : 'Credits'}`}
            </span>
          </div>
        </div>

        {/* Package Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {CREDIT_PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className={`rounded-2xl p-5 border flex flex-col justify-between relative transition-all ${
                pkg.popular
                  ? 'bg-gradient-to-b from-indigo-950/80 to-slate-900 border-indigo-500 shadow-xl shadow-indigo-500/10'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-700'
              }`}
            >
              {pkg.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-500 text-white text-[9px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full shadow-md">
                  Most Popular
                </span>
              )}

              <div>
                <h3 className="text-sm font-bold text-white mb-1">{pkg.name}</h3>
                <p className="text-[11px] text-slate-400 min-h-[32px] mb-3 leading-tight">
                  {pkg.description}
                </p>

                <div className="mb-4">
                  <div className="text-2xl font-extrabold text-white">{pkg.price}</div>
                  <div className="text-[10px] font-mono text-indigo-400">{pkg.pricePerSession}</div>
                </div>
              </div>

              <button
                onClick={() => onPurchase(pkg)}
                className={`w-full py-2.5 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 ${
                  pkg.popular
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Get {pkg.name}</span>
              </button>
            </div>
          ))}
        </div>

        {/* Guarantees Footer */}
        <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 pt-4 border-t border-slate-800">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>100% Satisfaction Guarantee</span>
          </div>
          <div>Instant credit top-up • Diagnostic report included</div>
        </div>
      </div>
    </div>
  );
};
