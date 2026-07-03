import React, { useState } from 'react';
import { RoleplayPersona } from '../types';
import { Shield, Sparkles, ChevronDown, ChevronUp, Mic, AlertTriangle, Target, UserCheck } from 'lucide-react';

interface ScenarioCardProps {
  persona: RoleplayPersona;
  onSelect: (persona: RoleplayPersona) => void;
}

export const ScenarioCard: React.FC<ScenarioCardProps> = ({ persona, onSelect }) => {
  const [showDetails, setShowDetails] = useState(false);

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Gentle':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Firm / Skeptical':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'Defensive / Hostile':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'Cold & Analytical':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      default:
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
    }
  };

  return (
    <div className="bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-5 shadow-lg transition-all duration-300 flex flex-col justify-between group relative overflow-hidden">
      {/* Glow backdrop effect on hover */}
      <div className="absolute -right-20 -top-20 w-40 h-40 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-all pointer-events-none" />

      <div>
        {/* Header: Avatar, Name & Difficulty */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <img
              src={persona.avatarUrl}
              alt={persona.name}
              className="w-14 h-14 rounded-xl object-cover border-2 border-slate-700 group-hover:border-indigo-500/50 transition-colors shadow-md"
            />
            <div>
              <h3 className="text-base font-bold text-slate-100 group-hover:text-indigo-300 transition-colors flex items-center gap-2">
                {persona.name}
              </h3>
              <p className="text-xs font-medium text-indigo-400">{persona.title}</p>
              <p className="text-[11px] text-slate-400 font-mono">{persona.companyOrContext}</p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <span className={`text-[10px] font-semibold uppercase font-mono px-2 py-0.5 rounded-full border ${getDifficultyColor(persona.difficulty)}`}>
              {persona.difficulty}
            </span>
            <span className="text-[10px] text-slate-400 flex items-center gap-1 bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700/50">
              <Mic className="w-3 h-3 text-indigo-400" />
              Voice: {persona.voiceName}
            </span>
          </div>
        </div>

        {/* Category & Tags */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {persona.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] font-medium bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700/40"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Summary */}
        <p className="text-xs text-slate-300 leading-relaxed mb-4 line-clamp-3">
          {persona.summary}
        </p>

        {/* Target Goal Banner */}
        <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800 mb-3 text-xs">
          <div className="flex items-center gap-1.5 text-indigo-300 font-semibold mb-1">
            <Target className="w-3.5 h-3.5 text-indigo-400" />
            <span>Your Target Objective:</span>
          </div>
          <p className="text-slate-300 text-[11px]">{persona.targetUserGoal}</p>
        </div>

        {/* Hidden Concerns Drawer Toggle */}
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-[11px] font-medium text-slate-400 hover:text-slate-200 flex items-center gap-1 mb-3 transition-colors"
        >
          {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {showDetails ? 'Hide Persona Intel' : 'Peek Persona Hidden Motivations & Fears'}
        </button>

        {showDetails && (
          <div className="bg-slate-950/80 rounded-xl p-3 border border-amber-500/20 mb-4 space-y-2 text-xs">
            <div className="flex items-center gap-1.5 text-amber-400 font-semibold text-[11px]">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span>Counterpart Secret Unsaid Concerns:</span>
            </div>
            <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px]">
              {persona.hiddenConcerns.map((concern, idx) => (
                <li key={idx} className="leading-snug">{concern}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Action Button */}
      <button
        onClick={() => onSelect(persona)}
        className="w-full mt-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all group-hover:scale-[1.01]"
      >
        <Sparkles className="w-4 h-4 text-indigo-200" />
        <span>Start AI Rehearsal</span>
      </button>
    </div>
  );
};
