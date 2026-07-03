import React from 'react';
import { ShieldAlert, Sparkles, CreditCard, History, PlusCircle, Volume2 } from 'lucide-react';

interface NavbarProps {
  credits: number;
  isUnlimited: boolean;
  onOpenCreditModal: () => void;
  onOpenHistoryModal: () => void;
  onNewScenario: () => void;
  activeView: 'library' | 'studio' | 'report';
}

export const Navbar: React.FC<NavbarProps> = ({
  credits,
  isUnlimited,
  onOpenCreditModal,
  onOpenHistoryModal,
  onNewScenario,
  activeView,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-slate-100 px-4 lg:px-8 py-3.5 shadow-xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Identity */}
        <div 
          onClick={onNewScenario}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-indigo-400 group-hover:text-indigo-300 transition-colors" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
                Understudy
              </span>
              <span className="text-[10px] font-mono font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                AI Rehearsal
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              High-Stakes Conversation Rehearsal & Feedback Engine
            </p>
          </div>
        </div>

        {/* Action Controls & Credit Ledger */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* History Vault button */}
          <button
            onClick={onOpenHistoryModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-white border border-slate-700/60 text-xs font-medium transition-all"
            title="View Past Rehearsals & Reports"
          >
            <History className="w-4 h-4 text-slate-400" />
            <span className="hidden md:inline">Past Rehearsals</span>
          </button>

          {/* New Scenario button */}
          {activeView !== 'library' && (
            <button
              onClick={onNewScenario}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-medium transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Scenario Library</span>
            </button>
          )}

          {/* Credits Badge & Buy Button */}
          <button
            onClick={onOpenCreditModal}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-slate-800 to-slate-850 hover:from-slate-750 hover:to-slate-800 border border-indigo-500/30 text-xs font-semibold text-slate-200 shadow-md transition-all group"
          >
            <div className="flex items-center justify-center w-5 h-5 rounded-md bg-indigo-500/20 text-indigo-400 group-hover:scale-110 transition-transform">
              <CreditCard className="w-3.5 h-3.5" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">
                Rehearsal Pass
              </span>
              <span className="text-xs font-bold text-indigo-300">
                {isUnlimited ? 'Unlimited Pro' : `${credits} ${credits === 1 ? 'Credit' : 'Credits'}`}
              </span>
            </div>
            <span className="ml-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">
              Top Up
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
