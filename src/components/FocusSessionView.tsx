import React, { useState, useEffect, useRef } from "react";
import { 
  Flame, 
  Play, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle, 
  History, 
  Sparkles, 
  XOctagon, 
  CheckCircle,
  Clock,
  Eye,
  Award,
  Zap
} from "lucide-react";
import { FocusSession, Commitment, VisionItem } from "../types";

interface FocusSessionViewProps {
  commitments: Commitment[];
  focusHistory: FocusSession[];
  visionItems: VisionItem[];
  activeSessionId: string | null;
  onStartSession: (session: FocusSession) => void;
  onEndSession: (id: string, status: 'completed' | 'abandoned') => void;
  preSelectedCommitmentId?: string | null;
}

export default function FocusSessionView({
  commitments,
  focusHistory,
  visionItems,
  activeSessionId,
  onStartSession,
  onEndSession,
  preSelectedCommitmentId
}: FocusSessionViewProps) {
  
  const [selectedCommitmentId, setSelectedCommitmentId] = useState<string>(preSelectedCommitmentId || commitments[0]?.id || "");
  const [mission, setMission] = useState("");
  const [duration, setDuration] = useState(25); // minutes
  const [whyItMatters, setWhyItMatters] = useState("");
  const [expectedOutcome, setExpectedOutcome] = useState("");

  // Timer states
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const activeSession = focusHistory.find(s => s.id === activeSessionId && s.status === 'running');

  // Load active session timer
  useEffect(() => {
    if (activeSession) {
      // Calculate how many seconds left based on date started
      const durationSeconds = activeSession.durationMinutes * 60;
      const elapsedSeconds = Math.floor((Date.now() - new Date(activeSession.date).getTime()) / 1000);
      const remaining = Math.max(0, durationSeconds - elapsedSeconds);
      setTimeLeft(remaining);
      setIsRunning(true);
    } else {
      setIsRunning(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [activeSession]);

  // Timer ticks
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            if (timerRef.current) clearInterval(timerRef.current);
            // Auto complete session!
            if (activeSession) {
              onEndSession(activeSession.id, 'completed');
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, timeLeft, activeSession]);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mission) return;

    const activeCommitment = commitments.find(c => c.id === selectedCommitmentId);
    const activeMilestones = activeCommitment 
      ? activeCommitment.milestones.filter(m => !m.completed).map(m => m.title) 
      : [];

    const newSession: FocusSession = {
      id: `session-${Date.now()}`,
      commitmentId: selectedCommitmentId || undefined,
      mission,
      durationMinutes: duration,
      whyItMatters: whyItMatters || "No context specified.",
      expectedOutcome: expectedOutcome || "Completed micro-milestones.",
      recoveryScoreWeight: Math.round(duration * 0.5),
      date: new Date().toISOString(),
      status: 'running',
      activeMilestones
    };

    onStartSession(newSession);
  };

  const handleManualComplete = () => {
    if (activeSession) {
      onEndSession(activeSession.id, 'completed');
    }
  };

  const handleAbort = () => {
    if (activeSession && window.confirm("Are you sure you want to abandon your Focus promise? This will degrade your AI Schedule Health score.")) {
      onEndSession(activeSession.id, 'abandoned');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const fastForward = () => {
    setTimeLeft(5); // Fast forward to last 5 seconds to test completion!
  };

  // Find motivation goal from vision board
  const motivationalGoal = visionItems.find(item => item.category === 'career' || item.category === 'startup')?.content || 
                         visionItems[0]?.content || 
                         "One session today moves you closer to your ultimate dreams.";

  // Render Immersive distract-free cockpit if session is running
  if (activeSession) {
    return (
      <div className="fixed inset-0 bg-[#06080e] z-50 flex flex-col items-center justify-center p-6 text-center overflow-y-auto animate-fade-in font-sans">
        
        {/* Subtle glowing center blur */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-2xl w-full space-y-8 relative z-10 my-auto">
          
          {/* TOP MISSION METADATA */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold font-mono text-indigo-400 tracking-widest uppercase bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20 inline-flex items-center gap-2">
              <Flame className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              DEEP FOCUS RECOVERY SPRINT ACTIVE
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-white font-serif">{activeSession.mission}</h2>
            <p className="text-xs text-slate-400 max-w-lg mx-auto">
              Focus on this task with absolute singular attention. Zero multitasking.
            </p>
          </div>

          {/* MOTIVATIONAL GOAL FROM VISION BOARD */}
          <div className="bg-slate-900/40 border border-slate-800/40 rounded-xl p-4 max-w-md mx-auto text-xs space-y-1">
            <span className="text-[9px] font-mono text-slate-500 uppercase block tracking-wider">Vision Anchor</span>
            <p className="text-indigo-300 font-medium italic">
              "{motivationalGoal.replace(/"/g, '')}"
            </p>
          </div>

          {/* MAIN CIRCULAR TIMER BLOCK */}
          <div className="relative w-72 h-72 mx-auto flex items-center justify-center">
            
            {/* Pulsing outer rings for breathing pace */}
            <div className="absolute inset-0 rounded-full border border-indigo-500/10 pulse-ring" />
            <div className="absolute inset-4 rounded-full border border-indigo-500/20" />
            
            <div className="absolute inset-8 bg-slate-950/60 border border-slate-800/80 rounded-full flex flex-col items-center justify-center shadow-2xl">
              <span className="text-5xl font-extrabold text-white font-mono tracking-tight select-none">
                {formatTime(timeLeft)}
              </span>
              <span className="text-[10px] font-mono text-slate-400 mt-2 uppercase tracking-widest flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> REMAINING
              </span>
            </div>
          </div>

          {/* WHY IT MATTERS & EXPECTED OUTCOME GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left max-w-xl mx-auto">
            <div className="bg-slate-900/30 border border-slate-800/50 p-4 rounded-xl space-y-1">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Why This Matters</span>
              <p className="text-xs text-slate-300 font-sans leading-relaxed">
                {activeSession.whyItMatters}
              </p>
            </div>

            <div className="bg-slate-900/30 border border-slate-800/50 p-4 rounded-xl space-y-1">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Expected Outcome</span>
              <p className="text-xs text-slate-300 font-sans leading-relaxed">
                {activeSession.expectedOutcome}
              </p>
            </div>
          </div>

          {/* ACTIVE SPRINT MILESTONES */}
          {activeSession.activeMilestones && activeSession.activeMilestones.length > 0 && (
            <div className="max-w-md mx-auto text-left space-y-2">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block text-center">Remaining milestones to auto-resolve:</span>
              <div className="space-y-1.5">
                {activeSession.activeMilestones.map((m, idx) => (
                  <div key={idx} className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/40 text-xs text-slate-300 flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-600" />
                    <span>{m}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CONTROL ACTIONS */}
          <div className="flex flex-wrap items-center justify-center gap-3 max-w-sm mx-auto">
            <button
              onClick={handleManualComplete}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs py-2.5 px-4 rounded-lg flex-1 shadow-md shadow-emerald-600/10 cursor-pointer"
            >
              Conclude Sprint (Complete)
            </button>
            <button
              onClick={handleAbort}
              className="bg-rose-950/30 hover:bg-rose-950/50 text-rose-400 border border-rose-900/30 font-semibold text-xs py-2.5 px-4 rounded-lg flex-1 cursor-pointer"
            >
              Abort Session (Abandon)
            </button>
          </div>

          {/* DEVELOPER TOOLS PREVIEW TRIGGER */}
          <div className="pt-4">
            <button
              onClick={fastForward}
              className="text-[10px] text-slate-600 hover:text-slate-400 font-mono bg-slate-950 border border-slate-900 px-3 py-1 rounded flex items-center gap-1.5 mx-auto transition cursor-pointer"
            >
              <Zap className="w-3 h-3 text-amber-500 fill-amber-500" /> Developer Fast-Forward
            </button>
          </div>

        </div>
      </div>
    );
  }

  // standard setup view
  return (
    <div className="space-y-6">
      
      {/* HEADER */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white font-serif">Deep Focus Sessions</h2>
        <p className="text-xs text-slate-400">
          Commit to singular tasks. Distraction-free interfaces lock you into your flow.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* SETUP COLUMN */}
        <div className="lg:col-span-2">
          <div className="bg-slate-900/30 border border-slate-800/50 p-6 rounded-2xl space-y-5">
            <h3 className="text-xs font-bold font-mono text-indigo-400 uppercase tracking-widest flex items-center gap-2">
              <Flame className="w-4.5 h-4.5 animate-pulse" /> Configure Recovery Session
            </h3>

            <form onSubmit={handleStart} className="space-y-4 text-left">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">Target Commitment</label>
                <select
                  value={selectedCommitmentId}
                  onChange={e => {
                    setSelectedCommitmentId(e.target.value);
                    const targetC = commitments.find(c => c.id === e.target.value);
                    if (targetC) {
                      setMission(`Focus on: ${targetC.title}`);
                      setWhyItMatters(targetC.goal || "Need focused block to clear impending milestones.");
                      setExpectedOutcome(`Resolve remaining overdue items for ${targetC.title}.`);
                    }
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-0"
                >
                  <option value="">-- Generic General Focus Sprint --</option>
                  {commitments.filter(c => c.status !== 'completed').map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.priority} Priority)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">Focus Mission</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g., Code Express API Endpoints"
                  value={mission}
                  onChange={e => setMission(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-0"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-mono text-slate-400 uppercase">Sprint Duration</label>
                  <span className="text-xs font-mono font-bold text-white">{duration} minutes</span>
                </div>
                <input 
                  type="range" 
                  min={5}
                  max={120}
                  step={5}
                  value={duration}
                  onChange={e => setDuration(parseInt(e.target.value))}
                  className="w-full accent-indigo-500 bg-slate-950"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>5 mins</span>
                  <span>25 mins (Pomodoro)</span>
                  <span>45 mins (Recommended)</span>
                  <span>120 mins</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">Why This Matters (AI Context)</label>
                <input 
                  type="text" 
                  placeholder="Why is this crucial right now? e.g. AWS bills are arriving or milestone is past-due."
                  value={whyItMatters}
                  onChange={e => setWhyItMatters(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-0"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">Expected Outcome</label>
                <input 
                  type="text" 
                  placeholder="What is the exact definition of done for this session? e.g., deploy script returns 200 OK."
                  value={expectedOutcome}
                  onChange={e => setExpectedOutcome(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-0"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 text-white font-bold text-xs py-3 rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Launch Immersive Focus Window</span>
              </button>
            </form>
          </div>
        </div>

        {/* LOG / HISTORY PANEL */}
        <div className="bg-slate-900/30 border border-slate-800/50 p-5 rounded-2xl space-y-4 max-h-[70vh] overflow-y-auto">
          <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <History className="w-4 h-4" /> Focus Session History
          </h3>

          <div className="space-y-2">
            {focusHistory.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-4">No completed sessions logged yet.</p>
            ) : (
              focusHistory.map((s) => (
                <div key={s.id} className="bg-slate-950/40 border border-slate-800/50 p-3.5 rounded-xl space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-semibold text-white leading-tight">{s.mission}</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Date: {new Date(s.date).toLocaleDateString()}</p>
                    </div>
                    {s.status === 'completed' ? (
                      <span className="text-[9px] px-1.5 py-0.5 rounded font-mono font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Success
                      </span>
                    ) : s.status === 'abandoned' ? (
                      <span className="text-[9px] px-1.5 py-0.5 rounded font-mono font-bold uppercase bg-rose-500/10 text-rose-400 border border-rose-500/20">
                        Abandoned
                      </span>
                    ) : (
                      <span className="text-[9px] px-1.5 py-0.5 rounded font-mono font-bold uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 animate-pulse">
                        Active
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] text-slate-400 leading-relaxed pt-1.5 border-t border-slate-800/40">
                    <span className="font-semibold text-slate-300">Outcome:</span> {s.expectedOutcome}
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <span>Duration: {s.durationMinutes}m</span>
                    <span className="text-indigo-400 font-semibold">Weight: {s.recoveryScoreWeight} pts</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
