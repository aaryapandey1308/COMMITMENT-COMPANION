import React, { useState } from "react";
import { 
  Plus, 
  Trash2, 
  Pin, 
  Quote, 
  StickyNote, 
  Image as ImageIcon, 
  Maximize2, 
  Move,
  Briefcase,
  Layers,
  Sparkles,
  CheckCircle2,
  Lock,
  Unlock
} from "lucide-react";
import { VisionItem } from "../types";

interface VisionBoardViewProps {
  visionItems: VisionItem[];
  onAddVisionItem: (item: VisionItem) => void;
  onUpdateVisionItem: (item: VisionItem) => void;
  onDeleteVisionItem: (id: string) => void;
}

export default function VisionBoardView({
  visionItems,
  onAddVisionItem,
  onUpdateVisionItem,
  onDeleteVisionItem
}: VisionBoardViewProps) {
  const [activeSection, setActiveSection] = useState<string>("all");
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [pinnedStatus, setPinnedStatus] = useState<Record<string, boolean>>({});

  // Add Item States
  const [showAddModal, setShowAddModal] = useState(false);
  const [itemType, setItemType] = useState<'sticky' | 'quote' | 'image'>('sticky');
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("career");
  const [imageUrlPreset, setImageUrlPreset] = useState("");

  const sections = [
    { id: "all", label: "All Inspirations" },
    { id: "startup", label: "Startup & SaaS" },
    { id: "career", label: "Career & Tech" },
    { id: "travel", label: "Wanderlust" },
    { id: "fitness", label: "Mind & Body" }
  ];

  const presets = [
    { name: "Google HQ Campus", url: "https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&q=80&w=400" },
    { name: "Minimal Developer Desk", url: "https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&q=80&w=400" },
    { name: "San Francisco Cityscape", url: "https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?auto=format&fit=crop&q=80&w=400" },
    { name: "Peak Athletic Stride", url: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&q=80&w=400" }
  ];

  const handleDragStart = (e: React.MouseEvent, id: string) => {
    if (pinnedStatus[id]) return; // locked cards can't be dragged
    
    setDraggingId(id);
    const item = visionItems.find(it => it.id === id);
    if (item) {
      setDragOffset({
        x: e.clientX - item.x,
        y: e.clientY - item.y
      });
    }
  };

  const handleDragMove = (e: React.MouseEvent) => {
    if (!draggingId) return;
    const item = visionItems.find(it => it.id === draggingId);
    if (item) {
      const newX = Math.max(10, Math.min(1000, e.clientX - dragOffset.x));
      const newY = Math.max(10, Math.min(1000, e.clientY - dragOffset.y));
      onUpdateVisionItem({
        ...item,
        x: newX,
        y: newY
      });
    }
  };

  const handleDragEnd = () => {
    setDraggingId(null);
  };

  const togglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPinnedStatus(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleResize = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const item = visionItems.find(it => it.id === id);
    if (item) {
      // Toggle sizes for demo/simplicity
      const isWide = item.width > 260;
      onUpdateVisionItem({
        ...item,
        width: isWide ? 250 : 380,
        height: isWide ? 160 : 220
      });
    }
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content && !imageUrlPreset) return;

    const actualContent = itemType === 'image' && imageUrlPreset ? imageUrlPreset : content;

    const newItem: VisionItem = {
      id: `v-${Date.now()}`,
      type: itemType,
      content: actualContent,
      category,
      x: 50 + Math.random() * 100,
      y: 100 + Math.random() * 100,
      width: itemType === 'quote' ? 320 : 250,
      height: itemType === 'sticky' ? 180 : 150
    };

    onAddVisionItem(newItem);
    setShowAddModal(false);
    setContent("");
    setImageUrlPreset("");
  };

  const filteredItems = visionItems.filter(item => 
    activeSection === "all" ? true : item.category === activeSection
  );

  return (
    <div className="space-y-6" onMouseMove={handleDragMove} onMouseUp={handleDragEnd}>
      
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white font-serif">Vision Board</h2>
          <p className="text-xs text-slate-400">
            Aesthetic spatial repository for motivation. Drag, resize, pin, or link goals to focus countdowns.
          </p>
        </div>
        <button
          onClick={() => { setItemType('sticky'); setShowAddModal(true); }}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 shadow-md shadow-indigo-600/15 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Vision Card</span>
        </button>
      </div>

      {/* FILTER TABS */}
      <div className="flex gap-1.5 overflow-x-auto pb-1.5 border-b border-slate-800/40">
        {sections.map(sec => (
          <button
            key={sec.id}
            onClick={() => setActiveSection(sec.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium shrink-0 transition-all ${
              activeSection === sec.id 
                ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" 
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {sec.label}
          </button>
        ))}
      </div>

      {/* CONTAINER STAGE (SPATIAL CANVAS DESIGN) */}
      <div className="relative min-h-[550px] w-full bg-slate-950/40 border border-slate-800/50 rounded-2xl overflow-hidden p-6">
        
        {/* Subtle decorative canvas grid mesh */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.03)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

        {filteredItems.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center space-y-2 pointer-events-none">
            <Layers className="w-10 h-10 text-slate-700" />
            <p className="text-xs text-slate-500 italic max-w-xs">No inspiration items found. Add some motivational quotes or goal sticky notes.</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-4 relative z-10 select-none">
            {filteredItems.map((item) => {
              const isLocked = !!pinnedStatus[item.id];
              const isDragging = draggingId === item.id;

              return (
                <div
                  key={item.id}
                  id={`vision-item-${item.id}`}
                  style={{ 
                    width: `${item.width}px`, 
                    minHeight: `${item.height}px`,
                  }}
                  className={`rounded-xl border p-5 flex flex-col justify-between transition-shadow relative text-left group ${
                    isDragging ? "shadow-2xl ring-2 ring-indigo-500 scale-[1.02] cursor-grabbing z-40" : "cursor-grab"
                  } ${
                    item.type === 'sticky' 
                      ? "bg-amber-500/10 border-amber-500/25 text-amber-200" 
                      : item.type === 'quote' 
                        ? "bg-indigo-950/20 border-indigo-500/25 text-indigo-200"
                        : "bg-slate-900/40 border-slate-800/60 p-0 overflow-hidden text-slate-200"
                  }`}
                  onMouseDown={(e) => handleDragStart(e, item.id)}
                >
                  
                  {/* UPPER BUTTON TOOLBAR */}
                  <div className="flex items-center justify-between gap-2 p-3 bg-slate-950/20 border-b border-slate-800/40 opacity-0 group-hover:opacity-100 transition-opacity absolute top-0 left-0 right-0 z-20">
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <Move className="w-3 h-3 cursor-move text-slate-400" />
                      <span className="text-[9px] font-mono uppercase truncate max-w-[100px]">{item.category}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Pinned lock */}
                      <button 
                        onClick={(e) => togglePin(item.id, e)}
                        className={`p-1 rounded hover:bg-slate-800 cursor-pointer ${isLocked ? 'text-indigo-400' : 'text-slate-500'}`}
                        title={isLocked ? "Unlock Card" : "Lock Card Position"}
                      >
                        {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                      </button>

                      {/* Resize */}
                      <button 
                        onClick={(e) => handleResize(item.id, e)}
                        className="p-1 rounded text-slate-500 hover:text-slate-300 hover:bg-slate-800 cursor-pointer"
                        title="Toggle Size"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Trash */}
                      <button 
                        onClick={(e) => { e.stopPropagation(); onDeleteVisionItem(item.id); }}
                        className="p-1 rounded text-rose-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                        title="Delete Card"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* MAIN CANVAS BODY CONTENT */}
                  <div className={`flex-1 flex flex-col justify-center ${item.type === 'image' ? '' : 'pt-7'}`}>
                    {item.type === 'image' ? (
                      <div className="relative w-full h-full min-h-[140px] flex flex-col justify-end">
                        <img 
                          src={item.content} 
                          alt="Inspiration"
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover rounded-t-xl group-hover:brightness-90 transition"
                        />
                        <div className="relative z-10 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent p-3 mt-auto">
                          <span className="text-[10px] font-mono text-indigo-300 font-bold uppercase tracking-wider bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">
                            {item.category} GOAL
                          </span>
                        </div>
                      </div>
                    ) : item.type === 'quote' ? (
                      <div className="space-y-2">
                        <Quote className="w-6 h-6 text-indigo-500/40 shrink-0" />
                        <p className="text-sm font-semibold tracking-tight italic font-serif leading-relaxed">
                          {item.content}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <StickyNote className="w-5 h-5 text-amber-500/40 shrink-0" />
                        <p className="text-xs font-semibold leading-relaxed font-sans">
                          {item.content}
                        </p>
                      </div>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* ADD VISION ITEM MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-5 text-left">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4.5 h-4.5 text-indigo-400" />
                Add Vision Inspiration
              </h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <div className="flex gap-2 p-1 bg-slate-950 rounded-lg border border-slate-800">
              {(['sticky', 'quote', 'image'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => { setItemType(t); setContent(""); }}
                  className={`flex-1 py-1.5 rounded-md text-xs font-semibold capitalize transition ${
                    itemType === t ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <form onSubmit={handleAddItem} className="space-y-4">
              
              {itemType === 'image' ? (
                <div className="space-y-3">
                  <label className="text-xs font-mono text-slate-400 uppercase">Select Preset Motivation Assets</label>
                  <div className="grid grid-cols-2 gap-2">
                    {presets.map((p, idx) => (
                      <div 
                        key={idx}
                        onClick={() => setImageUrlPreset(p.url)}
                        className={`border rounded-lg overflow-hidden cursor-pointer p-1 transition ${
                          imageUrlPreset === p.url ? "border-indigo-500 bg-indigo-500/10" : "border-slate-800 hover:border-slate-700 bg-slate-950"
                        }`}
                      >
                        <img src={p.url} alt={p.name} className="w-full h-16 object-cover rounded" />
                        <span className="text-[9px] font-medium text-slate-300 block truncate mt-1 text-center">{p.name}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5 pt-2">
                    <label className="text-xs font-mono text-slate-400 uppercase">Or Paste Custom Image URL</label>
                    <input 
                      type="url"
                      placeholder="https://images.unsplash.com/photo-..."
                      value={imageUrlPreset}
                      onChange={e => setImageUrlPreset(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-0"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-400 uppercase">
                    {itemType === 'sticky' ? "Sticky Note Content" : "Inspirational Quote Content"}
                  </label>
                  <textarea 
                    rows={4}
                    required
                    placeholder={itemType === 'sticky' ? "e.g., Launch on Product Hunt and win #1 Product of the Day!" : '"Do or do not, there is no try." - Yoda'}
                    value={content}
                    onChange={e => setContent(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-0 resize-none font-sans"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">Category Section</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-0"
                >
                  <option value="startup">Startup & SaaS</option>
                  <option value="career">Career & Tech</option>
                  <option value="travel">Wanderlust</option>
                  <option value="fitness">Mind & Body</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-semibold py-2 px-4 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 px-4 rounded-lg cursor-pointer"
                >
                  Pin to Board
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
