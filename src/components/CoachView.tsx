import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Send, 
  Brain, 
  ShieldCheck, 
  AlertTriangle, 
  User, 
  Activity,
  Flame,
  ArrowRight,
  TrendingUp,
  CreditCard,
  Target
} from "lucide-react";
import { CoachMessage, Commitment, LifeEvent, Bill, FocusSession, RecoveryReport } from "../types";
import { sendCoachMessage } from "../lib/api";

interface CoachViewProps {
  messages: CoachMessage[];
  onAddMessage: (msg: CoachMessage) => void;
  commitments: Commitment[];
  lifeEvents: LifeEvent[];
  bills: Bill[];
  focusSessions: FocusSession[];
  recoveryStatus: RecoveryReport;
}

export default function CoachView({
  messages,
  onAddMessage,
  commitments,
  lifeEvents,
  bills,
  focusSessions,
  recoveryStatus
}: CoachViewProps) {
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  // Scroll to bottom
  useEffect(() => {
    if (viewportRef.current) {
      viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || isTyping) return;

    // 1. Add user message
    const userMsg: CoachMessage = {
      id: `msg-${Date.now()}-user`,
      sender: 'user',
      content: text,
      timestamp: new Date().toISOString()
    };
    onAddMessage(userMsg);
    if (!textToSend) setInputText("");

    setIsTyping(true);

    try {
      // 2. Query Gemini
      const coachResponse: CoachMessage = await sendCoachMessage(
        [...messages, userMsg],
        { commitments, lifeEvents, bills, focusSessions, recoveryStatus }
      );

      // 3. Add coach message
      onAddMessage(coachResponse);
    } catch (err) {
      console.error("Coach API fetch failed, simulating offline coach guidance:", err);
      // Fallback
      setTimeout(() => {
        const fallbacks = [
          "I'm observing some timeline friction on your active milestones. Let's tackle the highest impact tasks first. Have you launched your focus session today?",
          "Remember: commitments aren't wishlists, they are guarantees. Let's make sure we settle that rent due in 48 hours before diving deep into layout codes.",
          "We can still salvage your schedule health score. The AI Recovery timeline gives you the exact blueprint. Let's get to work!"
        ];
        const fallbackMsg: CoachMessage = {
          id: `msg-${Date.now()}-coach`,
          sender: 'coach',
          content: fallbacks[Math.floor(Math.random() * fallbacks.length)],
          timestamp: new Date().toISOString()
        };
        onAddMessage(fallbackMsg);
      }, 1000);
    } finally {
      setIsTyping(false);
    }
  };

  // Custom text formatter to support basic markdown bold (**text** -> strong) and bullet lists in coach responses
  const renderFormattedText = (raw: string) => {
    const paragraphs = raw.split("\n\n");
    return paragraphs.map((para, pIdx) => {
      // Check for bullet lists
      if (para.trim().startsWith("•") || para.trim().startsWith("-")) {
        const items = para.split(/\n[•-]\s*/);
        return (
          <ul key={pIdx} className="list-disc pl-5 my-2 space-y-1.5 text-xs text-slate-300 font-sans">
            {items.map((item, iIdx) => {
              if (!item.trim()) return null;
              return <li key={iIdx} dangerouslySetInnerHTML={{ __html: parseBold(item) }} />;
            })}
          </ul>
        );
      }

      // Standard paragraphs
      const lines = para.split("\n");
      return (
        <p key={pIdx} className="leading-relaxed text-xs text-slate-300 font-sans mb-3" dangerouslySetInnerHTML={{ __html: parseBold(para) }} />
      );
    });
  };

  const parseBold = (text: string) => {
    // Replace **word** with <strong>word</strong>
    return text.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-indigo-300">$1</strong>');
  };

  const prompts = [
    "Evaluate my critical risks today.",
    "Draft a focus tactic for my App Deployment.",
    "Will tomorrow's Birthday event derail my schedule?",
    "How can I boost my Schedule Health score?"
  ];

  const overdueCount = commitments.filter(c => c.status !== 'completed').reduce((acc, c) => {
    const overdueMilestones = c.milestones.filter(m => !m.completed && new Date(m.deadline) < new Date());
    return acc + overdueMilestones.length;
  }, 0);

  const pendingBillsCount = bills.filter(b => b.status === 'unpaid').length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[80vh]">
      
      {/* LEFT CHAT AREA */}
      <div className="lg:col-span-3 bg-slate-900/30 border border-slate-800/50 rounded-2xl flex flex-col h-full overflow-hidden">
        
        {/* CHAT HEADER */}
        <div className="p-4 border-b border-slate-800/50 bg-slate-950/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/10">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">AI Accountability Coach</h3>
              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Tough-love deadline mentoring • Context Aware</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono px-3 py-1 rounded bg-slate-950 border border-slate-800">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
            <span className="text-indigo-400 font-bold">{recoveryStatus.scheduleHealth}% health</span>
          </div>
        </div>

        {/* MESSAGE VIEWPORT */}
        <div 
          ref={viewportRef}
          className="flex-1 overflow-y-auto p-5 space-y-4"
        >
          {messages.map((m) => {
            const isCoach = m.sender === 'coach';
            return (
              <div 
                key={m.id}
                className={`flex gap-3 max-w-[85%] ${isCoach ? 'mr-auto text-left' : 'ml-auto flex-row-reverse text-right'}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border select-none ${
                  isCoach 
                    ? 'bg-slate-950 text-indigo-400 border-indigo-500/10 shadow-sm' 
                    : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'
                }`}>
                  {isCoach ? <Brain className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                <div className="space-y-1">
                  <div className={`p-4 rounded-2xl border ${
                    isCoach 
                      ? 'bg-slate-900/40 border-slate-800/60 text-slate-200 rounded-tl-none' 
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white border-transparent rounded-tr-none'
                  }`}>
                    {isCoach ? renderFormattedText(m.content) : (
                      <p className="text-xs font-sans leading-relaxed whitespace-pre-wrap">{m.content}</p>
                    )}
                  </div>
                  <span className="text-[9px] text-slate-500 font-mono tracking-wide px-1.5">
                    {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex gap-3 max-w-[80%] mr-auto text-left">
              <div className="w-8 h-8 rounded-full bg-slate-950 border border-indigo-500/10 flex items-center justify-center text-indigo-400 shrink-0">
                <Brain className="w-4 h-4 animate-pulse" />
              </div>
              <div className="bg-slate-900/20 border border-slate-850 p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                <span className="text-[10px] text-slate-500 font-mono ml-2">Reviewing commitments...</span>
              </div>
            </div>
          )}
        </div>

        {/* INPUT AND PRESETS FOOTER */}
        <div className="p-4 border-t border-slate-800/50 bg-slate-950/20 space-y-3.5">
          {/* Preset options */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {prompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(p)}
                className="text-[10px] font-mono font-medium text-slate-400 hover:text-slate-200 bg-slate-900/60 border border-slate-800 px-2.5 py-1.5 rounded-md hover:border-slate-700 shrink-0 cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>

          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="flex gap-2"
          >
            <input 
              type="text" 
              required
              placeholder="Query your accountability mentor (e.g. Will I make my presentation schedule?)..."
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-0"
            />
            <button
              type="submit"
              disabled={isTyping || !inputText.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-xs px-4 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

      </div>

      {/* RIGHT SIDEBAR: AI COGNITIVE PARAMETERS */}
      <div className="space-y-4">
        
        {/* PARAMETERS SUMMARY */}
        <div className="bg-slate-900/30 border border-slate-800/50 p-5 rounded-2xl space-y-4 text-left">
          <h4 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-400 animate-pulse" />
            Cognitive Telemetry
          </h4>

          <div className="space-y-3">
            
            <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-850 flex items-center justify-between text-xs">
              <span className="text-slate-400 flex items-center gap-2">
                <Target className="w-4 h-4 text-slate-500" /> Commitments
              </span>
              <span className="font-mono font-bold text-white">{commitments.length} logged</span>
            </div>

            <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-850 flex items-center justify-between text-xs">
              <span className="text-slate-400 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500/70" /> Overdue Milestones
              </span>
              <span className={`font-mono font-bold ${overdueCount > 0 ? 'text-rose-400' : 'text-slate-400'}`}>{overdueCount} critical</span>
            </div>

            <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-850 flex items-center justify-between text-xs">
              <span className="text-slate-400 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-amber-500/70" /> Unpaid Bills
              </span>
              <span className={`font-mono font-bold ${pendingBillsCount > 0 ? 'text-amber-400' : 'text-slate-400'}`}>{pendingBillsCount} outstanding</span>
            </div>

            <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-850 flex items-center justify-between text-xs">
              <span className="text-slate-400 flex items-center gap-2">
                <Flame className="w-4 h-4 text-indigo-400" /> Focus Streak
              </span>
              <span className="font-mono font-bold text-white">4 Sessions</span>
            </div>

          </div>

          <div className="pt-3 border-t border-slate-800/40 text-[11px] text-slate-500 leading-relaxed font-sans italic">
            "Every message you send is augmented with this real-time context database, ensuring the coach's feedback remains 100% accurate to your workload."
          </div>
        </div>

        {/* BRIEF INTERVENTION SUMMARY */}
        <div className="bg-slate-900/30 border border-slate-800/50 p-5 rounded-2xl text-left space-y-2">
          <span className="text-[10px] font-mono text-indigo-300 font-bold uppercase tracking-wider block">Latest AI Diagnostic</span>
          <p className="text-xs text-slate-300 font-sans leading-relaxed">
            "{recoveryStatus.latestIntervention}"
          </p>
        </div>

      </div>

    </div>
  );
}
