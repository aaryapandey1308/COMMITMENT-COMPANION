import { Commitment, LifeEvent, Bill, FocusSession, VisionItem, CoachMessage, ThemeSettings, RecoveryReport, AccountabilityMember } from "../types";

const today = new Date();
const formatDateOffset = (days: number): string => {
  const d = new Date();
  d.setDate(today.getDate() + days);
  return d.toISOString().split('T')[0];
};

export const INITIAL_COMMITMENTS: Commitment[] = [
  {
    id: "commit-1",
    title: "Vite Fullstack App Deployment",
    description: "Launch the production build on Cloud Run, configure the secure environment variables, and verify performance benchmarks.",
    estimatedEffort: "12 hours",
    deadline: formatDateOffset(3),
    priority: "high",
    goal: "Deploy my first fullstack product to show Google engineers at the hackathon.",
    status: "in_progress",
    createdAt: formatDateOffset(-4),
    milestones: [
      { id: "m1", title: "Complete API Routing & Middleware", effort: "3 hours", deadline: formatDateOffset(-2), completed: true },
      { id: "m2", title: "Design Premium Glassmorphic Frontend", effort: "5 hours", deadline: formatDateOffset(-1), completed: false }, // Overdue!
      { id: "m3", title: "Setup Production esbuild Bundling", effort: "4 hours", deadline: formatDateOffset(2), completed: false }
    ],
    aiAnalysis: {
      realityCheck: "This plan is tight but completely achievable if you block out focused time. Your main risk is the overlapping birthday event scheduled tomorrow, which will wipe out an entire evening.",
      aiDeadline: formatDateOffset(2),
      emergencyDeadline: formatDateOffset(4),
      dailyWorkPlan: "Dedicate 2 hours of deep focus each day, prioritizing frontend layout before moving to deployment setups.",
      completionConfidence: 74,
      riskAnalysis: "High danger of delay due to tomorrow's celebration block. Overlapping commitments are high.",
      isRealistic: true,
      realisticReason: "The target is realistic if and only if the missed Milestone 2 is completed today."
    }
  },
  {
    id: "commit-2",
    title: "Google AI Hackathon Presentation",
    description: "Prepare the pitch deck, script the product demo, and run dry rehearsals to ensure fluid pacing.",
    estimatedEffort: "6 hours",
    deadline: formatDateOffset(5),
    priority: "medium",
    goal: "Win the Hackathon Grand Prize and secure mentor callbacks.",
    status: "pending",
    createdAt: formatDateOffset(-1),
    milestones: [
      { id: "m4", title: "Draft Slide Layouts & Key Metrics", effort: "2 hours", deadline: formatDateOffset(1), completed: false },
      { id: "m5", title: "Record 2-Minute Backup Demo Video", effort: "4 hours", deadline: formatDateOffset(4), completed: false }
    ],
    aiAnalysis: {
      realityCheck: "A 6-hour pitch prep is well-proportioned. Starting 4 days before presentation allows you to test the flow thoroughly.",
      aiDeadline: formatDateOffset(4),
      emergencyDeadline: formatDateOffset(5),
      dailyWorkPlan: "Spend 1 hour every morning doing cold slides run-throughs.",
      completionConfidence: 85,
      riskAnalysis: "Low risk unless backend deployment of your project is severely delayed.",
      isRealistic: true,
      realisticReason: "Plenty of room in the schedule if current milestones remain on-time."
    }
  },
  {
    id: "commit-3",
    title: "Daily Cardio & Strength Routine",
    description: "30-minute high-intensity interval training or power lifting to sustain long-term cognitive stamina.",
    estimatedEffort: "3.5 hours total",
    deadline: formatDateOffset(7),
    priority: "low",
    goal: "Maintain high physical energy levels during long coding sessions.",
    status: "in_progress",
    createdAt: formatDateOffset(-3),
    milestones: [
      { id: "m6", title: "Complete 3 Morning HIIT Sessions", effort: "1.5 hours", deadline: formatDateOffset(0), completed: false } // Overdue / Missed!
    ],
    aiAnalysis: {
      realityCheck: "A healthy daily habit, but easily deferred during high-stakes deadlines. Suggest moving to midday slots.",
      aiDeadline: formatDateOffset(6),
      emergencyDeadline: formatDateOffset(7),
      dailyWorkPlan: "Complete a quick 20-min session around lunch to refresh blood circulation.",
      completionConfidence: 65,
      riskAnalysis: "Habit is highly prone to being skipped when coding stress builds up.",
      isRealistic: true,
      realisticReason: "Short daily blocks are easy to integrate if you treat them as structured breaks."
    }
  }
];

export const INITIAL_LIFE_EVENTS: LifeEvent[] = [
  {
    id: "event-1",
    title: "My 25th Birthday Dinner",
    type: "birthday",
    date: formatDateOffset(1), // Tomorrow!
    durationDays: 1,
    notes: "Dinner with friends at 6 PM. Absolutely zero laptops allowed."
  },
  {
    id: "event-2",
    title: "Weekend Trip to Napa Valley",
    type: "trip",
    date: formatDateOffset(14),
    durationDays: 2,
    notes: "Wine tasting and rest. Complete all pending core coding before departure."
  }
];

export const INITIAL_BILLS: Bill[] = [
  {
    id: "bill-1",
    title: "Studio Apartment Rent",
    amount: 1450,
    dueDate: formatDateOffset(2), // Due in 2 days!
    priority: "high",
    category: "🏠 Rent",
    status: "unpaid",
    isRecurring: true,
    recurringInterval: "monthly",
    paymentMethod: "Bank Transfer",
    notes: "Landlord prefers transfers before noon.",
    aiRecommendation: "Rent payment is highly critical. Pair with a high-priority freelance sprint to offset the large outflow.",
    aiPriorityDetails: "Rent is a Critical tier payment. Timeline disruption will trigger maximum anxiety score."
  },
  {
    id: "bill-2",
    title: "AWS Cloud Infrastructure Bill",
    amount: 84.50,
    dueDate: formatDateOffset(5),
    priority: "medium",
    category: "⚡ Electricity",
    status: "unpaid",
    isRecurring: true,
    recurringInterval: "monthly",
    paymentMethod: "Credit Card",
    notes: "Auto-debit configured on primary business visa.",
    aiRecommendation: "Ensure payment details are updated to prevent hosting freeze during your upcoming product demo.",
    aiPriorityDetails: "Essential developer infrastructure. Failure to settle can cause active staging offline state."
  }
];

export const INITIAL_FOCUS_SESSIONS: FocusSession[] = [
  {
    id: "session-1",
    commitmentId: "commit-1",
    mission: "Express Server Endpoints",
    durationMinutes: 45,
    whyItMatters: "Need fully secure APIs so Gemini keys don't leak to client-side bundles.",
    expectedOutcome: "Reality Check and Recovery endpoints responding with structured JSON.",
    recoveryScoreWeight: 20,
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: "completed",
    activeMilestones: ["Complete API Routing & Middleware"]
  },
  {
    id: "session-2",
    commitmentId: "commit-1",
    mission: "Sleek CSS Polish",
    durationMinutes: 30,
    whyItMatters: "First impressions are vital. Need premium responsive layout for demo day.",
    expectedOutcome: "Beautiful dashboard sidebar, charts, and dark theme variables implemented.",
    recoveryScoreWeight: 15,
    date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    status: "abandoned", // Abandoned Focus Session!
    activeMilestones: ["Design Premium Glassmorphic Frontend"]
  }
];

export const INITIAL_VISION_ITEMS: VisionItem[] = [
  {
    id: "v-1",
    type: "sticky",
    content: "Deploy a fullstack SaaS app that achieves 10k users before December.",
    x: 10,
    y: 10,
    width: 250,
    height: 180,
    category: "startup"
  },
  {
    id: "v-2",
    type: "quote",
    content: '"The best way to predict the future is to create it." - Peter Drucker',
    x: 300,
    y: 150,
    width: 320,
    height: 140,
    category: "career"
  },
  {
    id: "v-3",
    type: "sticky",
    content: "Secure a fulltime AI Engineer role or raise seed funding for my product.",
    x: 40,
    y: 280,
    width: 280,
    height: 160,
    category: "career"
  }
];

export const INITIAL_COACH_MESSAGES: CoachMessage[] = [
  {
    id: "msg-1",
    sender: "coach",
    content: "Welcome to **Commitment Companion**. I've synchronized your workspace, deadline dates, and calendar obligations. \n\nI'm not a standard assistant. I don't send idle push notifications. My job is to watch for schedule drift and intercept productivity collapse **before** you fail.",
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString()
  },
  {
    id: "msg-2",
    sender: "coach",
    content: "I've run a preliminary diagnostic. Your **Schedule Health is at 68%**. \n\nYou missed your frontend design milestone yesterday, and tomorrow is occupied by your **25th Birthday Dinner**. Furthermore, **Monthly Rent ($1450) is due in 48 hours**.\n\nI have already drafted a custom **Recovery Plan** to buffer your low-priority obligations and maximize today's focus block. Let's make sure today counts.",
    timestamp: new Date(Date.now() - 4 * 60 * 1000).toISOString()
  }
];

export const INITIAL_RECOVERY_REPORT: RecoveryReport = {
  scheduleHealth: 68,
  riskLevel: "Medium",
  reasons: [
    "Overdue milestone: 'Design Premium Glassmorphic Frontend' (missed yesterday)",
    "Imminent schedule block: Tomorrow is occupied by your 25th Birthday Dinner",
    "High priority bill due in 48 hours: Studio Apartment Rent ($1450)",
    "Focus decay: Last focus session ('Sleek CSS Polish') was abandoned halfway"
  ],
  recoveryProbability: 82,
  highestImpactTask: "Vite Fullstack App Deployment",
  aiStatus: "AI detected mild schedule drift. Postponed exercise commitments and buffered deployment dates.",
  latestIntervention: "Shifted cardió routine commitments forward by 3 days and structured an immediate Focus Recovery block for your App Deployment today.",
  lastUpdated: new Date().toISOString(),
  plan: {
    whyBehind: "You have cumulative milestone slippage paired with a 24-hour social block (birthday) and financial administrative focus requirements.",
    whatCausedIt: "Focus fragmentation and overestimation of baseline design sprint speeds.",
    timeLostHours: 4,
    reprioritizedTasks: [
      { title: "Vite Fullstack App Deployment", action: "Fast-track Milestone 2 (Frontend layout) today. Execute a 45-minute Recovery Session immediately." },
      { title: "Google AI Hackathon Presentation", action: "Lock other slides; focus purely on the core demo video scripts." }
    ],
    postponedTasks: [
      { title: "Daily Cardio & Strength Routine", originalDate: formatDateOffset(1), newDate: formatDateOffset(4) }
    ],
    timeline: [
      { date: "Today (Recovery Day)", focusTask: "Complete 1 focus block on Frontend layouts", notes: "Aim to resolve all critical css classes." },
      { date: "Tomorrow (Social Day)", focusTask: "Clear morning tasks; lock computer by 5 PM", notes: "Celebrate your birthday stress-free knowing core work is secure." },
      { date: "Day After (Sprint Day)", focusTask: "Deploy to Cloud Run & prepare Hackathon scripts", notes: "Final step to secure your presentation demo." }
    ],
    recoveryScore: 88,
    confidence: 85
  }
};

export const DEFAULT_THEME: ThemeSettings = {
  mode: "dark",
  accentColor: "indigo",
  roundedCorner: "xl",
  font: "sans",
  wallpaper: "aurora"
};

export const INITIAL_MEMBERS: AccountabilityMember[] = [
  {
    id: "m-1",
    name: "Aarya (Partner)",
    phone: "+1 (555) 019-2834",
    relationship: "Partner",
    sharedFields: {
      completionPercentage: true,
      streak: true,
      recoveryStatus: true,
      achievements: false
    }
  },
  {
    id: "m-2",
    name: "Marcus (Mentor)",
    phone: "+1 (555) 024-8192",
    relationship: "Coach/Mentor",
    sharedFields: {
      completionPercentage: true,
      streak: false,
      recoveryStatus: true,
      achievements: true
    }
  }
];
