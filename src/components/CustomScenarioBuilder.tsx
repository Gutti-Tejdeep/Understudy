import React, { useState } from 'react';
import { RoleplayPersona, CategoryType, PersonaDifficulty } from '../types';
import { Sparkles, Bot, AlertCircle, Loader2, Send } from 'lucide-react';

interface CustomScenarioBuilderProps {
  onScenarioCreated: (persona: RoleplayPersona) => void;
  onCancel: () => void;
}

export const CustomScenarioBuilder: React.FC<CustomScenarioBuilderProps> = ({
  onScenarioCreated,
  onCancel,
}) => {
  const [promptBrief, setPromptBrief] = useState('');
  const [category, setCategory] = useState<CategoryType>('Career & Salary');
  const [difficulty, setDifficulty] = useState<PersonaDifficulty>('Defensive / Hostile');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sampleIdeas = [
    "Confronting my client about a 60-day overdue invoice of $45,000.",
    "Asking my CTO to delay a major product launch due to critical security risks.",
    "Telling my co-founder that I want to leave the business and sell my 30% equity.",
    "Handling a angry customer who had their account suspended for TOS violations."
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptBrief.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/scenarios/auto-build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userBrief: promptBrief,
          category,
          difficulty,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to auto-architect scenario.');
      }

      const persona: RoleplayPersona = await res.json();
      onScenarioCreated(persona);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error creating custom scenario.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl max-w-2xl mx-auto my-6 text-slate-100">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center">
          <Bot className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100">AI Custom Scenario Architect</h2>
          <p className="text-xs text-slate-400">Describe any upcoming real-world conversation in plain language</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            What conversation are you preparing for? (Details matter!)
          </label>
          <textarea
            value={promptBrief}
            onChange={(e) => setPromptBrief(e.target.value)}
            rows={4}
            placeholder="E.g., 'I need to ask my CEO for a $30k budget allocation for AI tooling, but she is hyper-focused on Q3 profitability and hates unproven software expenses...'"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {/* Quick Suggestion Chips */}
        <div>
          <span className="text-[11px] font-medium text-slate-400 block mb-1.5">
            Quick inspiration prompts:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {sampleIdeas.map((idea, idx) => (
              <button
                type="button"
                key={idx}
                onClick={() => setPromptBrief(idea)}
                className="text-[10px] bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700/60 rounded-lg px-2.5 py-1 text-left transition-colors"
              >
                "{idea}"
              </button>
            ))}
          </div>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryType)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="Career & Salary">Career & Salary</option>
              <option value="Management & HR">Management & HR</option>
              <option value="Sales & Deals">Sales & Deals</option>
              <option value="Founders & VC">Founders & VC</option>
              <option value="Personal & Boundaries">Personal & Boundaries</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Counterpart Disposition / Resistance
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as PersonaDifficulty)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="Gentle">Gentle (Receptive, easily persuaded)</option>
              <option value="Firm / Skeptical">Firm / Skeptical (Requires strong proof)</option>
              <option value="Defensive / Hostile">Defensive / Hostile (Emotional pushback)</option>
              <option value="Cold & Analytical">Cold & Analytical (Strict data focus)</option>
              <option value="Unpredictable">Unpredictable (Shifting tactics)</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || !promptBrief.trim()}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/20 flex items-center gap-2 disabled:opacity-50 transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Architecting Persona...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-indigo-200" />
                <span>Generate Custom Persona</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
