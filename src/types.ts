export type Priority = 'low' | 'medium' | 'high';
export type CommitmentStatus = 'pending' | 'in_progress' | 'completed' | 'failed';

export interface Milestone {
  id: string;
  title: string;
  effort: string;
  deadline: string;
  completed: boolean;
}

export interface AIAnalysis {
  realityCheck: string;
  aiDeadline: string;
  emergencyDeadline: string;
  dailyWorkPlan: string;
  completionConfidence: number;
  riskAnalysis: string;
  isRealistic: boolean;
  realisticReason: string;
}

export interface Commitment {
  id: string;
  title: string;
  description: string;
  estimatedEffort: string;
  deadline: string;
  priority: Priority;
  goal: string;
  status: CommitmentStatus;
  milestones: Milestone[];
  aiAnalysis: AIAnalysis | null;
  createdAt: string;
}

export type LifeEventType = 'birthday' | 'trip' | 'festival' | 'party' | 'vacation' | 'family' | 'appointment' | 'other';

export interface LifeEvent {
  id: string;
  title: string;
  type: LifeEventType;
  date: string; // YYYY-MM-DD
  durationDays: number;
  notes: string;
  adjustedScheduleText?: string;
}

export interface Bill {
  id: string;
  title: string;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  priority: Priority;
  category: string;
  status: 'unpaid' | 'paid' | 'partially_paid' | 'postponed';
  isRecurring: boolean;
  recurringInterval: 'monthly' | 'weekly' | 'quarterly' | 'yearly' | 'once';
  paymentMethod: string;
  notes?: string;
  partiallyPaidAmount?: number;
  postponedDate?: string;
  isSplit?: boolean;
  splitDetails?: string;
  aiRecommendation?: string;
  aiPriorityDetails?: string;
}

export interface FocusSession {
  id: string;
  commitmentId?: string;
  mission: string;
  durationMinutes: number;
  whyItMatters: string;
  expectedOutcome: string;
  recoveryScoreWeight: number;
  date: string;
  status: 'running' | 'completed' | 'abandoned';
  activeMilestones?: string[];
}

export interface VisionItem {
  id: string;
  type: 'image' | 'quote' | 'sticky';
  title?: string;
  content: string; // base64/URL for image, or text
  x: number;
  y: number;
  width: number;
  height: number;
  category?: string;
}

export interface RecoveryPlanReprioritized {
  title: string;
  action: string;
}

export interface RecoveryPlanPostponed {
  title: string;
  originalDate: string;
  newDate: string;
}

export interface RecoveryPlanTimelineItem {
  date: string;
  focusTask: string;
  notes: string;
}

export interface RecoveryPlan {
  whyBehind: string;
  whatCausedIt: string;
  timeLostHours: number;
  reprioritizedTasks: RecoveryPlanReprioritized[];
  postponedTasks: RecoveryPlanPostponed[];
  timeline: RecoveryPlanTimelineItem[];
  recoveryScore: number;
  confidence: number;
}

export interface RecoveryReport {
  scheduleHealth: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  reasons: string[];
  recoveryProbability: number;
  highestImpactTask: string;
  aiStatus: string;
  latestIntervention: string;
  plan: RecoveryPlan | null;
  lastUpdated: string;
}

export interface CoachMessage {
  id: string;
  sender: 'coach' | 'user';
  content: string;
  timestamp: string;
}

export interface ThemeSettings {
  mode: 'polish' | 'dark' | 'cyber' | 'solar' | 'mono' | 'light' | 'system';
  accentColor: 'indigo' | 'violet' | 'emerald' | 'amber' | 'rose' | 'sky';
  roundedCorner: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  font: 'sans' | 'mono' | 'serif';
  wallpaper: string;
}

export interface AccountabilityMember {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  sharedFields: {
    completionPercentage: boolean;
    streak: boolean;
    recoveryStatus: boolean;
    achievements: boolean;
  };
}

export interface AppSettings {
  themeMode: 'polish' | 'dark' | 'cyber' | 'solar' | 'mono';
  accentColor: 'indigo' | 'amber' | 'emerald' | 'rose';
  fontFamily: 'sans' | 'mono' | 'serif';
  wallpaperBlur: 'void' | 'nebula' | 'glow' | 'grid';
  voiceMentorMode: boolean;
}

