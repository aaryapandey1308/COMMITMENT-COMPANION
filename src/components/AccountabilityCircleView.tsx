import React, { useState } from "react";
import { 
  Users, 
  Plus, 
  Trash2, 
  Check, 
  Phone, 
  ShieldCheck, 
  UserPlus, 
  ToggleLeft, 
  ToggleRight, 
  Sparkles,
  Info
} from "lucide-react";
import { AccountabilityMember } from "../types";

interface AccountabilityCircleViewProps {
  members: AccountabilityMember[];
  onAddMember: (member: AccountabilityMember) => void;
  onUpdateMemberSharing: (id: string, fields: AccountabilityMember['sharedFields']) => void;
  onDeleteMember: (id: string) => void;
}

export default function AccountabilityCircleView({
  members,
  onAddMember,
  onUpdateMemberSharing,
  onDeleteMember
}: AccountabilityCircleViewProps) {
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [relationship, setRelationship] = useState("Partner");

  // Privacies defaults
  const [completionPercentage, setCompletionPercentage] = useState(true);
  const [streak, setStreak] = useState(true);
  const [recoveryStatus, setRecoveryStatus] = useState(true);
  const [achievements, setAchievements] = useState(false);

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;

    if (members.length >= 4) {
      alert("Accountability Circle is restricted to a maximum of 4 close accountability partners to maintain high focus.");
      return;
    }

    const newMember: AccountabilityMember = {
      id: `member-${Date.now()}`,
      name,
      phone,
      relationship,
      sharedFields: {
        completionPercentage,
        streak,
        recoveryStatus,
        achievements
      }
    };

    onAddMember(newMember);
    setShowInviteModal(false);

    // Clear
    setName("");
    setPhone("");
    setRelationship("Partner");
  };

  const handleToggleSharing = (id: string, field: keyof AccountabilityMember['sharedFields']) => {
    const member = members.find(m => m.id === id);
    if (member) {
      const updatedFields = {
        ...member.sharedFields,
        [field]: !member.sharedFields[field]
      };
      onUpdateMemberSharing(id, updatedFields);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-slate-800/40 pb-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white font-serif">Accountability Circle</h2>
          <p className="text-xs text-slate-400">
            Invite up to four trusted partners, parents, or coaches. Control exactly what schedule indicators are broadcast.
          </p>
        </div>
        <button
          onClick={() => setShowInviteModal(true)}
          disabled={members.length >= 4}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 shadow-md shadow-indigo-600/15 cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Invite Partner</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ACTIVE MEMBERS GRIDS */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest px-1">
            Connected Partners ({members.length}/4)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {members.length === 0 ? (
              <div className="col-span-2 bg-slate-900/10 border border-dashed border-slate-800 p-8 rounded-xl text-center text-xs text-slate-500 italic">
                No active partners connected. Invite a friend or mentor to keep you accountable.
              </div>
            ) : (
              members.map((m) => (
                <div key={m.id} className="bg-slate-900/30 border border-slate-800/50 p-5 rounded-xl flex flex-col justify-between space-y-4">
                  
                  {/* UPPER MEMBER HEAD */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-semibold text-white text-sm">{m.name}</h4>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">{m.relationship} • {m.phone}</div>
                    </div>
                    <button
                      onClick={() => onDeleteMember(m.id)}
                      className="text-slate-600 hover:text-rose-400 p-1 rounded hover:bg-slate-950 transition cursor-pointer"
                      title="Remove Partner"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* INTERACTIVE PRIVACY SHARING FIELD TOGGLES */}
                  <div className="space-y-2 pt-2 border-t border-slate-800/40">
                    <span className="text-[10px] font-mono text-slate-500 uppercase block tracking-wider mb-1">DATA SHARING ACCESS:</span>
                    
                    {[
                      { key: 'completionPercentage', label: 'Completion Rate %' },
                      { key: 'streak', label: 'Focus Streak Days' },
                      { key: 'recoveryStatus', label: 'AI Recovery Status' },
                      { key: 'achievements', label: 'Achievements / Sprints' }
                    ].map((field) => {
                      const isShared = m.sharedFields[field.key as keyof AccountabilityMember['sharedFields']];
                      return (
                        <div key={field.key} className="flex items-center justify-between text-xs text-slate-300">
                          <span>{field.label}</span>
                          <button
                            onClick={() => handleToggleSharing(m.id, field.key as keyof AccountabilityMember['sharedFields'])}
                            className={`p-0.5 rounded cursor-pointer transition ${isShared ? 'text-emerald-400' : 'text-slate-600 hover:text-slate-400'}`}
                          >
                            {isShared ? (
                              <div className="flex items-center gap-1 font-mono text-[10px]">
                                <span>Broadcasted</span>
                                <Check className="w-3.5 h-3.5" />
                              </div>
                            ) : (
                              <div className="flex items-center gap-1 font-mono text-[10px] text-slate-500">
                                <span>Masked</span>
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-700"></span>
                              </div>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                </div>
              ))
            )}
          </div>
        </div>

        {/* PRIVACY MANDATE EXPLANATION */}
        <div className="bg-slate-900/30 border border-slate-800/50 p-5 rounded-xl h-fit space-y-4">
          <div className="flex gap-2 text-indigo-400 items-center">
            <ShieldCheck className="w-4.5 h-4.5" />
            <h4 className="text-xs font-bold font-mono uppercase tracking-wider">Privacy Shield</h4>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed font-sans">
            Your private commitment parameters, titles, notes, and task details are **never exposed** to your accountability partners under any conditions.
          </p>

          <p className="text-xs text-slate-400 leading-relaxed font-sans italic">
            "Only aggregated performance parameters (like whether you are currently in High Risk recovery, or what your weekly milestone accuracy is) are broadcasted to prevent social exhaustion while keeping you fully accountable."
          </p>
        </div>

      </div>

      {/* INVITE FORM DIALOG MODAL */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-5 text-left">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Users className="w-4.5 h-4.5 text-indigo-400" />
                Invite Accountability Partner
              </h3>
              <button 
                onClick={() => setShowInviteModal(false)}
                className="text-slate-400 hover:text-white font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">Partner Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g., Marcus Aurelius"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-400 uppercase">Phone Number</label>
                  <input 
                    type="tel" 
                    required
                    placeholder="+1 (555) 012-3456"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-400 uppercase">Relationship Type</label>
                  <select
                    value={relationship}
                    onChange={e => setRelationship(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Partner">Partner / Spouse</option>
                    <option value="Coach/Mentor">Coach / Mentor</option>
                    <option value="Friend">Close Friend</option>
                    <option value="Parent">Parent</option>
                  </select>
                </div>
              </div>

              {/* PRIVACY DEFAULTS SELECTION */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <span className="text-xs font-mono text-slate-400 uppercase block tracking-wider">Initial Broadcaster Privacies:</span>
                
                {[
                  { state: completionPercentage, set: setCompletionPercentage, label: "Share completion accuracy rates" },
                  { state: streak, set: setStreak, label: "Share consecutive focus streak counters" },
                  { state: recoveryStatus, set: setRecoveryStatus, label: "Share schedule hazard alert signals" },
                  { state: achievements, set: setAchievements, label: "Share achievements / badge updates" }
                ].map((toggle, idx) => (
                  <label key={idx} className="flex items-center gap-3 cursor-pointer text-xs text-slate-300 py-1 select-none">
                    <input 
                      type="checkbox" 
                      checked={toggle.state}
                      onChange={() => toggle.set(!toggle.state)}
                      className="text-indigo-500 focus:ring-0 focus:ring-offset-0 bg-slate-950 border-slate-800 rounded"
                    />
                    <span>{toggle.label}</span>
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-semibold py-2 px-4 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 px-4 rounded-lg cursor-pointer flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Send Secure Invite</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
