import React from "react";
import { 
  Brain, 
  TrendingUp, 
  ShieldAlert, 
  Calendar, 
  ArrowRight, 
  CheckCircle2, 
  Activity, 
  Clock, 
  HelpCircle,
  Undo2,
  ChevronRight,
  Flame,
  ShieldCheck,
  Zap
} from "lucide-react";
import { RecoveryReport, Commitment } from "../types";

interface RecoveryEngineViewProps {
  recoveryStatus: RecoveryReport;
  commitments: Commitment[];
  onNavigateToTab: (tab: string) => void;
  onQuickFocusStart: (commitmentId?: string) => void;
}

export default function RecoveryEngineView({
  recoveryStatus,
  commitments,
  onNavigateToTab,
  onQuickFocusStart
}: RecoveryEngineViewProps) {

  const getRiskColor = (level: string) => {
    switch (level) {
      case "High": return "text-rose-400 bg-rose-500/10 border-rose-500/20";
      case "Medium": return "text-amber-400 bg-amber-500/10 border-amber-500/20";
      default: return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
    }
  };

  const getHealthColor = (score: number) => {
    if (score < 60) return "text-rose-400 bg-rose-500/15";
    if (score < 85) return "text-amber-400 bg-amber-500/15";
    return "text-emerald-400 bg-emerald-500/15";
  };

  const hasPlan = !!recoveryStatus.plan && recoveryStatus.scheduleHealth < 90;

  return (
    <div className="space-y-6">
      
      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-slate-800/40 pb-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white font-serif">AI Recovery Engine</h2>
          <p className="text-xs text-slate-400">
            Real-time critical diagnostics which auto-generate mitigation plans to safeguard your deadlines.
          </p>
        </div>
        <div className="text-xs text-slate-500 font-mono italic">
          Last synced: {recoveryStatus.lastUpdated ? new Date(recoveryStatus.lastUpdated).toLocaleTimeString() : "Just now"}
        </div>
      </div>

      {/* HEALTH STATUS CARD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900/30 border border-slate-800/40 p-5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Schedule Health</span>
            <Activity className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-white">{recoveryStatus.scheduleHealth}%</span>
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${getRiskColor(recoveryStatus.riskLevel)} border`}>
              {recoveryStatus.riskLevel} Risk
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Measures your milestone accuracy, overdue deadlines, and focus patterns.
          </p>
        </div>

        <div className="bg-slate-900/30 border border-slate-800/40 p-5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Recovery Probability</span>
            <TrendingUp className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-4">
            <span className="text-4xl font-extrabold text-white">{recoveryStatus.recoveryProbability}%</span>
            <span className="text-[10px] text-emerald-400 font-mono ml-2">High Efficiency</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Mathematical estimation of meeting original deadlines if Recovery Plan is executed.
          </p>
        </div>

        <div className="bg-slate-900/30 border border-slate-800/40 p-5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">AI Status Intercept</span>
            <Brain className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-xs text-slate-200 mt-3 italic line-clamp-3 leading-relaxed">
            "{recoveryStatus.aiStatus}"
          </p>
          <div className="text-[10px] text-indigo-400 font-semibold mt-2">
            Shield actively guarding schedules.
          </div>
        </div>
      </div>

      {/* CORE DISPLAY: ON TRACK VS HAS RECOVERY PLAN */}
      {!hasPlan ? (
        <div className="bg-emerald-950/10 border border-emerald-500/20 p-8 rounded-2xl text-center space-y-4 max-w-2xl mx-auto">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-white font-serif">Timeline Fully Guarded & Stable</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans max-w-md mx-auto">
              Your milestones are perfectly aligned, no task deadlines are overdue, and upcoming life events do not conflict with your commitments. Carry on with your current focus sessions!
            </p>
          </div>
          <button
            onClick={() => onNavigateToTab("commitments")}
            className="bg-slate-800 hover:bg-slate-750 text-white text-xs font-semibold py-2 px-4 rounded-lg cursor-pointer"
          >
            Review commitments
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* CRITICAL DIAGNOSIS BANNER */}
          <div className="bg-rose-500/5 border border-rose-500/15 p-4 rounded-xl flex gap-3.5 items-start">
            <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="text-xs font-bold text-rose-400">Tactical Diagnostics Breakdown</span>
              <p className="text-xs text-slate-300 font-sans leading-relaxed">
                The AI detected that schedule friction occurred. Key reasons include:
              </p>
              <ul className="list-disc pl-4 text-xs text-slate-400 space-y-1 mt-1 font-sans">
                {recoveryStatus.reasons.map((reason, i) => (
                  <li key={i}>{reason}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* PLAN CORE PARAMS */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* DESCRIPTION ANALYSIS */}
              <div className="bg-slate-900/20 border border-slate-800/40 p-5 rounded-xl space-y-3">
                <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest">
                  AI Deconstruction
                </h3>
                <div className="space-y-3 font-sans text-xs text-slate-200">
                  <div>
                    <span className="font-semibold text-indigo-400">Why You're Behind:</span>
                    <p className="mt-1 text-slate-300 leading-relaxed">{recoveryStatus.plan?.whyBehind}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-800/40">
                    <span className="font-semibold text-indigo-400">What Caused the Slip:</span>
                    <p className="mt-1 text-slate-300 leading-relaxed">{recoveryStatus.plan?.whatCausedIt}</p>
                  </div>
                </div>
              </div>

              {/* REPRIORITIZED AND POSTPONED LIST */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* REPRIORITIZED */}
                <div className="bg-slate-900/20 border border-slate-800/40 p-5 rounded-xl space-y-3">
                  <span className="text-xs font-bold font-mono text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Zap className="w-4 h-4" />
                    Focus Sprints Today
                  </span>
                  <div className="space-y-3">
                    {recoveryStatus.plan?.reprioritizedTasks.map((t, i) => (
                      <div key={i} className="bg-slate-950/40 p-3 rounded-lg border border-slate-800/50 space-y-1">
                        <span className="text-xs font-bold text-white leading-tight block">{t.title}</span>
                        <p className="text-[11px] text-slate-400 leading-relaxed">{t.action}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* POSTPONED / BUFFERED */}
                <div className="bg-slate-900/20 border border-slate-800/40 p-5 rounded-xl space-y-3">
                  <span className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-slate-500" />
                    Buffered / Postponed Tasks
                  </span>
                  <div className="space-y-3">
                    {recoveryStatus.plan?.postponedTasks.length === 0 ? (
                      <p className="text-xs text-slate-500 italic p-4">No tasks needed postponing. Schedule remains compact.</p>
                    ) : (
                      recoveryStatus.plan?.postponedTasks.map((t, i) => (
                        <div key={i} className="bg-slate-950/40 p-3 rounded-lg border border-slate-800/50 flex items-start gap-2 text-xs">
                          <Undo2 className="w-4 h-4 text-slate-500 shrink-0 mt-0.5 rotate-180" />
                          <div>
                            <span className="font-semibold text-slate-300 line-through leading-tight block">{t.title}</span>
                            <div className="flex gap-2 items-center text-[10px] text-slate-500 mt-1 font-mono">
                              <span>Was: {t.originalDate}</span>
                              <span>➔</span>
                              <span className="text-amber-400 font-semibold bg-amber-500/10 px-1 rounded border border-amber-500/20">Moved: {t.newDate}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>

              {/* TIMELINE */}
              <div className="bg-slate-900/20 border border-slate-800/40 p-5 rounded-xl space-y-4">
                <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-indigo-400" />
                  Visual Recovery Timeline Roadmap
                </h3>

                <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
                  {recoveryStatus.plan?.timeline.map((step, idx) => (
                    <div key={idx} className="relative space-y-1.5">
                      {/* Timeline dot */}
                      <div className="absolute -left-[23px] top-1 w-3.5 h-3.5 rounded-full bg-slate-950 border-2 border-indigo-500 flex items-center justify-center z-10" />
                      
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold font-mono text-indigo-400 uppercase tracking-wider bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                          {step.date}
                        </span>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white">{step.focusTask}</h4>
                        <p className="text-xs text-slate-400 leading-relaxed mt-0.5 font-sans">{step.notes}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* SIDE PANEL: METRIC FORECASTS */}
            <div className="space-y-4">
              
              <div className="bg-slate-900/20 border border-slate-800/40 p-5 rounded-xl space-y-4 text-center">
                <span className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest block">
                  Projected Recovery Score
                </span>
                
                <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-4 border-slate-800" />
                  {/* Dynamic circle slice preview */}
                  <div className="absolute inset-0 rounded-full border-4 border-emerald-500 border-t-transparent border-r-transparent animate-spin-slow pointer-events-none" style={{ transform: "rotate(45deg)" }} />
                  <span className="text-4xl font-extrabold text-emerald-400 font-mono">
                    {recoveryStatus.plan?.recoveryScore}%
                  </span>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  Executing this exact roadmap will rescue your timeline, boosting your schedule health to <span className="font-semibold text-emerald-400">{recoveryStatus.plan?.recoveryScore}%</span>.
                </p>
              </div>

              {/* ACTION CALL TO ACTION */}
              <div className="bg-gradient-to-tr from-indigo-500/10 to-violet-500/10 border border-indigo-500/25 p-5 rounded-xl space-y-4">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-indigo-400 animate-pulse" />
                  <h4 className="text-xs font-bold font-mono text-indigo-300 uppercase tracking-widest">
                    Ready to Recover?
                  </h4>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Launch a distraction-free <b>Recovery Focus Session</b> today for your highest impact commitment to secure the immediate milestone.
                </p>

                <div className="bg-slate-950/40 border border-slate-800/50 p-3 rounded-lg">
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">Immediate Goal</span>
                  <span className="text-xs font-bold text-white block mt-0.5 truncate">{recoveryStatus.highestImpactTask}</span>
                </div>

                <button
                  onClick={() => {
                    const targetCommitment = commitments.find(c => c.title === recoveryStatus.highestImpactTask);
                    onQuickFocusStart(targetCommitment?.id);
                    onNavigateToTab("focus");
                  }}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white text-xs font-bold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <span>Initiate Focus Session</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
