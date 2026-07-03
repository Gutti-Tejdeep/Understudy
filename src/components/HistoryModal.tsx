import React from 'react';
import { PracticeSession } from '../types';
import { History, X, ChevronRight, Sparkles, Calendar, Clock, Award, Trash2 } from 'lucide-react';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  pastSessions: PracticeSession[];
  onSelectSessionReport: (session: PracticeSession) => void;
  onClearHistory: () => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  pastSessions,
  onSelectSessionReport,
  onClearHistory,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl relative text-slate-100 max-h-[85vh] flex flex-col">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-slate-800 text-indigo-400 flex items-center justify-center border border-slate-700">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Rehearsal Vault & Reports</h2>
            <p className="text-xs text-slate-400">Review past conversations, scores, and battle card cheat sheets</p>
          </div>
        </div>

        {pastSessions.length === 0 ? (
          <div className="text-center py-12 bg-slate-950 rounded-2xl border border-slate-800 my-4">
            <Sparkles className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-xs text-slate-400">No past rehearsals saved yet.</p>
            <p className="text-[11px] text-slate-500 mt-1">Start a rehearsal from the scenario library to generate your first diagnostic report.</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-3 my-2 pr-1">
            {pastSessions.map((session) => (
              <div
                key={session.id}
                onClick={() => onSelectSessionReport(session)}
                className="bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-4 transition-all cursor-pointer flex items-center justify-between gap-4 group"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={session.scenario.avatarUrl}
                    alt={session.scenario.name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-700"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-slate-100 group-hover:text-indigo-300 transition-colors">
                      {session.scenario.name} ({session.scenario.title})
                    </h3>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1 font-mono">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        {new Date(session.startTime).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-500" />
                        {Math.round(session.durationSeconds / 60)} min
                      </span>
                      <span>{session.messages.length} Turns</span>
                    </div>
                  </div>
                </div>

                {session.report && (
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-lg font-bold text-indigo-400 block leading-tight">
                        {session.report.overallScore}/100
                      </span>
                      <span className="text-[10px] uppercase font-mono text-amber-400">
                        Grade {session.report.grade}
                      </span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {pastSessions.length > 0 && (
          <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs">
            <button
              onClick={onClearHistory}
              className="text-rose-400 hover:text-rose-300 flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
            <span className="text-slate-500">{pastSessions.length} sessions stored locally</span>
          </div>
        )}
      </div>
    </div>
  );
};
