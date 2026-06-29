import React, { useState, useEffect } from "react";
import { 
  INITIAL_COMMITMENTS, 
  INITIAL_LIFE_EVENTS, 
  INITIAL_BILLS, 
  INITIAL_FOCUS_SESSIONS, 
  INITIAL_VISION_ITEMS, 
  INITIAL_COACH_MESSAGES, 
  INITIAL_RECOVERY_REPORT, 
  INITIAL_MEMBERS,
  DEFAULT_THEME
} from "./lib/seedData";
import { 
  Commitment, 
  LifeEvent, 
  Bill, 
  FocusSession, 
  VisionItem, 
  CoachMessage, 
  RecoveryReport, 
  AccountabilityMember,
  AppSettings,
  Milestone
} from "./types";

import Sidebar from "./components/Sidebar";
import DashboardView from "./components/DashboardView";
import CommitmentsView from "./components/CommitmentsView";
import RecoveryEngineView from "./components/RecoveryEngineView";
import FocusSessionView from "./components/FocusSessionView";
import VisionBoardView from "./components/VisionBoardView";
import LifeEventsView from "./components/LifeEventsView";
import BillsView from "./components/BillsView";
import AccountabilityCircleView from "./components/AccountabilityCircleView";
import SettingsView from "./components/SettingsView";
import CoachView from "./components/CoachView";

import { MessageSquare, Brain, X, ShieldAlert } from "lucide-react";
import { evaluateSchedule } from "./lib/api";
import { useTheme } from "./components/ThemeProvider";

export default function App() {
  const { settings, updateSettings } = useTheme();

  // Navigation
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [isCoachOpen, setIsCoachOpen] = useState(false);


  // App core states loaded from localStorage or seeded values
  const [commitments, setCommitments] = useState<Commitment[]>(() => {
    try {
      const saved = localStorage.getItem("companion_commitments");
      return saved ? JSON.parse(saved) : INITIAL_COMMITMENTS;
    } catch {
      return INITIAL_COMMITMENTS;
    }
  });
  const [lifeEvents, setLifeEvents] = useState<LifeEvent[]>(() => {
    try {
      const saved = localStorage.getItem("companion_life_events");
      return saved ? JSON.parse(saved) : INITIAL_LIFE_EVENTS;
    } catch {
      return INITIAL_LIFE_EVENTS;
    }
  });
  const [bills, setBills] = useState<Bill[]>(() => {
    try {
      const saved = localStorage.getItem("companion_bills");
      return saved ? JSON.parse(saved) : INITIAL_BILLS;
    } catch {
      return INITIAL_BILLS;
    }
  });
  const [focusSessions, setFocusSessions] = useState<FocusSession[]>(() => {
    try {
      const saved = localStorage.getItem("companion_focus_sessions");
      return saved ? JSON.parse(saved) : INITIAL_FOCUS_SESSIONS;
    } catch {
      return INITIAL_FOCUS_SESSIONS;
    }
  });
  const [visionItems, setVisionItems] = useState<VisionItem[]>(() => {
    try {
      const saved = localStorage.getItem("companion_vision_items");
      return saved ? JSON.parse(saved) : INITIAL_VISION_ITEMS;
    } catch {
      return INITIAL_VISION_ITEMS;
    }
  });
  const [accountabilityMembers, setAccountabilityMembers] = useState<AccountabilityMember[]>(() => {
    try {
      const saved = localStorage.getItem("companion_members");
      return saved ? JSON.parse(saved) : INITIAL_MEMBERS;
    } catch {
      return INITIAL_MEMBERS;
    }
  });
  const [coachMessages, setCoachMessages] = useState<CoachMessage[]>(() => {
    try {
      const saved = localStorage.getItem("companion_coach_messages");
      return saved ? JSON.parse(saved) : INITIAL_COACH_MESSAGES;
    } catch {
      return INITIAL_COACH_MESSAGES;
    }
  });
  const [recoveryStatus, setRecoveryStatus] = useState<RecoveryReport>(INITIAL_RECOVERY_REPORT);

  // Pre-selected focus state
  const [selectedFocusCommitmentId, setSelectedFocusCommitmentId] = useState<string | null>(null);

  // Sync core data to localStorage whenever updated
  useEffect(() => {
    try {
      localStorage.setItem("companion_commitments", JSON.stringify(commitments));
    } catch (e) {
      console.error("Failed to save commitments", e);
    }
  }, [commitments]);

  useEffect(() => {
    try {
      localStorage.setItem("companion_life_events", JSON.stringify(lifeEvents));
    } catch (e) {
      console.error("Failed to save life events", e);
    }
  }, [lifeEvents]);

  useEffect(() => {
    try {
      localStorage.setItem("companion_bills", JSON.stringify(bills));
    } catch (e) {
      console.error("Failed to save bills", e);
    }
  }, [bills]);

  useEffect(() => {
    try {
      localStorage.setItem("companion_focus_sessions", JSON.stringify(focusSessions));
    } catch (e) {
      console.error("Failed to save focus sessions", e);
    }
  }, [focusSessions]);

  useEffect(() => {
    try {
      localStorage.setItem("companion_vision_items", JSON.stringify(visionItems));
    } catch (e) {
      console.error("Failed to save vision items", e);
    }
  }, [visionItems]);

  useEffect(() => {
    try {
      localStorage.setItem("companion_members", JSON.stringify(accountabilityMembers));
    } catch (e) {
      console.error("Failed to save accountability members", e);
    }
  }, [accountabilityMembers]);

  useEffect(() => {
    try {
      localStorage.setItem("companion_coach_messages", JSON.stringify(coachMessages));
    } catch (e) {
      console.error("Failed to save coach messages", e);
    }
  }, [coachMessages]);

  // Track active focus session id
  const activeFocusSession = focusSessions.find(s => s.status === 'running');
  const activeFocusId = activeFocusSession ? activeFocusSession.id : null;

  // Reactively trigger schedule health recalculation whenever core data changes!
  useEffect(() => {
    recalculateScheduleDiagnostics(commitments, lifeEvents, bills, focusSessions);
  }, [commitments, lifeEvents, bills, focusSessions]);

  const recalculateScheduleDiagnostics = async (
    currCommitments: Commitment[],
    currLifeEvents: LifeEvent[],
    currBills: Bill[],
    currFocusSessions: FocusSession[]
  ) => {
    try {
      // 1. Try hitting our custom Express/Gemini evaluate endpoint
      const report = await evaluateSchedule(currCommitments, currLifeEvents, currBills, currFocusSessions);
      setRecoveryStatus(report);
    } catch (e) {
      // 2. Offline high-fidelity fallback calculations
      const overdueMilestones = currCommitments.reduce((acc, c) => {
        const overdue = c.milestones.filter(m => !m.completed && new Date(m.deadline) < new Date());
        return acc + overdue.length;
      }, 0);

      const imminentBills = currBills.filter(
        b => b.status === 'unpaid' && 
        Math.ceil((new Date(b.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) <= 4
      ).length;

      const upcomingInterruption = currLifeEvents.filter(
        ev => Math.ceil((new Date(ev.date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) <= 3
      ).length;

      let score = 95;
      if (overdueMilestones > 0) score -= 12 * overdueMilestones;
      if (imminentBills > 0) score -= 10 * imminentBills;
      if (upcomingInterruption > 0) score -= 8 * upcomingInterruption;
      score = Math.max(15, Math.min(100, score));

      const isCrisis = score < 90;

      const fallbackReport: RecoveryReport = {
        scheduleHealth: score,
        riskLevel: score >= 90 ? "Low" : score >= 65 ? "Medium" : "High",
        reasons: [
          overdueMilestones > 0 ? `${overdueMilestones} milestone${overdueMilestones > 1 ? 's' : ''} past-due.` : null,
          imminentBills > 0 ? `${imminentBills} administrative payment${imminentBills > 1 ? 's' : ''} approaching due date.` : null,
          upcomingInterruption > 0 ? "Upcoming calendar interruption blocks detected." : null
        ].filter(Boolean) as string[],
        recoveryProbability: Math.min(99, score + 12),
        highestImpactTask: currCommitments.find(c => c.status !== 'completed')?.title || "General Sprint Block",
        aiStatus: isCrisis 
          ? "AI detected schedule friction. Adjusting commitments and preparing focus sprint rescue."
          : "Timeline fully stable. No deviations predicted.",
        latestIntervention: isCrisis
          ? "Postponed minor habits and generated a tactical 3-day recovery sprint outline."
          : "Active schedule locked. Proceed with standard flow.",
        lastUpdated: new Date().toISOString(),
        plan: isCrisis ? {
          whyBehind: `You have ${overdueMilestones} slipped task milestones paired with imminent schedule constraints.`,
          whatCausedIt: "Slight build-up of task backlog backlog paired with upcoming life block.",
          timeLostHours: 4,
          reprioritizedTasks: currCommitments.filter(c => c.status !== 'completed').slice(0, 2).map(c => ({
            title: c.title,
            action: "Initiate a 45-minute focus session today. Settle pending milestones."
          })),
          postponedTasks: [
            { title: "Physical Cardio Routine", originalDate: "Tomorrow", newDate: "In 3 Days" }
          ],
          timeline: [
            { date: "Today", focusTask: "Complete 1 dedicated sprint on past-due items", notes: "Clear your oldest overdue checkbox first." },
            { date: "Tomorrow", focusTask: "Settle administrative bill obligations", notes: "Ensure AWS is funded to secure demo uptime." }
          ],
          recoveryScore: Math.min(98, score + 16),
          confidence: score + 8
        } : undefined
      };
      setRecoveryStatus(fallbackReport);
    }
  };

  // State manipulation handlers
  const handleAddCommitment = (commitment: Commitment) => {
    setCommitments(prev => [commitment, ...prev]);
  };

  const handleUpdateCommitment = (updated: Commitment) => {
    setCommitments(prev => prev.map(c => c.id === updated.id ? updated : c));
  };

  const handleDeleteCommitment = (id: string) => {
    setCommitments(prev => prev.filter(c => c.id !== id));
  };

  const handleUpdateCommitmentStatus = (id: string, status: Commitment['status']) => {
    setCommitments(prev => prev.map(c => c.id === id ? { ...c, status } : c));
  };

  const handleCompleteMilestone = (commitmentId: string, milestoneId: string) => {
    setCommitments(prev => prev.map(c => {
      if (c.id === commitmentId) {
        const updatedMilestones = c.milestones.map(m => m.id === milestoneId ? { ...m, completed: true } : m);
        const allDone = updatedMilestones.every(m => m.completed);
        return {
          ...c,
          milestones: updatedMilestones,
          status: allDone ? 'completed' : c.status
        };
      }
      return c;
    }));
  };

  const handleAddLifeEvent = (event: LifeEvent) => {
    setLifeEvents(prev => [event, ...prev]);
  };

  const handleDeleteLifeEvent = (id: string) => {
    setLifeEvents(prev => prev.filter(e => e.id !== id));
  };

  const handleAddBill = (bill: Bill) => {
    setBills(prev => [bill, ...prev]);
  };

  const handleUpdateBillStatus = (
    id: string,
    status: 'unpaid' | 'paid' | 'partially_paid' | 'postponed',
    extra?: {
      partiallyPaidAmount?: number;
      postponedDate?: string;
      isSplit?: boolean;
      splitDetails?: string;
    }
  ) => {
    setBills(prev => prev.map(b => {
      if (b.id === id) {
        return {
          ...b,
          status,
          partiallyPaidAmount: extra?.partiallyPaidAmount,
          postponedDate: extra?.postponedDate,
          isSplit: extra?.isSplit,
          splitDetails: extra?.splitDetails,
        };
      }
      return b;
    }));
  };

  const handleDeleteBill = (id: string) => {
    setBills(prev => prev.filter(b => b.id !== id));
  };

  const handleAddVisionItem = (item: VisionItem) => {
    setVisionItems(prev => [item, ...prev]);
  };

  const handleUpdateVisionItem = (updated: VisionItem) => {
    setVisionItems(prev => prev.map(v => v.id === updated.id ? updated : v));
  };

  const handleDeleteVisionItem = (id: string) => {
    setVisionItems(prev => prev.filter(v => v.id !== id));
  };

  const handleAddAccountabilityMember = (member: AccountabilityMember) => {
    setAccountabilityMembers(prev => [member, ...prev]);
  };

  const handleUpdateMemberSharing = (id: string, fields: AccountabilityMember['sharedFields']) => {
    setAccountabilityMembers(prev => prev.map(m => m.id === id ? { ...m, sharedFields: fields } : m));
  };

  const handleDeleteMember = (id: string) => {
    setAccountabilityMembers(prev => prev.filter(m => m.id !== id));
  };

  const handleAddCoachMessage = (msg: CoachMessage) => {
    setCoachMessages(prev => [...prev, msg]);
  };

  // Focus Session management
  const handleStartFocusSession = (session: FocusSession) => {
    setFocusSessions(prev => [session, ...prev]);
  };

  const handleEndFocusSession = (id: string, status: 'completed' | 'abandoned') => {
    setFocusSessions(prev => prev.map(s => s.id === id ? { ...s, status } : s));

    // If completed successfully, automatically mark relevant milestones as done!
    if (status === 'completed') {
      const completedSession = focusSessions.find(s => s.id === id);
      if (completedSession && completedSession.commitmentId) {
        const commitment = commitments.find(c => c.id === completedSession.commitmentId);
        if (commitment) {
          const updatedMilestones = commitment.milestones.map(m => {
            // Mark overdue or pending milestones completed to progress!
            if (!m.completed) {
              return { ...m, completed: true };
            }
            return m;
          });

          // Check if all are complete
          const allDone = updatedMilestones.every(m => m.completed);
          handleUpdateCommitment({
            ...commitment,
            milestones: updatedMilestones,
            status: allDone ? 'completed' : 'in_progress'
          });
        }
      }
    }
  };

  // Simulation controls
  const handleTriggerSimulation = (type: 'crisis' | 'healthy' | 'overdue_bill') => {
    if (type === 'crisis') {
      // Intentionally set a bunch of milestones overdue & add a life blocker
      const updated = commitments.map(c => {
        if (c.id === 'commit-1') {
          return {
            ...c,
            milestones: c.milestones.map(m => ({ ...m, completed: false, deadline: '2026-06-01' })) // Overdue!
          };
        }
        return c;
      });
      setCommitments(updated);
      
      const newLifeEvents = [
        {
          id: "crisis-event",
          title: "Sudden Production Server Outage",
          type: "other" as const,
          date: new Date().toISOString().split('T')[0],
          durationDays: 1,
          notes: "AWS cloud database replication corrupted.",
          adjustedScheduleText: "Urgent recovery block triggered. All minor milestones paused."
        },
        ...lifeEvents
      ];
      setLifeEvents(newLifeEvents);
    } else if (type === 'healthy') {
      // Mark all bills paid, milestones completed!
      setCommitments(commitments.map(c => ({
        ...c,
        status: 'completed',
        milestones: c.milestones.map(m => ({ ...m, completed: true }))
      })));
      setBills(bills.map(b => ({ ...b, status: 'paid' })));
      setLifeEvents([]);
    } else if (type === 'overdue_bill') {
      // Force due dates imminent
      setBills(bills.map(b => ({
        ...b,
        dueDate: new Date(Date.now() + 24*60*60*1000).toISOString().split('T')[0],
        status: 'unpaid'
      })));
    }
  };

  // Determine classes for styling
  const getThemeClass = () => {
    switch (settings.themeMode) {
      case 'cyber': return 'bg-black text-[#33ff33] font-mono border-[#33ff33]';
      case 'solar': return 'bg-[#0f0e0c] text-amber-100 font-sans';
      case 'mono': return 'bg-neutral-950 text-neutral-100 font-sans';
      case 'dark': return 'bg-[#06080e] text-slate-200 font-sans';
      default: return 'bg-[#F8FAFC] text-slate-900 font-sans';
    }
  };

  const getAccentClass = () => {
    switch (settings.accentColor) {
      case 'amber': return 'indigo-accent-amber';
      case 'emerald': return 'indigo-accent-emerald';
      case 'rose': return 'indigo-accent-rose';
      default: return 'indigo-accent-indigo';
    }
  };

  const getFontFamilyClass = () => {
    switch (settings.fontFamily) {
      case 'mono': return 'font-mono';
      case 'serif': return 'font-serif';
      default: return 'font-sans';
    }
  };

  return (
    <div className={`min-h-screen flex ${getThemeClass()} theme-${settings.themeMode} ${getAccentClass()} ${getFontFamilyClass()} overflow-hidden relative`}>
      
      {/* BACKGROUND WALLPAPER DECORATIVES */}
      {settings.wallpaperBlur === 'nebula' && (
        <>
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none z-0" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-600/5 rounded-full blur-[120px] pointer-events-none z-0" />
        </>
      )}
      {settings.wallpaperBlur === 'glow' && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70%] h-[70%] bg-amber-500/3 rounded-full blur-[150px] pointer-events-none z-0" />
      )}
      {settings.wallpaperBlur === 'grid' && (
        <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0" />
      )}

      {/* SIDEBAR */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        recoveryStatus={recoveryStatus} 
        theme={{
          mode: settings.themeMode,
          accentColor: settings.accentColor,
          roundedCorner: "xl",
          font: settings.fontFamily,
          wallpaper: settings.wallpaperBlur
        }}
      />

      {/* MAIN VIEWPORT PANEL */}
      <main className="flex-1 overflow-y-auto h-screen p-6 relative z-10">
        
        {/* INTERACTION WARNING IN HEADER IF RECOVERY SPREADING */}
        {recoveryStatus.riskLevel === 'High' && activeTab !== 'recovery' && (
          <div className="bg-rose-500/10 border border-rose-500/20 p-3 rounded-xl mb-4 flex items-center justify-between gap-4 animate-pulse">
            <div className="flex items-center gap-2 text-rose-400 text-xs">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span><b>CRITICAL INTERVENTION MANDATED:</b> Overdue milestones detected. Review your auto-generated Recovery Plan.</span>
            </div>
            <button
              onClick={() => setActiveTab('recovery')}
              className="bg-rose-950/40 hover:bg-rose-950/60 border border-rose-900/30 text-rose-300 text-[10px] font-bold py-1 px-3 rounded-md cursor-pointer"
            >
              Examine Rescue Roadmap
            </button>
          </div>
        )}

        {/* VIEW CONDITIONAL RENDERS */}
        {activeTab === 'dashboard' && (
          <DashboardView 
            recoveryStatus={recoveryStatus} 
            commitments={commitments} 
            lifeEvents={lifeEvents}
            bills={bills}
            focusSessions={focusSessions}
            onNavigateToTab={(tab) => {
              if (tab === 'events') setActiveTab('events');
              else if (tab === 'recovery') setActiveTab('recovery');
              else if (tab === 'commitments') setActiveTab('commitments');
            }} 
            onQuickFocusStart={(id) => {
              if (id) {
                setSelectedFocusCommitmentId(id);
              }
              setActiveTab('focus');
            }} 
            onCompleteMilestone={handleCompleteMilestone}
          />
        )}

        {activeTab === 'commitments' && (
          <CommitmentsView 
            commitments={commitments} 
            onCreateCommitment={handleAddCommitment} 
            onUpdateCommitmentStatus={handleUpdateCommitmentStatus} 
            onCompleteMilestone={handleCompleteMilestone} 
            lifeEvents={lifeEvents} 
          />
        )}

        {activeTab === 'recovery' && (
          <RecoveryEngineView 
            recoveryStatus={recoveryStatus} 
            commitments={commitments} 
            onNavigateToTab={setActiveTab} 
            onQuickFocusStart={(id) => {
              if (id) setSelectedFocusCommitmentId(id);
              setActiveTab('focus');
            }} 
          />
        )}

        {activeTab === 'focus' && (
          <FocusSessionView 
            commitments={commitments} 
            focusHistory={focusSessions} 
            visionItems={visionItems} 
            activeSessionId={activeFocusId} 
            onStartSession={handleStartFocusSession} 
            onEndSession={handleEndFocusSession} 
            preSelectedCommitmentId={selectedFocusCommitmentId} 
          />
        )}

        {activeTab === 'vision' && (
          <VisionBoardView 
            visionItems={visionItems} 
            onAddVisionItem={handleAddVisionItem} 
            onUpdateVisionItem={handleUpdateVisionItem} 
            onDeleteVisionItem={handleDeleteVisionItem} 
          />
        )}

        {activeTab === 'events' && (
          <LifeEventsView 
            lifeEvents={lifeEvents} 
            onAddLifeEvent={handleAddLifeEvent} 
            onDeleteLifeEvent={handleDeleteLifeEvent} 
          />
        )}

        {activeTab === 'bills' && (
          <BillsView 
            bills={bills} 
            onAddBill={handleAddBill} 
            onUpdateBillStatus={handleUpdateBillStatus} 
            onDeleteBill={handleDeleteBill} 
          />
        )}

        {activeTab === 'accountability' && (
          <AccountabilityCircleView 
            members={accountabilityMembers} 
            onAddMember={handleAddAccountabilityMember} 
            onUpdateMemberSharing={handleUpdateMemberSharing} 
            onDeleteMember={handleDeleteMember} 
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView 
            settings={settings} 
            onUpdateSettings={updateSettings} 
            onTriggerSimulation={handleTriggerSimulation} 
          />
        )}

      </main>

      {/* CHAT FLOATING COGNITIVE ACTION BUTTON */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsCoachOpen(!isCoachOpen)}
          className="w-12 h-12 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30 transition-transform active:scale-95 cursor-pointer"
        >
          {isCoachOpen ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
        </button>
      </div>

      {/* COACH CHAT DRAWER PANEL OVERLAY */}
      {isCoachOpen && (
        <div className="fixed inset-y-0 right-0 w-full md:w-[480px] bg-slate-950/95 backdrop-blur-md border-l border-slate-800 z-45 shadow-2xl animate-slide-in flex flex-col">
          <div className="flex justify-end p-4 border-b border-slate-800 bg-slate-950">
            <button
              onClick={() => setIsCoachOpen(false)}
              className="text-slate-400 hover:text-white text-xs font-mono tracking-wider flex items-center gap-1.5 cursor-pointer"
            >
              <span>Minimize Coach</span>
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-hidden p-2">
            <CoachView 
              messages={coachMessages} 
              onAddMessage={handleAddCoachMessage} 
              commitments={commitments} 
              lifeEvents={lifeEvents} 
              bills={bills} 
              focusSessions={focusSessions} 
              recoveryStatus={recoveryStatus} 
            />
          </div>
        </div>
      )}

    </div>
  );
}
