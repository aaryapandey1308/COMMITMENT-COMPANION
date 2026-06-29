import React from "react";
import { 
  AlertTriangle, 
  CheckCircle, 
  Play, 
  Calendar, 
  CreditCard, 
  Zap, 
  Clock, 
  Activity,
  ArrowRight,
  TrendingUp,
  Brain,
  Target
} from "lucide-react";
import { Commitment, LifeEvent, Bill, FocusSession, RecoveryReport } from "../types";

interface DashboardViewProps {
  recoveryStatus: RecoveryReport;
  commitments: Commitment[];
  lifeEvents: LifeEvent[];
  bills: Bill[];
  focusSessions: FocusSession[];
  onNavigateToTab: (tab: string) => void;
  onQuickFocusStart: (commitmentId?: string) => void;
  onCompleteMilestone: (commitmentId: string, milestoneId: string) => void;
}

export default function DashboardView({
  recoveryStatus,
  commitments,
  lifeEvents,
  bills,
  focusSessions,
  onNavigateToTab,
  onQuickFocusStart,
  onCompleteMilestone
}: DashboardViewProps) {

  const today = new Date();
  
  // Calculations
  const activeCommitments = commitments.filter(c => c.status !== 'completed');
  const completedCommitments = commitments.filter(c => c.status === 'completed');
  const unpaidBills = bills.filter(b => b.status === 'unpaid');
  const upcomingEvents = lifeEvents.filter(e => new Date(e.date) >= new Date(today.setHours(0,0,0,0)));

  // Health color utility
  const getHealthBg = (score: number) => {
    if (score < 60) return "from-rose-500/10 to-red-500/5 border-rose-500/20";
    if (score < 85) return "from-amber-500/10 to-amber-500/5 border-amber-500/20";
    return "from-emerald-500/10 to-indigo-500/5 border-indigo-500/20";
  };

  const getHealthText = (score: number) => {
    if (score < 60) return "text-rose-400";
    if (score < 85) return "text-amber-400";
    return "text-emerald-400";
  };

  const getRiskBadgeColor = (level: string) => {
    switch (level) {
      case "High": return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      case "Medium": return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      default: return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    }
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-theme-primary font-serif">Command Deck</h2>
          <p className="text-xs text-theme-secondary">
            Real-time schedule health analytics, proactive AI buffering, and tactical interventions.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-theme-card/80 px-3.5 py-1.5 rounded-lg border border-theme-edge/40 text-xs text-theme-secondary font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          AI Shield Status: Monitoring
        </div>
      </div>

      {/* HERO SECTION: AI RECOVERY ENGINE CARD */}
      <div id="hero-recovery-card" className={`rounded-2xl border p-6 bg-gradient-to-br ${getHealthBg(recoveryStatus.scheduleHealth)} transition-all duration-300 shadow-xl relative overflow-hidden group`}>
        {/* Ambient subtle backlights */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl group-hover:bg-indigo-500/10 transition-colors pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start justify-between gap-6 relative z-10">
          
          {/* Main metrics */}
          <div className="space-y-4 max-w-xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 rounded-full text-[10px] font-bold font-mono tracking-wider uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                <Brain className="w-3.5 h-3.5" />
                AI RECOVERY SHIELD
              </span>
              <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold font-mono border ${getRiskBadgeColor(recoveryStatus.riskLevel)}`}>
                {recoveryStatus.riskLevel} Risk Level
              </span>
            </div>

            <div>
              <h3 className="text-3xl font-extrabold tracking-tight text-theme-primary font-sans flex items-baseline gap-2">
                <span className={getHealthText(recoveryStatus.scheduleHealth)}>{recoveryStatus.scheduleHealth}%</span>
                <span className="text-sm font-medium text-theme-secondary font-mono">Schedule Health</span>
              </h3>
              <p className="text-xs text-theme-secondary mt-1 font-sans leading-relaxed">
                <span className="font-semibold text-theme-primary">AI Status:</span> {recoveryStatus.aiStatus}
              </p>
            </div>

            {/* Proactive adjustment text */}
            <div className="bg-theme-app/70 border border-theme-edge/50 p-3 rounded-lg text-xs space-y-1">
              <div className="text-indigo-600 dark:text-indigo-300 font-semibold flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" /> Proactive AI Intervention:
              </div>
              <div className="text-theme-secondary font-sans italic">
                "{recoveryStatus.latestIntervention}"
              </div>
            </div>
          </div>

          {/* Diagnostic reasons and CTA */}
          <div className="w-full md:w-80 space-y-4 shrink-0 bg-theme-card/65 border border-theme-edge p-4 rounded-xl shadow-sm">
            <h4 className="text-xs font-bold font-mono text-theme-secondary tracking-wider uppercase">
              Schedule Diagnostic Log
            </h4>
            
            <ul className="space-y-2 text-xs text-theme-secondary">
              {recoveryStatus.reasons.map((reason, idx) => (
                <li key={idx} className="flex gap-2 items-start leading-snug">
                  <span className="text-amber-500 text-xs font-semibold select-none">•</span>
                  <span>{reason}</span>
                </li>
              ))}
            </ul>

            <button
              id="view-recovery-plan-btn"
              onClick={() => onNavigateToTab("recovery")}
              className="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-medium text-xs py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-600/10 cursor-pointer"
            >
              <span>View Recovery Strategy</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </div>

      {/* METRICS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-theme-card/70 border border-theme-edge/70 p-4 rounded-xl flex items-center gap-4 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-500 dark:text-indigo-400">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-theme-secondary font-mono font-medium uppercase tracking-wider">Active Sprints</p>
            <p className="text-lg font-bold text-theme-primary">{activeCommitments.length} <span className="text-xs text-theme-muted font-normal">pending</span></p>
          </div>
        </div>

        <div className="bg-theme-card/70 border border-theme-edge/70 p-4 rounded-xl flex items-center gap-4 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-theme-secondary font-mono font-medium uppercase tracking-wider">Recovery Rate</p>
            <p className="text-lg font-bold text-theme-primary">{recoveryStatus.recoveryProbability}% <span className="text-xs text-theme-muted font-normal">chance</span></p>
          </div>
        </div>

        <div className="bg-theme-card/70 border border-theme-edge/70 p-4 rounded-xl flex items-center gap-4 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-theme-secondary font-mono font-medium uppercase tracking-wider">Life Calendars</p>
            <p className="text-lg font-bold text-theme-primary">{upcomingEvents.length} <span className="text-xs text-theme-muted font-normal">this month</span></p>
          </div>
        </div>

        <div className="bg-theme-card/70 border border-theme-edge/70 p-4 rounded-xl flex items-center gap-4 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-theme-secondary font-mono font-medium uppercase tracking-wider">Pending Bills</p>
            <p className="text-lg font-bold text-theme-primary">{unpaidBills.length} <span className="text-xs text-theme-muted font-normal">unpaid</span></p>
          </div>
        </div>
      </div>

      {/* BODY CONTENT: MAIN COLUMNS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: ACTIVE COMMITMENTS */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-theme-primary font-serif flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-indigo-500" />
              Active Commitments
            </h3>
            <button 
              onClick={() => onNavigateToTab("commitments")}
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-mono flex items-center gap-1 group"
            >
              <span>Manage Commitments</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          <div className="space-y-4">
            {activeCommitments.length === 0 ? (
              <div className="bg-theme-card/30 border border-dashed border-theme-edge p-8 rounded-xl text-center">
                <p className="text-sm text-theme-secondary">No active commitments found. Create a commitment to let AI analyze it.</p>
                <button
                  onClick={() => onNavigateToTab("commitments")}
                  className="mt-3 bg-indigo-600 text-white hover:bg-indigo-500 text-xs font-semibold px-4 py-2 rounded-lg"
                >
                  Create Commitment
                </button>
              </div>
            ) : (
              activeCommitments.map((commitment) => {
                // Calculate progress
                const totalMilestones = commitment.milestones.length;
                const completedMilestones = commitment.milestones.filter(m => m.completed).length;
                const percent = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

                return (
                  <div key={commitment.id} className="bg-theme-card/70 border border-theme-edge p-5 rounded-xl hover:bg-theme-hover/40 transition duration-150 shadow-sm">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-semibold text-theme-primary">{commitment.title}</h4>
                          <span className={`text-[10px] font-mono px-2 py-0.2 rounded uppercase ${
                            commitment.priority === 'high' ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 font-semibold' :
                            commitment.priority === 'medium' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-semibold' :
                            'bg-theme-edge text-theme-secondary'
                          }`}>
                            {commitment.priority}
                          </span>
                        </div>
                        <p className="text-xs text-theme-secondary mt-1 line-clamp-2 leading-relaxed">{commitment.description}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[10px] font-mono font-medium text-theme-secondary uppercase tracking-wider block">Deadline</span>
                        <span className="text-xs font-bold text-theme-primary font-mono">{commitment.deadline}</span>
                      </div>
                    </div>

                    {/* Progress slider bar */}
                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-theme-secondary font-mono">
                        <span>Milestones: {completedMilestones}/{totalMilestones}</span>
                        <span>{percent}% Completed</span>
                      </div>
                      <div className="h-1.5 w-full bg-theme-edge rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>

                    {/* Quick check: Milestone display */}
                    {commitment.milestones.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-theme-edge/60 grid grid-cols-1 md:grid-cols-2 gap-2">
                        {commitment.milestones.slice(0, 2).map((m) => (
                          <div 
                            key={m.id} 
                            onClick={() => onCompleteMilestone(commitment.id, m.id)}
                            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] border cursor-pointer select-none transition ${
                              m.completed 
                                ? "bg-indigo-500/5 text-indigo-700 dark:text-indigo-300 border-indigo-500/20" 
                                : "bg-theme-app/30 text-theme-secondary border-theme-edge hover:bg-theme-hover"
                            }`}
                          >
                            <input 
                              type="checkbox" 
                              checked={m.completed}
                              onChange={() => {}} // handled by div click
                              className="w-3.5 h-3.5 rounded border-slate-300 bg-white dark:bg-slate-900 text-indigo-600 focus:ring-0 focus:ring-offset-0 shrink-0 pointer-events-none"
                            />
                            <span className="truncate flex-1" title={m.title}>{m.title}</span>
                            <span className="text-[9px] font-mono text-theme-secondary bg-theme-app/50 px-1 rounded shrink-0">{m.deadline}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: HIGH IMPACT FOCUS & IMMINENT ALERTS */}
        <div className="space-y-6">
          
          {/* HIGH IMPACT INTERVENTION FOCUS CARD */}
          <div className="bg-theme-card/70 border border-theme-edge p-5 rounded-xl space-y-4 shadow-sm">
            <h3 className="text-xs font-bold font-mono text-indigo-600 dark:text-indigo-400 tracking-widest uppercase flex items-center gap-2">
              <Zap className="w-4 h-4" /> Recommended Recovery Target
            </h3>

            <div className="space-y-2">
              <h4 className="text-base font-bold text-theme-primary leading-snug">
                {recoveryStatus.highestImpactTask}
              </h4>
              <p className="text-xs text-theme-secondary leading-relaxed">
                The AI Recovery Engine recommends targeting this specific commitment right now to prevent timeline degradation.
              </p>
            </div>

            <button
              onClick={() => {
                const targetCommitment = commitments.find(c => c.title === recoveryStatus.highestImpactTask);
                onQuickFocusStart(targetCommitment?.id);
                onNavigateToTab("focus");
              }}
              className="w-full bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 active:scale-[0.98] text-white text-xs font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2.5 shadow-lg shadow-indigo-600/10 cursor-pointer transition"
            >
              <Play className="w-4 h-4 fill-white text-white" />
              <span>Launch Distraction-Free Recovery Session</span>
            </button>
          </div>

          {/* UPCOMING SCHEDULE BLOCKS & BILLS WIDGET */}
          <div className="bg-theme-card/70 border border-theme-edge p-5 rounded-xl space-y-4 shadow-sm">
            <h3 className="text-xs font-bold font-mono text-theme-secondary tracking-widest uppercase flex items-center gap-2">
              <Clock className="w-4 h-4" /> Timeline Obstacles
            </h3>

            <div className="space-y-3">
              {/* Impending birthday/event */}
              {upcomingEvents.slice(0, 1).map((event) => (
                <div key={event.id} className="flex gap-3 items-start bg-theme-app/40 border border-theme-edge/60 p-2.5 rounded-lg text-xs">
                  <div className="w-8 h-8 rounded bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 dark:text-amber-400 shrink-0">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-theme-primary">{event.title}</div>
                    <div className="text-[10px] text-theme-secondary mt-0.5">Date: {event.date} • Block out time</div>
                  </div>
                </div>
              ))}

              {/* Impending unpaid bill */}
              {unpaidBills.slice(0, 1).map((bill) => (
                <div key={bill.id} className="flex gap-3 items-start bg-theme-app/40 border border-theme-edge/60 p-2.5 rounded-lg text-xs">
                  <div className="w-8 h-8 rounded bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 dark:text-rose-400 shrink-0">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-theme-primary">{bill.title}</div>
                    <div className="text-[10px] text-theme-secondary mt-0.5">Due: {bill.dueDate} • Due soon (${bill.amount})</div>
                  </div>
                </div>
              ))}

              {upcomingEvents.length === 0 && unpaidBills.length === 0 && (
                <p className="text-xs text-theme-muted italic py-2">No timeline obstacles detected by AI.</p>
              )}
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
