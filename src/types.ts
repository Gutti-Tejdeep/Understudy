export type PersonaDifficulty = 'Gentle' | 'Firm / Skeptical' | 'Defensive / Hostile' | 'Cold & Analytical' | 'Unpredictable';

export type CategoryType = 'Career & Salary' | 'Management & HR' | 'Sales & Deals' | 'Founders & VC' | 'Personal & Boundaries';

export interface RoleplayPersona {
  id: string;
  name: string;
  title: string;
  companyOrContext: string;
  avatarUrl: string;
  category: CategoryType;
  difficulty: PersonaDifficulty;
  voiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  voiceTone: string;
  summary: string;
  initialStance: string;
  targetUserGoal: string;
  hiddenConcerns: string[];
  suggestedOpeningLine: string;
  tags: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  audioUrl?: string; // Base64 audio or Blob URL
  internalThought?: string; // Counterpart's unsaid thought
  tensionScore?: number; // 0-100
  persuasionScore?: number; // 0-100
  stance?: string;
  tacticalFeedback?: string;
  voiceToneHint?: string;
  audioPlaying?: boolean;
}

export interface KeyMoment {
  turnIndex: number;
  userSaid: string;
  counterpartSaid: string;
  analysis: string;
  classification: 'strong_move' | 'missed_opportunity' | 'critical_misstep';
  suggestedAlternative: string;
}

export interface DiagnosticReport {
  id: string;
  sessionId: string;
  scenarioTitle: string;
  counterpartName: string;
  date: string;
  overallScore: number; // 0-100
  grade: string; // 'A+', 'B', etc.
  readinessStatus: string;
  executiveSummary: string;
  metrics: {
    composure: number; // 0-100
    valueAnchoring: number;
    objectionHandling: number;
    emotionalTact: number;
    assertiveness: number;
  };
  counterpartRetrospective: {
    initialPerception: string;
    turningPoint: string;
    finalImpression: string;
    secretUnmetNeed: string;
  };
  keyMoments: KeyMoment[];
  actionableChecklist: string[];
  battleCardSummary: {
    coreAnchor: string;
    redLines: string[];
    pivotPhrases: string[];
    mindsetTrigger: string;
  };
}

export interface PracticeSession {
  id: string;
  scenario: RoleplayPersona;
  startTime: string;
  endTime?: string;
  durationSeconds: number;
  messages: ChatMessage[];
  report?: DiagnosticReport;
  creditsUsed: number;
}

export interface CreditPackage {
  id: string;
  name: string;
  credits: number;
  price: string;
  pricePerSession: string;
  popular?: boolean;
  unlimited?: boolean;
  description: string;
}
