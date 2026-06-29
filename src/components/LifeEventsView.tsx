import React, { useState } from "react";
import { 
  Calendar, 
  Plus, 
  Trash2, 
  AlertCircle, 
  Info, 
  Sparkles, 
  Compass, 
  Cake, 
  PartyPopper, 
  Plane, 
  Users, 
  Clock 
} from "lucide-react";
import { LifeEvent, LifeEventType } from "../types";

interface LifeEventsViewProps {
  lifeEvents: LifeEvent[];
  onAddLifeEvent: (event: LifeEvent) => void;
  onDeleteLifeEvent: (id: string) => void;
}

export default function LifeEventsView({
  lifeEvents,
  onAddLifeEvent,
  onDeleteLifeEvent
}: LifeEventsViewProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<LifeEventType>("birthday");
  const [date, setDate] = useState("");
  const [durationDays, setDurationDays] = useState(1);
  const [notes, setNotes] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date) return;

    // AI custom adjustment response generator depending on type!
    let adjustedScheduleText = "";
    if (type === 'birthday') {
      adjustedScheduleText = `I noticed tomorrow evening is occupied by your "${title}" celebration. I've moved your primary study sessions forward to protect your night of rest.`;
    } else if (type === 'trip' || type === 'vacation') {
      adjustedScheduleText = `A major schedule interruption detected for "${title}". I have buffered your low-priority commitments, shifting non-essential deliverables forward by ${durationDays + 2} days. Ensure you complete immediate milestones before departure.`;
    } else {
      adjustedScheduleText = `Adjusted daily focus work blocks around "${title}" on ${date}. No primary deadlines are threatened.`;
    }

    const newEvent: LifeEvent = {
      id: `event-${Date.now()}`,
      title,
      type,
      date,
      durationDays,
      notes,
      adjustedScheduleText
    };

    onAddLifeEvent(newEvent);
    setShowAddForm(false);
    
    // Clear
    setTitle("");
    setDate("");
    setDurationDays(1);
    setNotes("");
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'birthday': return <Cake className="w-5 h-5 text-amber-400" />;
      case 'trip': return <Plane className="w-5 h-5 text-sky-400" />;
      case 'party': return <PartyPopper className="w-5 h-5 text-purple-400" />;
      case 'vacation': return <Compass className="w-5 h-5 text-emerald-400" />;
      case 'family': return <Users className="w-5 h-5 text-indigo-400" />;
      default: return <Calendar className="w-5 h-5 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-slate-800/40 pb-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white font-serif">Life Calendar Blocks</h2>
          <p className="text-xs text-slate-400">
            Log social engagements, family obligations, and trips. AI automatically shifts and reprioritizes coding blocks around them.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 shadow-md shadow-indigo-600/15 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Register Calendar Interruption</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* EVENT LISTINGS */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest px-1">
            Active Schedule Intercepts
          </h3>

          <div className="space-y-3">
            {lifeEvents.length === 0 ? (
              <p className="text-xs text-slate-500 italic p-6 border border-dashed border-slate-800 rounded-xl text-center">No social blocks logged. AI assumes infinite schedule availability.</p>
            ) : (
              lifeEvents.map((event) => (
                <div key={event.id} className="bg-slate-900/30 border border-slate-800/50 p-5 rounded-xl space-y-3 hover:bg-slate-900/50 transition">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex gap-3.5">
                      <div className="w-10 h-10 rounded-lg bg-slate-950 flex items-center justify-center shrink-0 border border-slate-800">
                        {getEventIcon(event.type)}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-white capitalize">{event.title}</h4>
                        <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono mt-0.5">
                          <span>Starts: {event.date}</span>
                          <span>•</span>
                          <span>Duration: {event.durationDays} day{event.durationDays > 1 ? 's' : ''}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => onDeleteLifeEvent(event.id)}
                      className="text-slate-500 hover:text-rose-400 p-1 rounded hover:bg-slate-950 transition cursor-pointer"
                      title="Delete Event"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {event.notes && (
                    <p className="text-xs text-slate-400 leading-relaxed font-sans bg-slate-950/20 px-3 py-2 rounded-lg border border-slate-950">
                      <b>Notes:</b> {event.notes}
                    </p>
                  )}

                  {/* AI COMPASSIONATE ADJUSTMENT REMARK */}
                  {event.adjustedScheduleText && (
                    <div className="bg-indigo-950/15 border border-indigo-500/20 p-3 rounded-lg flex gap-2.5 items-start text-xs text-indigo-300">
                      <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <span className="font-bold">Proactive AI Adjustment:</span>
                        <p className="text-slate-300 leading-relaxed font-sans">{event.adjustedScheduleText}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* GUIDELINE INFO PANEL */}
        <div className="bg-slate-900/30 border border-slate-800/50 p-5 rounded-xl space-y-4 h-fit">
          <div className="flex gap-2 text-indigo-400 items-center">
            <Info className="w-4.5 h-4.5" />
            <h4 className="text-xs font-bold font-mono uppercase tracking-wider">AI Shifting Logics</h4>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed font-sans">
            Unlike standard calendar apps that trigger passive warnings, **Commitment Companion** adapts:
          </p>

          <div className="space-y-3 text-xs">
            <div className="bg-slate-950/30 border border-slate-850 p-3 rounded-lg space-y-1">
              <span className="font-bold text-slate-200">1. Buffer Margins</span>
              <p className="text-slate-400 font-sans">Schedules are shifted earlier, absorbing the lost momentum before the calendar blocker begins.</p>
            </div>

            <div className="bg-slate-950/30 border border-slate-850 p-3 rounded-lg space-y-1">
              <span className="font-bold text-slate-200">2. Low-priority Deferrals</span>
              <p className="text-slate-400 font-sans">Non-critical deliverables are automatically postponed behind the event, freeing up cognitive energy for core objectives.</p>
            </div>
          </div>
        </div>

      </div>

      {/* ADD DIALOG MODAL */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-5 text-left">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Calendar className="w-4.5 h-4.5 text-indigo-400" />
                Add Calendar Interruption Block
              </h3>
              <button 
                onClick={() => setShowAddForm(false)}
                className="text-slate-400 hover:text-white font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAdd} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">Event Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g., Birthday Weekend, Family Dinner"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-0"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-400 uppercase">Event Type</label>
                  <select
                    value={type}
                    onChange={e => setType(e.target.value as LifeEventType)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="birthday">Birthday</option>
                    <option value="trip">Trip / Exploration</option>
                    <option value="party">Social / Party</option>
                    <option value="vacation">Vacation</option>
                    <option value="family">Family Gathering</option>
                    <option value="appointment">Appointment</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-400 uppercase">Duration (Days)</label>
                  <input 
                    type="number" 
                    min={1}
                    max={30}
                    value={durationDays}
                    onChange={e => setDurationDays(parseInt(e.target.value) || 1)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">Interruption Date</label>
                <input 
                  type="date" 
                  required
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">Administrative Notes</label>
                <textarea 
                  rows={3}
                  placeholder="Details, location, zero laptop policies..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-semibold py-2 px-4 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 px-4 rounded-lg cursor-pointer flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Buffer & Shifting Schedule</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
