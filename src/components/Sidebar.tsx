import React from "react";
import { 
  LayoutDashboard, 
  Target, 
  Brain, 
  Flame, 
  Image as ImageIcon, 
  Calendar, 
  CreditCard, 
  Users, 
  Settings,
  ShieldCheck,
  Activity
} from "lucide-react";
import { RecoveryReport, ThemeSettings } from "../types";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  recoveryStatus: RecoveryReport;
  theme: ThemeSettings;
}

export default function Sidebar({ activeTab, setActiveTab, recoveryStatus, theme }: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "commitments", label: "Commitments", icon: Target },
    { id: "recovery", label: "AI Recovery Engine", icon: Brain, badge: recoveryStatus.riskLevel !== "Low" ? "Active" : undefined },
    { id: "focus", label: "Focus Sessions", icon: Flame },
    { id: "vision", label: "Vision Board", icon: ImageIcon },
    { id: "events", label: "Life Events", icon: Calendar },
    { id: "bills", label: "Bills", icon: CreditCard },
    { id: "accountability", label: "Accountability Circle", icon: Users },
    { id: "settings", label: "Settings", icon: Settings }
  ];

  const getRiskColor = (level: string) => {
    switch (level) {
      case "High": return "text-rose-400 bg-rose-500/10 border-rose-500/20";
      case "Medium": return "text-amber-400 bg-amber-500/10 border-amber-500/20";
      default: return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
    }
  };

  const getHealthColor = (score: number) => {
    if (score < 60) return "from-rose-500 to-red-600";
    if (score < 85) return "from-amber-400 to-amber-600";
    return "from-emerald-400 to-indigo-500";
  };

  const isPolish = theme.mode === 'polish' || !theme.mode;

  return (
    <aside className={`w-68 flex flex-col h-screen shrink-0 backdrop-blur-md border-r ${
      isPolish 
        ? "bg-white border-slate-200" 
        : "bg-slate-900/40 border-slate-800/60"
    }`}>
      {/* Brand header */}
      <div className={`p-6 border-b ${isPolish ? "border-slate-100" : "border-slate-800/50"}`}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className={`text-sm font-bold tracking-tight uppercase font-mono ${isPolish ? "text-slate-800" : "text-white"}`}>
              Commitment
            </h1>
            <p className={`text-[10px] font-medium tracking-widest uppercase ${isPolish ? "text-slate-400" : "text-slate-400"}`}>
              Companion
            </p>
          </div>
        </div>
      </div>

      {/* Navigation list */}
      <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group relative ${
                isActive 
                  ? isPolish 
                    ? "bg-indigo-50 text-indigo-700 font-semibold" 
                    : "bg-indigo-500/10 text-indigo-400 font-medium border border-indigo-500/20" 
                  : isPolish
                    ? "text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 shrink-0 transition-colors ${
                  isActive 
                    ? isPolish 
                      ? "text-indigo-600" 
                      : "text-indigo-400" 
                    : isPolish
                      ? "text-slate-400 group-hover:text-slate-600"
                      : "text-slate-400 group-hover:text-slate-200"
                }`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[9px] px-1.5 py-0.5 rounded-full font-mono bg-rose-500/20 text-rose-400 border border-rose-500/30 font-semibold uppercase animate-pulse">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Persistent health widget */}
      <div className={`p-4 mx-4 mb-2 rounded-xl border ${
        isPolish 
          ? "bg-slate-50/80 border-slate-200/60 text-slate-800" 
          : "bg-slate-950/50 border-slate-800/40 text-slate-300"
      }`}>
        <div className="flex items-center justify-between mb-2">
          <span className={`text-xs font-medium ${isPolish ? "text-slate-500" : "text-slate-400"}`}>Schedule Health</span>
          <span className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded ${getRiskColor(recoveryStatus.riskLevel)} border`}>
            {recoveryStatus.riskLevel} Risk
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className={`flex-1 h-2 rounded-full overflow-hidden ${isPolish ? "bg-slate-200" : "bg-slate-800"}`}>
            <div 
              className={`h-full rounded-full bg-gradient-to-r ${getHealthColor(recoveryStatus.scheduleHealth)} transition-all duration-500`}
              style={{ width: `${recoveryStatus.scheduleHealth}%` }}
            />
          </div>
          <span className={`text-xs font-bold font-mono ${isPolish ? "text-slate-800" : "text-white"}`}>
            {recoveryStatus.scheduleHealth}%
          </span>
        </div>
        <div className={`mt-2.5 pt-2.5 border-t flex items-center gap-2 text-[11px] ${
          isPolish ? "border-slate-100 text-slate-400" : "border-slate-800/40 text-slate-400"
        }`}>
          <Activity className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
          <span className="truncate max-w-[150px] italic">
            {recoveryStatus.recoveryProbability}% recovery chance
          </span>
        </div>
      </div>

      {/* User profile footer */}
      <div className={`p-4 border-t flex flex-col gap-1 ${
        isPolish 
          ? "border-slate-100 bg-slate-50/50" 
          : "border-slate-800/50 bg-slate-950/20"
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
            isPolish 
              ? "bg-indigo-50 text-indigo-600 border border-indigo-100" 
              : "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
          }`}>
            GA
          </div>
          <div className="truncate">
            <p className={`text-xs font-semibold ${isPolish ? "text-slate-800" : "text-slate-200"}`}>Gungun Aarya</p>
            <p className={`text-[10px] truncate ${isPolish ? "text-slate-400" : "text-slate-500"}`} title="gungunaaryapandey@gmail.com">
              gungunaaryapandey@gmail.com
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
