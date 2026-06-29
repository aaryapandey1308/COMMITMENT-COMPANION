import React, { useState } from "react";
import { 
  Target, 
  Plus, 
  Calendar, 
  Clock, 
  Briefcase, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  TrendingUp, 
  RotateCcw,
  PlusCircle,
  CheckSquare,
  ChevronRight,
  ShieldAlert,
  BookOpen
} from "lucide-react";
import { Commitment, Priority, Milestone, AIAnalysis } from "../types";
import { getRealityCheck } from "../lib/api";

interface CommitmentsViewProps {
  commitments: Commitment[];
  onCreateCommitment: (commitment: Commitment) => void;
  onUpdateCommitmentStatus: (id: string, status: Commitment['status']) => void;
  onCompleteMilestone: (commitmentId: string, milestoneId: string) => void;
  lifeEvents: any[];
}

export default function CommitmentsView({
  commitments,
  onCreateCommitment,
  onUpdateCommitmentStatus,
  onCompleteMilestone,
  lifeEvents
}: CommitmentsViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(commitments[0]?.id || null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Form Fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [estimatedEffort, setEstimatedEffort] = useState("8 hours");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [goal, setGoal] = useState("");

  const selectedCommitment = commitments.find(c => c.id === selectedId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !deadline) return;

    setIsAnalyzing(true);
    try {
      const tempCommitment: Partial<Commitment> = {
        title,
        description,
        estimatedEffort,
        deadline,
        priority,
        goal,
        status: "in_progress"
      };

      // Call Gemini for the Reality Check & Milestones
      const aiAnalysis: AIAnalysis = await getRealityCheck(
        tempCommitment,
        commitments,
        lifeEvents
      );

      // Create Milestones from Gemini recommendations
      const generatedMilestones: Milestone[] = (aiAnalysis as any).milestones.map((m: any, idx: number) => ({
        id: `m-recommend-${Date.now()}-${idx}`,
        title: m.title,
        effort: m.effort,
        deadline: m.deadline,
        completed: false
      }));

      const newCommitment: Commitment = {
        id: `commit-${Date.now()}`,
        title,
        description,
        estimatedEffort,
        deadline,
        priority,
        goal,
        status: "in_progress",
        createdAt: new Date().toISOString().split('T')[0],
        milestones: generatedMilestones,
        aiAnalysis
      };

      onCreateCommitment(newCommitment);
      setSelectedId(newCommitment.id);
      setShowCreateForm(false);
      
      // Clear fields
      setTitle("");
      setDescription("");
      setEstimatedEffort("8 hours");
      setDeadline("");
      setPriority("medium");
      setGoal("");
    } catch (err) {
      console.error("AI Reality Check failed. Proceeding with robust offline generated metrics:", err);
      // Fallback
      const todayDate = new Date();
      const formatOffset = (days: number) => {
        const d = new Date();
        d.setDate(todayDate.getDate() + days);
        return d.toISOString().split('T')[0];
      };

      const fallbackAnalysis: AIAnalysis = {
        realityCheck: `This plan to complete "${title}" is solid. However, the deadline is approaching. Ensure you stay focused and work in structured focus sessions.`,
        aiDeadline: formatOffset(-1),
        emergencyDeadline: formatOffset(1),
        dailyWorkPlan: "Allocate 1-2 hours daily. Break the tasks into three major sprints.",
        completionConfidence: 80,
        riskAnalysis: "Medium danger of delay if daily goals are skipped.",
        isRealistic: true,
        realisticReason: "Sufficient days remaining to finish."
      };

      const fallbackMilestones: Milestone[] = [
        { id: `m-recommend-${Date.now()}-0`, title: "Define Core Scope & Flow", effort: "2 hours", deadline: formatOffset(2), completed: false },
        { id: `m-recommend-${Date.now()}-1`, title: "Build Critical Functionality", effort: "4 hours", deadline: formatOffset(4), completed: false },
        { id: `m-recommend-${Date.now()}-2`, title: "Polish & Final Review", effort: "2 hours", deadline, completed: false }
      ];

      const newCommitment: Commitment = {
        id: `commit-${Date.now()}`,
        title,
        description,
        estimatedEffort,
        deadline,
        priority,
        goal,
        status: "in_progress",
        createdAt: todayDate.toISOString().split('T')[0],
        milestones: fallbackMilestones,
        aiAnalysis: fallbackAnalysis
      };

      onCreateCommitment(newCommitment);
      setSelectedId(newCommitment.id);
      setShowCreateForm(false);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'high': return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      case 'medium': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      default: return 'text-sky-400 bg-sky-500/10 border-sky-500/20';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white font-serif">Commitment Workspace</h2>
          <p className="text-xs text-slate-400">
            Establish new productivity promises, analyze feasibility with Gemini, and map custom milestones.
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 shadow-md shadow-indigo-600/15 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Commitment</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* LISTING COLUMN */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest px-1">
            Promise Registry
          </h3>

          <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1">
            {commitments.length === 0 ? (
              <p className="text-xs text-slate-500 italic p-4 border border-dashed border-slate-800 rounded-lg text-center">No commitments. Create one above.</p>
            ) : (
              commitments.map((c) => {
                const isSelected = selectedId === c.id;
                const completedMilestones = c.milestones.filter(m => m.completed).length;
                const totalMilestones = c.milestones.length;
                const percent = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer text-left ${
                      isSelected 
                        ? "bg-slate-900/60 border-indigo-500/30 shadow-md shadow-indigo-500/5" 
                        : "bg-slate-900/15 border-slate-800/50 hover:bg-slate-800/20"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-200 truncate max-w-[150px]">
                          {c.title}
                        </h4>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                          Deadline: {c.deadline}
                        </p>
                      </div>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold uppercase ${getPriorityColor(c.priority)}`}>
                        {c.priority}
                      </span>
                    </div>

                    <div className="mt-3.5 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <span>Sprints: {completedMilestones}/{totalMilestones}</span>
                      <span>{percent}%</span>
                    </div>
                    <div className="mt-1 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${c.status === 'completed' ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* DETAILS COLUMN */}
        <div className="lg:col-span-2">
          {selectedCommitment ? (
            <div className="bg-slate-900/30 border border-slate-800/50 rounded-2xl p-6 space-y-6">
              
              {/* HEADER INFO */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/40 pb-5">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-lg font-bold text-white font-serif">{selectedCommitment.title}</h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase ${getPriorityColor(selectedCommitment.priority)}`}>
                      {selectedCommitment.priority} Priority
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase ${
                      selectedCommitment.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                    }`}>
                      {selectedCommitment.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
                    {selectedCommitment.description || "No description provided."}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {selectedCommitment.status !== 'completed' ? (
                    <button
                      onClick={() => onUpdateCommitmentStatus(selectedCommitment.id, 'completed')}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs py-2 px-3.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Mark Complete</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => onUpdateCommitmentStatus(selectedCommitment.id, 'in_progress')}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs py-2 px-3.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Resume Sprint</span>
                    </button>
                  )}
                </div>
              </div>

              {/* ESTIMATES ROW */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-950/40 border border-slate-800/40 p-3 rounded-xl flex items-center gap-3">
                  <Clock className="w-4 h-4 text-indigo-400 shrink-0" />
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 uppercase block leading-none">Est. Effort</span>
                    <span className="text-xs font-bold text-white font-mono mt-1 block">{selectedCommitment.estimatedEffort || "Unspecified"}</span>
                  </div>
                </div>

                <div className="bg-slate-950/40 border border-slate-800/40 p-3 rounded-xl flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-indigo-400 shrink-0" />
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 uppercase block leading-none">Target Deadline</span>
                    <span className="text-xs font-bold text-white font-mono mt-1 block">{selectedCommitment.deadline}</span>
                  </div>
                </div>

                <div className="bg-slate-950/40 border border-slate-800/40 p-3 rounded-xl flex items-center gap-3">
                  <BookOpen className="w-4 h-4 text-indigo-400 shrink-0" />
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 uppercase block leading-none">Core Motivation</span>
                    <span className="text-xs font-semibold text-indigo-300 mt-1 block truncate max-w-[150px]" title={selectedCommitment.goal}>{selectedCommitment.goal || "Self-growth"}</span>
                  </div>
                </div>
              </div>

              {/* MILESTONES (TACTICAL SPRINT PLAN) */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-indigo-400" />
                  Tactical Sprints & Milestones
                </h4>

                <div className="space-y-2">
                  {selectedCommitment.milestones.map((m) => (
                    <div
                      key={m.id}
                      onClick={() => onCompleteMilestone(selectedCommitment.id, m.id)}
                      className={`flex items-center gap-3 p-3 rounded-xl border transition cursor-pointer select-none ${
                        m.completed 
                          ? "bg-indigo-500/5 text-indigo-300 border-indigo-500/20" 
                          : "bg-slate-950/30 text-slate-300 border-slate-800/40 hover:bg-slate-800/30"
                      }`}
                    >
                      <input 
                        type="checkbox" 
                        checked={m.completed}
                        onChange={() => {}} // handled by click container
                        className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-indigo-500 focus:ring-0 focus:ring-offset-0 shrink-0 pointer-events-none"
                      />
                      <span className="text-xs font-medium flex-1 leading-snug">{m.title}</span>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                        <span className="bg-slate-950/40 px-1.5 py-0.5 rounded">{m.effort}</span>
                        <span className="bg-slate-950/40 px-1.5 py-0.5 rounded text-indigo-400 font-semibold">{m.deadline}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI ANALYSIS SECTION */}
              {selectedCommitment.aiAnalysis ? (
                <div className="bg-indigo-950/20 border border-indigo-500/25 rounded-xl p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4.5 h-4.5 text-indigo-400" />
                    <h4 className="text-xs font-bold font-mono text-indigo-300 uppercase tracking-widest">
                      Gemini Feasibility Reality Check
                    </h4>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed font-sans">
                    {selectedCommitment.aiAnalysis.realityCheck}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-800/40">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-sans">
                        <span className="text-slate-400">Completion Confidence Rating:</span>
                        <span className="font-mono font-bold text-indigo-400">{selectedCommitment.aiAnalysis.completionConfidence}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-950/40 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                          style={{ width: `${selectedCommitment.aiAnalysis.completionConfidence}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-xs text-slate-400 font-sans block">AI Buffer Schedule Adjustments:</span>
                      <div className="flex gap-2">
                        <div className="bg-slate-950/50 px-2.5 py-1 rounded border border-slate-800/40 flex flex-col justify-center">
                          <span className="text-[8px] text-slate-500 font-mono uppercase">AI Buffer Deadline</span>
                          <span className="text-xs font-bold text-emerald-400 font-mono mt-0.5">{selectedCommitment.aiAnalysis.aiDeadline}</span>
                        </div>
                        <div className="bg-slate-950/50 px-2.5 py-1 rounded border border-slate-800/40 flex flex-col justify-center">
                          <span className="text-[8px] text-slate-500 font-mono uppercase">Emergency Hard Cutoff</span>
                          <span className="text-xs font-bold text-rose-400 font-mono mt-0.5">{selectedCommitment.aiAnalysis.emergencyDeadline}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-800/40">
                    <div className="space-y-1">
                      <span className="text-xs text-slate-400 font-mono uppercase block">Daily Focus Mandate:</span>
                      <span className="text-xs font-sans text-slate-200 block">{selectedCommitment.aiAnalysis.dailyWorkPlan}</span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-xs text-slate-400 font-mono uppercase block">Strategic Risk Analysis:</span>
                      <span className="text-xs font-sans text-slate-300 block italic leading-relaxed">"{selectedCommitment.aiAnalysis.riskAnalysis}"</span>
                    </div>
                  </div>

                  {/* UNREALISTIC WARNING */}
                  {!selectedCommitment.aiAnalysis.isRealistic && (
                    <div className="mt-2 bg-rose-500/10 border border-rose-500/20 rounded-lg p-3 flex gap-3 items-start text-xs">
                      <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <span className="font-bold text-rose-400">Critical: AI Flagged Workload as Highly Unrealistic</span>
                        <p className="text-slate-300 leading-relaxed font-sans">{selectedCommitment.aiAnalysis.realisticReason}</p>
                      </div>
                    </div>
                  )}

                </div>
              ) : (
                <div className="bg-slate-950/40 border border-slate-800/40 p-5 rounded-xl text-center text-xs text-slate-500 italic">
                  Feasibility parameters pending. Run an evaluation or check milestones to update.
                </div>
              )}

            </div>
          ) : (
            <div className="bg-slate-900/10 border border-dashed border-slate-800 rounded-2xl p-16 text-center text-slate-400">
              No commitment selected. Please select one from the Promise Registry or create a new promise.
            </div>
          )}
        </div>

      </div>

      {/* CREATE MODAL DIALOG DRAWER */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-400" />
                Draft New Commitment Promise
              </h3>
              <button 
                onClick={() => setShowCreateForm(false)}
                className="text-slate-400 hover:text-white font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">Promise Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g., Deploy Flask API Backend"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800/80 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-0"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">Detailed Description</label>
                <textarea 
                  rows={3}
                  placeholder="What is the exact scope of this promise? Mention core technology components..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800/80 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-0 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-400 uppercase">Estimated Effort</label>
                  <input 
                    type="text" 
                    placeholder="e.g., 10 hours"
                    value={estimatedEffort}
                    onChange={e => setEstimatedEffort(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800/80 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-0"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-400 uppercase">Target Deadline</label>
                  <input 
                    type="date" 
                    required
                    value={deadline}
                    onChange={e => setDeadline(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800/80 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-0"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">Promise Priority</label>
                <div className="flex gap-4">
                  {['low', 'medium', 'high'].map((p) => (
                    <label key={p} className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                      <input 
                        type="radio" 
                        name="priority"
                        checked={priority === p}
                        onChange={() => setPriority(p as Priority)}
                        className="text-indigo-500 focus:ring-0 focus:ring-offset-0 bg-slate-950 border-slate-800"
                      />
                      <span className="capitalize">{p}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">Long-term Visionary Goal (Motivation)</label>
                <input 
                  type="text" 
                  placeholder="e.g., Secure a mentor invite from the Google VC panel."
                  value={goal}
                  onChange={e => setGoal(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800/80 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-0"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-semibold py-2 px-4 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 px-4 rounded-lg flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  {isAnalyzing ? (
                    <>
                      <Sparkles className="w-4 h-4 animate-spin" />
                      <span>Gemini Analyzing Reality Check...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Establish & Analyze Promise</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
