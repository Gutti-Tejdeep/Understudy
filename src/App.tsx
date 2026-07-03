import React, { useState, useEffect } from 'react';
import { PRESET_SCENARIOS, CREDIT_PACKAGES } from './data/presets';
import { RoleplayPersona, CategoryType, PracticeSession, DiagnosticReport, CreditPackage } from './types';
import { Navbar } from './components/Navbar';
import { ScenarioCard } from './components/ScenarioCard';
import { CustomScenarioBuilder } from './components/CustomScenarioBuilder';
import { RoleplayStudio } from './components/RoleplayStudio';
import { DiagnosticReportView } from './components/DiagnosticReportView';
import { CreditModal } from './components/CreditModal';
import { HistoryModal } from './components/HistoryModal';
import { 
  ShieldAlert, Sparkles, PlusCircle, Search, Filter, 
  Target, Zap, AlertTriangle, Users, BookOpen
} from 'lucide-react';

export default function App() {
  const [credits, setCredits] = useState<number>(() => {
    const saved = localStorage.getItem('understudy_credits');
    return saved !== null ? parseInt(saved, 10) : 3; // 3 free starter rehearsal passes
  });

  const [isUnlimited, setIsUnlimited] = useState<boolean>(() => {
    return localStorage.getItem('understudy_unlimited') === 'true';
  });

  const [pastSessions, setPastSessions] = useState<PracticeSession[]>(() => {
    const saved = localStorage.getItem('understudy_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeView, setActiveView] = useState<'library' | 'studio' | 'report'>('library');
  const [selectedPersona, setSelectedPersona] = useState<RoleplayPersona | null>(null);
  const [activeReport, setActiveReport] = useState<DiagnosticReport | null>(null);
  const [customScenarios, setCustomScenarios] = useState<RoleplayPersona[]>(() => {
    const saved = localStorage.getItem('understudy_custom_scenarios');
    return saved ? JSON.parse(saved) : [];
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showCustomBuilder, setShowCustomBuilder] = useState(false);

  const [isCreditModalOpen, setIsCreditModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('understudy_credits', credits.toString());
  }, [credits]);

  useEffect(() => {
    localStorage.setItem('understudy_unlimited', isUnlimited.toString());
  }, [isUnlimited]);

  useEffect(() => {
    localStorage.setItem('understudy_history', JSON.stringify(pastSessions));
  }, [pastSessions]);

  useEffect(() => {
    localStorage.setItem('understudy_custom_scenarios', JSON.stringify(customScenarios));
  }, [customScenarios]);

  const allScenarios = [...customScenarios, ...PRESET_SCENARIOS];

  const filteredScenarios = allScenarios.filter((scenario) => {
    const matchesCategory = selectedCategory === 'All' || scenario.category === selectedCategory;
    const matchesSearch =
      scenario.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      scenario.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      scenario.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      scenario.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleStartSession = (persona: RoleplayPersona) => {
    if (!isUnlimited && credits <= 0) {
      setIsCreditModalOpen(true);
      return;
    }

    // Deduct 1 credit
    if (!isUnlimited) {
      setCredits((prev) => Math.max(0, prev - 1));
    }

    setSelectedPersona(persona);
    setActiveView('studio');
  };

  const handleCustomScenarioCreated = (newPersona: RoleplayPersona) => {
    setCustomScenarios((prev) => [newPersona, ...prev]);
    setShowCustomBuilder(false);
    handleStartSession(newPersona);
  };

  const handleFinishSession = (session: PracticeSession) => {
    setPastSessions((prev) => [session, ...prev]);
    if (session.report) {
      setActiveReport(session.report);
      setActiveView('report');
    } else {
      setActiveView('library');
    }
  };

  const handlePurchasePackage = (pkg: CreditPackage) => {
    if (pkg.unlimited) {
      setIsUnlimited(true);
    } else {
      setCredits((prev) => prev + pkg.credits);
    }
    setIsCreditModalOpen(false);
  };

  const handleSelectHistoryReport = (session: PracticeSession) => {
    if (session.report) {
      setActiveReport(session.report);
      setSelectedPersona(session.scenario);
      setIsHistoryModalOpen(false);
      setActiveView('report');
    }
  };

  const categories = [
    'All',
    'Career & Salary',
    'Management & HR',
    'Sales & Deals',
    'Founders & VC',
    'Personal & Boundaries',
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        credits={credits}
        isUnlimited={isUnlimited}
        onOpenCreditModal={() => setIsCreditModalOpen(true)}
        onOpenHistoryModal={() => setIsHistoryModalOpen(true)}
        onNewScenario={() => {
          setActiveView('library');
          setShowCustomBuilder(false);
        }}
        activeView={activeView}
      />

      {/* Main Content Body */}
      <main className="flex-1">
        {activeView === 'library' && (
          <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8">
            {/* Hero Header Section */}
            <div className="relative rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 p-6 sm:p-10 shadow-2xl overflow-hidden">
              <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="max-w-3xl relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-4">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Voice-Mode & Character Roleplay Engine</span>
                </div>

                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                  Rehearse High-Stakes Conversations Before They Happen
                </h1>

                <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                  Prepare for delicate salary negotiations, employee terminations, high-stakes enterprise sales calls, or founder equity disputes against persona-embodied AI counterparts. Receive instant Yoodli-style diagnostic scores and pocket battle cards.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => setShowCustomBuilder(true)}
                    className="px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-xl shadow-indigo-600/25 flex items-center gap-2 transition-all hover:scale-[1.02]"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Build Custom Persona / Scenario</span>
                  </button>

                  <button
                    onClick={() => setIsHistoryModalOpen(true)}
                    className="px-4 py-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/80 text-xs font-semibold transition-all"
                  >
                    <span>View Rehearsal Vault</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Custom Builder Container */}
            {showCustomBuilder && (
              <CustomScenarioBuilder
                onScenarioCreated={handleCustomScenarioCreated}
                onCancel={() => setShowCustomBuilder(false)}
              />
            )}

            {/* Scenario Filtering & Search Toolbar */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-2">
              {/* Category Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                      selectedCategory === cat
                        ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/20'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Search Field */}
              <div className="relative min-w-[240px]">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search personas, titles, or tags..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            {/* Scenario Cards Grid */}
            {filteredScenarios.length === 0 ? (
              <div className="text-center py-16 bg-slate-900/50 border border-slate-800 rounded-2xl">
                <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                <h3 className="text-sm font-bold text-slate-200">No scenarios match your filter</h3>
                <p className="text-xs text-slate-400 mt-1">Try clearing your search or create a custom scenario.</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                  }}
                  className="mt-3 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg font-medium"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredScenarios.map((persona) => (
                  <ScenarioCard
                    key={persona.id}
                    persona={persona}
                    onSelect={handleStartSession}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Live Roleplay Studio View */}
        {activeView === 'studio' && selectedPersona && (
          <RoleplayStudio
            persona={selectedPersona}
            onFinishSession={handleFinishSession}
            onCancel={() => setActiveView('library')}
          />
        )}

        {/* Post-Session Diagnostic Feedback View */}
        {activeView === 'report' && activeReport && (
          <DiagnosticReportView
            report={activeReport}
            onReRunSession={() => {
              if (selectedPersona) {
                handleStartSession(selectedPersona);
              }
            }}
            onBackToLibrary={() => setActiveView('library')}
          />
        )}
      </main>

      {/* Modals */}
      <CreditModal
        isOpen={isCreditModalOpen}
        onClose={() => setIsCreditModalOpen(false)}
        onPurchase={handlePurchasePackage}
        credits={credits}
        isUnlimited={isUnlimited}
      />

      <HistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        pastSessions={pastSessions}
        onSelectSessionReport={handleSelectHistoryReport}
        onClearHistory={() => setPastSessions([])}
      />
    </div>
  );
}
