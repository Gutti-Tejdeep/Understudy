import React, { useState } from 'react';
import { DiagnosticReport } from '../types';
import { 
  Award, CheckCircle2, AlertTriangle, ArrowRight, RotateCcw, Copy, 
  Sparkles, Shield, FileText, ChevronRight, Check, Target, Zap, TrendingUp, HeartHandshake
} from 'lucide-react';

interface DiagnosticReportViewProps {
  report: DiagnosticReport;
  onReRunSession: () => void;
  onBackToLibrary: () => void;
}

export const DiagnosticReportView: React.FC<DiagnosticReportViewProps> = ({
  report,
  onReRunSession,
  onBackToLibrary,
}) => {
  const [copiedBattleCard, setCopiedBattleCard] = useState(false);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    if (score >= 60) return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
  };

  const getMomentBadge = (classification: string) => {
    switch (classification) {
      case 'strong_move':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Strong Move</span>;
      case 'missed_opportunity':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20">Missed Opportunity</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-rose-500/10 text-rose-400 border border-rose-500/20">Critical Misstep</span>;
    }
  };

  const handleCopyBattleCard = () => {
    const text = `UNDERSTUDY BATTLE CARD - ${report.counterpartName}
Overall Score: ${report.overallScore}/100 (${report.grade})
Core Anchor: ${report.battleCardSummary.coreAnchor}
Mindset Trigger: ${report.battleCardSummary.mindsetTrigger}

RED LINES:
${report.battleCardSummary.redLines.map(r => `• ${r}`).join('\n')}

PIVOT PHRASES:
${report.battleCardSummary.pivotPhrases.map(p => `• "${p}"`).join('\n')}
`;
    navigator.clipboard.writeText(text);
    setCopiedBattleCard(true);
    setTimeout(() => setCopiedBattleCard(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6 text-slate-100 pb-16">
      {/* Top Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-indigo-400 font-semibold uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              Post-Rehearsal Diagnostic Report • {report.date}
            </div>
            <h1 className="text-2xl font-bold text-white">
              Roleplay Analysis: {report.counterpartName}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Readiness Verdict: <span className="text-slate-200 font-medium">{report.readinessStatus}</span>
            </p>
          </div>

          {/* Overall Readiness Score Card */}
          <div className="flex items-center gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="text-center">
              <div className="text-3xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                {report.overallScore}
              </div>
              <div className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                Readiness / 100
              </div>
            </div>
            <div className="h-10 w-px bg-slate-800" />
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-400">
                {report.grade}
              </div>
              <div className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                Grade
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 mt-6 pt-4 border-t border-slate-800/80">
          <button
            onClick={onReRunSession}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Re-Run Session with Same Persona</span>
          </button>
          <button
            onClick={onBackToLibrary}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors"
          >
            <span>Back to Scenario Library</span>
          </button>
        </div>
      </div>

      {/* Grid: 5 Core Metric Bars & Counterpart Retrospective */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 5 Core Metric Bars */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-400" /> Executive Performance Breakdown
          </h2>

          <div className="space-y-3.5">
            {[
              { name: 'Composure & Emotional Regulation', val: report.metrics.composure, desc: 'Avoided defensiveness, maintained calm tone' },
              { name: 'Value Anchoring & Proof', val: report.metrics.valueAnchoring, desc: 'Firmness on numbers, deliverables, & ROI' },
              { name: 'Objection Handling & Pivot', val: report.metrics.objectionHandling, desc: 'Neutralized pushback with empathy & logic' },
              { name: 'Emotional Tact & Active Listening', val: report.metrics.emotionalTact, desc: 'Acknowledged counterpart position' },
              { name: 'Assertiveness & Boundaries', val: report.metrics.assertiveness, desc: 'Held ground without ceding power' },
            ].map((m, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-200">{m.name}</span>
                  <span className="font-mono text-indigo-400 font-bold">{m.val}%</span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-700"
                    style={{ width: `${m.val}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-400">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Counterpart Retrospective (Character Mind Reading) */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-purple-400 uppercase tracking-wider flex items-center gap-2 mb-3">
              <HeartHandshake className="w-4 h-4 text-purple-400" /> Counterpart Private Mindset
            </h2>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                  Initial Perception of You:
                </span>
                <p className="text-slate-200">{report.counterpartRetrospective.initialPerception}</p>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-purple-500/20">
                <span className="text-[10px] font-bold text-purple-400 uppercase block mb-1">
                  The Critical Turning Point:
                </span>
                <p className="text-slate-200">{report.counterpartRetrospective.turningPoint}</p>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                  Final Impression left on Counterpart:
                </span>
                <p className="text-slate-200">{report.counterpartRetrospective.finalImpression}</p>
              </div>
            </div>
          </div>

          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-xs text-amber-300">
            <span className="font-bold block text-[10px] uppercase tracking-wider text-amber-400 mb-0.5">
              Secret Unmet Need:
            </span>
            <span>"{report.counterpartRetrospective.secretUnmetNeed}"</span>
          </div>
        </div>
      </div>

      {/* Battle Card Summary Cheat Sheet (Pocket Reference) */}
      <div className="bg-gradient-to-br from-indigo-950/80 via-slate-900 to-purple-950/80 border border-indigo-500/30 rounded-2xl p-6 shadow-2xl relative">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white">Your Pocket Battle Card Cheat Sheet</h2>
          </div>
          <button
            onClick={handleCopyBattleCard}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition-colors"
          >
            {copiedBattleCard ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedBattleCard ? 'Copied!' : 'Copy Battle Card'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block mb-1">
              Core Demand Anchor
            </span>
            <p className="text-slate-200 font-medium">{report.battleCardSummary.coreAnchor}</p>
          </div>

          <div className="bg-slate-950/80 p-4 rounded-xl border border-rose-500/20">
            <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider block mb-1">
              Your Non-Negotiable Red Lines
            </span>
            <ul className="list-disc list-inside space-y-1 text-slate-300">
              {report.battleCardSummary.redLines.map((line, idx) => (
                <li key={idx}>{line}</li>
              ))}
            </ul>
          </div>

          <div className="bg-slate-950/80 p-4 rounded-xl border border-purple-500/20">
            <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider block mb-1">
              Go-To Pivot Phrases
            </span>
            <ul className="space-y-1 text-slate-300 italic">
              {report.battleCardSummary.pivotPhrases.map((phrase, idx) => (
                <li key={idx}>"{phrase}"</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-800/80 text-xs text-slate-300 flex items-center gap-2">
          <span className="font-bold text-indigo-300">Grounding Mindset:</span>
          <span className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded text-[11px] font-medium">
            {report.battleCardSummary.mindsetTrigger}
          </span>
        </div>
      </div>

      {/* Key Moments & Reframe Scripts (Yoodli Style) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <FileText className="w-5 h-5 text-indigo-400" /> Key Moments & Script Reframes
        </h2>

        <div className="space-y-4">
          {report.keyMoments.map((moment, idx) => (
            <div
              key={idx}
              className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                <span className="text-xs font-mono font-bold text-slate-400">
                  Turn #{moment.turnIndex}
                </span>
                {getMomentBadge(moment.classification)}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] font-bold text-indigo-300 uppercase block mb-1">You Said:</span>
                  <p className="text-slate-200">"{moment.userSaid}"</p>
                </div>

                <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] font-bold text-purple-300 uppercase block mb-1">Counterpart Response:</span>
                  <p className="text-slate-200">"{moment.counterpartSaid}"</p>
                </div>
              </div>

              <div className="text-xs text-slate-300 leading-relaxed bg-slate-900/50 p-3 rounded-lg">
                <span className="font-bold text-amber-400 block text-[11px] uppercase tracking-wider mb-1">
                  Tactical Coach Analysis:
                </span>
                <p>{moment.analysis}</p>
              </div>

              <div className="text-xs text-slate-200 bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-lg">
                <span className="font-bold text-emerald-400 block text-[11px] uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Superior Reframe Script:
                </span>
                <p className="italic text-emerald-100">"{moment.suggestedAlternative}"</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actionable Golden Rules Checklist */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Golden Rules for Your Real Conversation
        </h2>

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-200">
          {report.actionableChecklist.map((rule, idx) => (
            <li key={idx} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                ✓
              </span>
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
