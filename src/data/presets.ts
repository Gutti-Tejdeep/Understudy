import { RoleplayPersona } from '../types';

export const PRESET_SCENARIOS: RoleplayPersona[] = [
  {
    id: 'salary-vp-eng',
    name: 'Sarah Lin',
    title: 'VP of Engineering',
    companyOrContext: 'HyperScale Systems',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    category: 'Career & Salary',
    difficulty: 'Defensive / Hostile',
    voiceName: 'Kore',
    voiceTone: 'Firm, metric-focused, slightly defensive about budget',
    summary: 'You are requesting a 20% compensation increase and Senior Staff title after delivering the cloud infrastructure overhaul. Sarah values output but is under pressure from Finance to freeze headcount costs.',
    initialStance: 'Skeptical & Guarded',
    targetUserGoal: 'Secure a 15-20% base salary increase or guaranteed performance milestone agreement.',
    hiddenConcerns: [
      'Worried other team leads will demand raises if this gets out',
      'Finance VP strictly mandated a 5% cap on annual merit increases',
      'Wants to know if you have a competing offer or plan to leave'
    ],
    suggestedOpeningLine: "Thanks for making time, Sarah. As we discussed in my self-review, I wanted to talk about my compensation alignment given the infrastructure milestone.",
    tags: ['Salary Negotiation', 'Title Bump', 'Management Pushback', 'Budget Freeze']
  },
  {
    id: 'firing-friend',
    name: 'Marcus Vance',
    title: 'Senior Product Manager (and former close colleague)',
    companyOrContext: 'Apex Digital',
    avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
    category: 'Management & HR',
    difficulty: 'Unpredictable',
    voiceName: 'Puck',
    voiceTone: 'Emotional, hurt, defensive, trying to leverage personal relationship',
    summary: 'You must terminate Marcus due to repeated missed deliverables and team friction. He was one of your first hiring allies when you joined, but performance pip failed.',
    initialStance: 'Shocked & Defiant',
    targetUserGoal: 'Conduct a firm, empathetic, legally compliant termination without bargaining or leaking personal regret.',
    hiddenConcerns: [
      'Feels betrayed because you used to grab drinks together after work',
      'Fears mortgage payment and health insurance disruption',
      'Will attempt to renegotiate for another 30-day trial or shift blame to design team'
    ],
    suggestedOpeningLine: "Marcus, thank you for coming in. I'm afraid I have difficult news regarding your employment status with Apex.",
    tags: ['Employee Termination', 'HR Compliance', 'Handling Tears/Anger', 'Friendship Boundaries']
  },
  {
    id: 'ciso-enterprise-sales',
    name: 'David Sterling',
    title: 'Chief Information Security Officer (CISO)',
    companyOrContext: 'Global Logistics Corp',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    category: 'Sales & Deals',
    difficulty: 'Cold & Analytical',
    voiceName: 'Zephyr',
    voiceTone: 'Sharp, abrupt, uninterested in marketing hype, seeking SOC2/compliance vulnerabilities',
    summary: 'You are trying to close a $120k ARR enterprise software contract. The CTO recommended you, but CISO David Sterling has veto power and thinks your startup is too young to trust with data.',
    initialStance: 'Dismissive & Risk-Averse',
    targetUserGoal: 'Overcome data residency and vendor risk objections to secure a pilot security sign-off.',
    hiddenConcerns: [
      'Got burned last year by a vendor that suffered a data breach',
      'Doesn\'t care about features; only cares about zero-trust compliance and SLA liability',
      'Wants a 30% discount or custom indemnification clause'
    ],
    suggestedOpeningLine: "David, appreciate you joining the security review today. I know your team holds vendor compliance to high standards.",
    tags: ['Enterprise Sales', 'Handling Objections', 'CISO Pitch', 'Risk Mitigation']
  },
  {
    id: 'cofounder-equity',
    name: 'Elena Rostova',
    title: 'Co-Founder & CTO',
    companyOrContext: 'OmniAI Lab',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
    category: 'Founders & VC',
    difficulty: 'Firm / Skeptical',
    voiceName: 'Kore',
    voiceTone: 'Passionate, stressed, feels under-appreciated, protective of technical IP',
    summary: 'You need to address Elena’s recent burnout and decreased commitment (working 20 hrs/week instead of 60). You need to negotiate a vesting schedule readjustment or buy-back without destroying the company.',
    initialStance: 'Resentful & Exhausted',
    targetUserGoal: 'Align on full-time commitment or negotiate a clean, amicable equity cliff adjustment.',
    hiddenConcerns: [
      'Feels you take all the spotlight for investor pitches while she carries technical debt',
      'Considering taking a high-paying AI consulting gig on the side',
      'Fears being pushed out of the company she built'
    ],
    suggestedOpeningLine: "Elena, I wanted to have an open, honest founder-to-founder check-in about our pace and how we're both feeling about equity alignment.",
    tags: ['Co-Founder Dispute', 'Equity Adjustment', 'Burnout Conversation', 'Startup Pivot']
  },
  {
    id: 'vc-skeptical-pitch',
    name: 'Arthur Pendelton',
    title: 'General Partner',
    companyOrContext: 'Vanguard Ventures',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    category: 'Founders & VC',
    difficulty: 'Defensive / Hostile',
    voiceName: 'Charon',
    voiceTone: 'Impatient, direct, rapid-fire interrogator, constantly looking for flaw in unit economics',
    summary: 'You are pitching a $3M Series A. Arthur loves the market size but is aggressively picking apart your customer acquisition cost (CAC) and net retention metrics.',
    initialStance: 'Intense Interrogation',
    targetUserGoal: 'Defend unit economics with conviction, reframe churn, and drive partner meeting advancement.',
    hiddenConcerns: [
      'Just wrote off a portfolio company with similar unit economics',
      'Thinks incumbents like Salesforce or Microsoft can build this in 2 months',
      'Wants a lower valuation to hit a 20% ownership target'
    ],
    suggestedOpeningLine: "Arthur, thanks for hosting the partner session. Before we dive into metrics, let me address the retention question you raised in your email.",
    tags: ['Series A Pitch', 'Unit Economics', 'VC Interrogation', 'Valuation Defense']
  },
  {
    id: 'personal-boundary-partner',
    name: 'Jordan',
    title: 'Spouse / Partner',
    companyOrContext: 'Home & Family Life',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    category: 'Personal & Boundaries',
    difficulty: 'Firm / Skeptical',
    voiceName: 'Fenrir',
    voiceTone: 'Weary, seeking genuine presence, defensive about past promises',
    summary: 'You need to tell Jordan that you have agreed to relocate or take on 60-hour work weeks for a new startup role, despite promising last year to prioritize family downtime.',
    initialStance: 'Hurt & Guarded',
    targetUserGoal: 'Express the career necessity with deep empathy, set concrete family boundaries, and rebuild trust.',
    hiddenConcerns: [
      'Feels like career commitments always take priority over shared family promises',
      'Worried about parenting burden and isolation',
      'Needs clear non-negotiable promises, not vague assurances'
    ],
    suggestedOpeningLine: "Jordan, I know we talked about keeping things stable this year, but I need to talk to you about a major development at work that affects us both.",
    tags: ['Relationship Boundaries', 'Work-Life Balance', 'Difficult Promises', 'Relocation / Hours']
  }
];

export const CREDIT_PACKAGES = [
  {
    id: 'single-pass',
    name: 'Single Rehearsal Pass',
    credits: 1,
    price: '$9.99',
    pricePerSession: '$9.99 / session',
    description: 'Ideal for 1 immediate high-stakes conversation prep with instant post-session analysis.'
  },
  {
    id: 'pack-5',
    name: '5-Session Prep Pack',
    credits: 5,
    price: '$39.99',
    pricePerSession: '$7.99 / session',
    popular: true,
    description: 'Most popular for managers, recruiters, or executives facing active negotiations.'
  },
  {
    id: 'unlimited-pro',
    name: 'Unlimited Executive Pass',
    credits: 999,
    price: '$14.99/mo',
    pricePerSession: 'Unlimited Roleplays',
    unlimited: true,
    description: 'Unlimited practice sessions, custom persona builder, and saved battle card exports.'
  }
];
