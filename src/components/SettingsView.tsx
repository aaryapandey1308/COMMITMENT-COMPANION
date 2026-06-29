import React, { useState, useEffect } from "react";
import { 
  Palette, 
  Type, 
  Layout, 
  Sparkles, 
  Save, 
  Volume2, 
  ShieldCheck, 
  Undo2, 
  Sliders, 
  Flame, 
  HelpCircle,
  AlertTriangle,
  Zap
} from "lucide-react";
import { AppSettings } from "../types";

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  onTriggerSimulation: (type: 'crisis' | 'healthy' | 'overdue_bill') => void;
}

export default function SettingsView({
  settings,
  onUpdateSettings,
  onTriggerSimulation
}: SettingsViewProps) {
  const [themeMode, setThemeMode] = useState(settings.themeMode);
  const [accentColor, setAccentColor] = useState(settings.accentColor);
  const [fontFamily, setFontFamily] = useState(settings.fontFamily);
  const [wallpaperBlur, setWallpaperBlur] = useState(settings.wallpaperBlur);
  const [voiceMentorMode, setVoiceMentorMode] = useState(settings.voiceMentorMode);

  const [savedSuccess, setSavedSuccess] = useState(false);

  // Synchronize internal draft states with parent settings prop changes
  useEffect(() => {
    setThemeMode(settings.themeMode);
    setAccentColor(settings.accentColor);
    setFontFamily(settings.fontFamily);
    setWallpaperBlur(settings.wallpaperBlur);
    setVoiceMentorMode(settings.voiceMentorMode);
  }, [settings]);

  // Helper functions to auto-save and show direct feedback immediately
  const handleThemeChange = (id: typeof settings.themeMode) => {
    setThemeMode(id);
    onUpdateSettings({
      themeMode: id,
      accentColor,
      fontFamily,
      wallpaperBlur,
      voiceMentorMode
    });
    triggerSuccessBanner();
  };

  const handleAccentChange = (id: typeof settings.accentColor) => {
    setAccentColor(id);
    onUpdateSettings({
      themeMode,
      accentColor: id,
      fontFamily,
      wallpaperBlur,
      voiceMentorMode
    });
    triggerSuccessBanner();
  };

  const handleFontChange = (id: typeof settings.fontFamily) => {
    setFontFamily(id);
    onUpdateSettings({
      themeMode,
      accentColor,
      fontFamily: id,
      wallpaperBlur,
      voiceMentorMode
    });
    triggerSuccessBanner();
  };

  const handleWallpaperChange = (id: typeof settings.wallpaperBlur) => {
    setWallpaperBlur(id);
    onUpdateSettings({
      themeMode,
      accentColor,
      fontFamily,
      wallpaperBlur: id,
      voiceMentorMode
    });
    triggerSuccessBanner();
  };

  const handleVoiceMentorChange = (val: boolean) => {
    setVoiceMentorMode(val);
    onUpdateSettings({
      themeMode,
      accentColor,
      fontFamily,
      wallpaperBlur,
      voiceMentorMode: val
    });
    triggerSuccessBanner();
  };

  const triggerSuccessBanner = () => {
    setSavedSuccess(true);
    const timer = setTimeout(() => setSavedSuccess(false), 2000);
    return () => clearTimeout(timer);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      themeMode,
      accentColor,
      fontFamily,
      wallpaperBlur,
      voiceMentorMode
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const themes = [
    { id: 'polish', label: 'Professional Polish', desc: 'Premium slate light canvas (Default)' },
    { id: 'dark', label: 'Slate Dark', desc: 'Premium deep charcoal slate' },
    { id: 'cyber', label: 'Cyberpunk', desc: 'Futuristic grid with neon hues' },
    { id: 'solar', label: 'Solar Warmth', desc: 'Cozy cream & warm sepia darks' },
    { id: 'mono', label: 'Monochrome', desc: 'Brutalist high-contrast charcoal' }
  ] as const;

  const accents = [
    { id: 'indigo', label: 'Royal Indigo', color: 'bg-indigo-500' },
    { id: 'amber', label: 'Amber Flame', color: 'bg-amber-500' },
    { id: 'emerald', label: 'Mint Emerald', color: 'bg-emerald-500' },
    { id: 'rose', label: 'Crimson Rose', color: 'bg-rose-500' }
  ] as const;

  const fonts = [
    { id: 'sans', label: 'Swiss Sans', desc: 'Inter & Space Grotesk UI' },
    { id: 'mono', label: 'Tech Mono', desc: 'JetBrains Mono Code Style' },
    { id: 'serif', label: 'Editorial Serif', desc: 'Elegance with Merriweather style' }
  ] as const;

  const wallpapers = [
    { id: 'void', label: 'Obsidian Void', desc: 'Dark matte canvas with zero highlights' },
    { id: 'nebula', label: 'Cosmic Nebula', desc: 'Subtle glowing cosmic indigo blurs' },
    { id: 'glow', label: 'Solar Glow', desc: 'Warm ambient backlighting' },
    { id: 'grid', label: 'Matrix Grid', desc: 'Subtle engineering schematic overlay' }
  ] as const;

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-sans text-left pb-12">
      
      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-theme-edge/60 pb-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-theme-primary font-serif">System Preferences</h2>
          <p className="text-xs text-theme-secondary">
            Customize layout themes, typography scales, wallpaper blurs, or trigger AI behavior simulation parameters.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* THEME SELECTION */}
        <div className="bg-theme-card/70 border border-theme-edge/80 p-6 rounded-2xl space-y-4 shadow-sm">
          <h3 className="text-xs font-bold font-mono text-indigo-500 uppercase tracking-widest flex items-center gap-2">
            <Palette className="w-4 h-4" /> Interface Theme Presets
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {themes.map((t) => (
              <div
                key={t.id}
                onClick={() => handleThemeChange(t.id)}
                className={`border p-4 rounded-xl cursor-pointer transition flex flex-col justify-between space-y-1 ${
                  themeMode === t.id 
                    ? "border-indigo-500 bg-indigo-500/5 shadow-md shadow-indigo-600/5" 
                    : "border-theme-edge hover:border-theme-accent/30 bg-theme-app/30"
                }`}
              >
                <span className="text-xs font-bold text-theme-primary">{t.label}</span>
                <span className="text-[10.5px] text-theme-secondary">{t.desc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ACCENT SELECTION */}
        <div className="bg-theme-card/70 border border-theme-edge/80 p-6 rounded-2xl space-y-4 shadow-sm">
          <h3 className="text-xs font-bold font-mono text-indigo-500 uppercase tracking-widest flex items-center gap-2">
            <Sliders className="w-4 h-4" /> System Accent Highlights
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {accents.map((acc) => (
              <div
                key={acc.id}
                onClick={() => handleAccentChange(acc.id)}
                className={`border p-3.5 rounded-xl cursor-pointer transition flex items-center gap-3 ${
                  accentColor === acc.id 
                    ? "border-indigo-500 bg-indigo-500/5" 
                    : "border-theme-edge hover:border-theme-accent/30 bg-theme-app/30"
                }`}
              >
                <span className={`w-3.5 h-3.5 rounded-full ${acc.color} shrink-0`} />
                <span className="text-xs font-semibold text-theme-primary">{acc.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* FONTS AND WALLPAPERS SPLIT */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* FONTS */}
          <div className="bg-theme-card/70 border border-theme-edge/80 p-6 rounded-2xl space-y-4 shadow-sm">
            <h3 className="text-xs font-bold font-mono text-indigo-500 uppercase tracking-widest flex items-center gap-2">
              <Type className="w-4 h-4" /> Interface Fonts
            </h3>

            <div className="space-y-2.5">
              {fonts.map((f) => (
                <div
                  key={f.id}
                  onClick={() => handleFontChange(f.id)}
                  className={`border p-3 rounded-xl cursor-pointer transition flex items-center justify-between gap-3 ${
                    fontFamily === f.id 
                      ? "border-indigo-500 bg-indigo-500/5" 
                      : "border-theme-edge hover:border-theme-accent/30 bg-theme-app/30"
                  }`}
                >
                  <div className="text-left">
                    <span className="text-xs font-bold text-theme-primary block">{f.label}</span>
                    <span className="text-[10px] text-theme-secondary mt-0.5">{f.desc}</span>
                  </div>
                  <span className="text-xs font-mono text-theme-secondary">Aa</span>
                </div>
              ))}
            </div>
          </div>

          {/* WALLPAPERS */}
          <div className="bg-theme-card/70 border border-theme-edge/80 p-6 rounded-2xl space-y-4 shadow-sm">
            <h3 className="text-xs font-bold font-mono text-indigo-500 uppercase tracking-widest flex items-center gap-2">
              <Layout className="w-4 h-4" /> Wallpaper Blurs
            </h3>

            <div className="space-y-2.5">
              {wallpapers.map((w) => (
                <div
                  key={w.id}
                  onClick={() => handleWallpaperChange(w.id)}
                  className={`border p-3 rounded-xl cursor-pointer transition flex items-center justify-between gap-3 ${
                    wallpaperBlur === w.id 
                      ? "border-indigo-500 bg-indigo-500/5" 
                      : "border-theme-edge hover:border-theme-accent/30 bg-theme-app/30"
                  }`}
                >
                  <div className="text-left">
                    <span className="text-xs font-bold text-theme-primary block">{w.label}</span>
                    <span className="text-[10px] text-theme-secondary mt-0.5">{w.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* AI AUDIO VOICE MENTOR CONFIG */}
        <div className="bg-theme-card/70 border border-theme-edge/80 p-6 rounded-2xl flex items-center justify-between gap-6 shadow-sm">
          <div className="space-y-1 max-w-md">
            <h3 className="text-xs font-bold font-mono text-indigo-500 uppercase tracking-widest flex items-center gap-2">
              <Volume2 className="w-4.5 h-4.5" /> AI Coach Auditory Alerts
            </h3>
            <p className="text-[11px] text-theme-secondary font-sans leading-relaxed">
              Enable synthesized speech cues for recovery alerts, focus count completions, or tough-love wake-up pings.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleVoiceMentorChange(!voiceMentorMode)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              voiceMentorMode 
                ? "bg-indigo-600 text-white shadow shadow-indigo-600/10" 
                : "bg-theme-app text-theme-secondary border border-theme-edge"
            }`}
          >
            <span>{voiceMentorMode ? "Enabled" : "Disabled"}</span>
          </button>
        </div>

        {/* SAVE SUBMIT BAR */}
        <div className="flex items-center justify-between pt-2 border-t border-theme-edge/60">
          <div>
            {savedSuccess && (
              <span className="text-xs text-emerald-500 font-semibold flex items-center gap-1.5 animate-pulse">
                <ShieldCheck className="w-4 h-4" />
                Preferences updated successfully!
              </span>
            )}
          </div>
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2.5 px-6 rounded-xl flex items-center gap-1.5 transition shadow-lg shadow-indigo-600/15 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Apply Preferences</span>
          </button>
        </div>

      </form>

      {/* DEVELOPER SIMULATION CENTER PANEL */}
      <div className="bg-rose-500/5 border border-rose-500/20 p-6 rounded-2xl space-y-4 shadow-sm">
        <div className="flex items-center gap-2 text-rose-500">
          <AlertTriangle className="w-4.5 h-4.5" />
          <h3 className="text-xs font-bold font-mono uppercase tracking-widest">AI Stress-Test Simulator</h3>
        </div>

        <p className="text-xs text-theme-secondary font-sans leading-relaxed">
          The core feature of **Commitment Companion** is its ability to immediately intercept schedules and auto-generate Recovery Plans when conditions degrade. Use these simulator triggers to test the AI\'s responsive behavior:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          
          <button
            type="button"
            onClick={() => onTriggerSimulation('crisis')}
            className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 border border-rose-200/50 dark:border-rose-900/40 p-4 rounded-xl text-left space-y-1 flex flex-col justify-between transition group cursor-pointer"
          >
            <span className="text-xs font-bold group-hover:text-rose-700">1. Trigger Schedule Crisis</span>
            <span className="text-[10px] text-theme-secondary font-sans leading-snug">Degrades health to 45%, triggers High Risk alerts, and builds an immediate Recovery Plan.</span>
          </button>

          <button
            type="button"
            onClick={() => onTriggerSimulation('overdue_bill')}
            className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 border border-amber-200/50 dark:border-amber-900/40 p-4 rounded-xl text-left space-y-1 flex flex-col justify-between transition group cursor-pointer"
          >
            <span className="text-xs font-bold group-hover:text-amber-700">2. Trigger Overdue Bills</span>
            <span className="text-[10px] text-theme-secondary font-sans leading-snug font-sans">Forces bills near due dates, raising task priorities in the dashboard.</span>
          </button>

          <button
            type="button"
            onClick={() => onTriggerSimulation('healthy')}
            className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 border border-emerald-200/50 dark:border-emerald-900/40 p-4 rounded-xl text-left space-y-1 flex flex-col justify-between transition group cursor-pointer"
          >
            <span className="text-xs font-bold group-hover:text-emerald-700">3. Restore Optimal Health</span>
            <span className="text-[10px] text-theme-secondary font-sans leading-snug font-sans font-sans">Saves all deadlines, marks bills paid, locking the timeline back to stable.</span>
          </button>

        </div>
      </div>

    </div>
  );
}
