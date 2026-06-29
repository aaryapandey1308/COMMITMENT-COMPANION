import React, { useState } from "react";
import { 
  CreditCard, 
  Plus, 
  Trash2, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Sparkles, 
  DollarSign,
  TrendingDown,
  Activity,
  Calendar,
  Split,
  ShieldCheck,
  RefreshCw,
  Layers,
  HelpCircle,
  HelpCircle as QuestionIcon,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Brain
} from "lucide-react";
import { Bill, Priority } from "../types";

interface BillsViewProps {
  bills: Bill[];
  onAddBill: (bill: Bill) => void;
  onUpdateBillStatus: (
    id: string,
    status: 'unpaid' | 'paid' | 'partially_paid' | 'postponed',
    extra?: {
      partiallyPaidAmount?: number;
      postponedDate?: string;
      isSplit?: boolean;
      splitDetails?: string;
    }
  ) => void;
  onDeleteBill: (id: string) => void;
}

const CATEGORIES = [
  { value: "🏠 Rent", label: "Rent / Housing" },
  { value: "⚡ Electricity", label: "Electricity" },
  { value: "💧 Water", label: "Water / Utilities" },
  { value: "📶 Internet", label: "Internet / Wifi" },
  { value: "📱 Mobile Recharge", label: "Mobile / Phone" },
  { value: "🎓 College Fees", label: "College / Tuition" },
  { value: "💳 Credit Card", label: "Credit Card / Debt" },
  { value: "🚗 Fuel", label: "Fuel / Transport" },
  { value: "🍽 Subscription", label: "Cloud Subscription" },
  { value: "🛒 Other", label: "Other Expenses" }
];

export default function BillsView({
  bills,
  onAddBill,
  onUpdateBillStatus,
  onDeleteBill
}: BillsViewProps) {
  // UI Control states
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedBillForAction, setSelectedBillForAction] = useState<Bill | null>(null);
  const [actionType, setActionType] = useState<'partial' | 'postpone' | 'split' | 'recovery' | null>(null);

  // Add Form Inputs
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [category, setCategory] = useState("🏠 Rent");
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringInterval, setRecurringInterval] = useState<'monthly' | 'weekly' | 'quarterly' | 'yearly' | 'once'>("once");
  const [paymentMethod, setPaymentMethod] = useState("Credit Card");
  const [notes, setNotes] = useState("");

  // Interactive Extra Modals inputs
  const [partialAmount, setPartialAmount] = useState("");
  const [newPostponedDate, setNewPostponedDate] = useState("");
  const [splitCount, setSplitCount] = useState("2");
  const [splitNames, setSplitNames] = useState("");

  // AI Interactive Consultant state
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAdviceResponse, setAiAdviceResponse] = useState<string | null>(null);
  const [isConsulting, setIsConsulting] = useState(false);

  // Handle addition
  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount || !dueDate) return;

    const parsedAmount = parseFloat(amount) || 0;
    
    // Proactive local AI recommendations generated based on parameters
    let aiRec = "Fully compliant. Ensure payment is settled on time.";
    let aiPrioDet = "Standard payment window.";

    if (parsedAmount > 1000) {
      aiRec = "Large outflow detected. Consider initiating a partial deposit or pre-slicing your focus sprints to accommodate the budget pressure.";
      aiPrioDet = "Critical financial constraint. Slipped rent timeline triggers severe focus penalty.";
    } else if (category === "🍽 Subscription" && parsedAmount > 50) {
      aiRec = "Redundant SaaS warning: Check usage logs for this subscription. We suggest downgrading or splitting costs.";
      aiPrioDet = "Optional business tier. Settle to secure hosting.";
    }

    const newBill: Bill = {
      id: `bill-${Date.now()}`,
      title,
      amount: parsedAmount,
      dueDate,
      priority,
      category,
      status: "unpaid",
      isRecurring,
      recurringInterval: isRecurring ? recurringInterval : "once",
      paymentMethod,
      notes: notes.trim() || undefined,
      aiRecommendation: aiRec,
      aiPriorityDetails: aiPrioDet
    };

    onAddBill(newBill);
    setShowAddForm(false);
    resetForm();
  };

  const resetForm = () => {
    setTitle("");
    setAmount("");
    setDueDate("");
    setPriority("medium");
    setCategory("🏠 Rent");
    setIsRecurring(false);
    setRecurringInterval("once");
    setPaymentMethod("Credit Card");
    setNotes("");
  };

  // Perform operational status changes
  const handleActionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBillForAction || !actionType) return;

    if (actionType === 'partial') {
      const pAmt = parseFloat(partialAmount) || 0;
      onUpdateBillStatus(selectedBillForAction.id, 'partially_paid', {
        partiallyPaidAmount: pAmt
      });
    } else if (actionType === 'postpone') {
      onUpdateBillStatus(selectedBillForAction.id, 'postponed', {
        postponedDate: newPostponedDate
      });
    } else if (actionType === 'split') {
      const count = parseInt(splitCount) || 2;
      const share = selectedBillForAction.amount / count;
      const details = `Split ${count} ways. Your share: $${share.toFixed(2)}. Roommates: ${splitNames || 'Unspecified'}`;
      onUpdateBillStatus(selectedBillForAction.id, 'unpaid', {
        isSplit: true,
        splitDetails: details
      });
    }

    // Reset action state
    setSelectedBillForAction(null);
    setActionType(null);
    setPartialAmount("");
    setNewPostponedDate("");
    setSplitCount("2");
    setSplitNames("");
  };

  // AI consultation
  const askAIConsultant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuestion.trim()) return;

    setIsConsulting(true);
    setAiAdviceResponse(null);

    setTimeout(() => {
      const questionLower = aiQuestion.toLowerCase();
      let response = "";

      if (questionLower.includes("rent") || questionLower.includes("housing")) {
        response = "👉 **Advisor Advice:** Your rent is due in 2 days. Rent represents 92% of your administrative outflows. We recommend completing the active 'Studiowork' sprint immediately, as our scheduling engines project high cognitive load next week. Do not split this payment.";
      } else if (questionLower.includes("reduce") || questionLower.includes("save") || questionLower.includes("subscription")) {
        const subTotal = bills.filter(b => b.category.includes("Subscription")).reduce((acc, b) => acc + b.amount, 0);
        response = `👉 **Advisor Advice:** You are spending $${subTotal.toFixed(2)} on SaaS/Cloud subscriptions. We suggest auditing the 'AWS Cloud Infrastructure' bill. Settle it automatically, but schedule a 15-minute maintenance block to prune idle EC2/Cloud Run staging services.`;
      } else if (questionLower.includes("split") || questionLower.includes("share")) {
        response = "👉 **Advisor Advice:** Splitting utilities (Electricity, Internet) with roommate groups is highly recommended. Use our 'Split Bill' utility on any card to divide the obligations into distinct ledger shares.";
      } else {
        response = "👉 **Advisor Advice:** Your current financial score is excellent. Ensure you log all upcoming life block events (like trips or tuition deadlines) in the Calendar view so we can pre-budget cash assets and focus hours.";
      }

      setAiAdviceResponse(response);
      setIsConsulting(false);
    }, 850);
  };

  // Timeline computation
  const today = new Date();
  const getTimelineDays = () => {
    const days = [];
    for (let i = -3; i <= 10; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      days.push(d);
    }
    return days;
  };

  const getDayStatus = (dateStr: string) => {
    const matched = bills.filter(b => {
      const targetDate = b.status === 'postponed' && b.postponedDate ? b.postponedDate : b.dueDate;
      return targetDate === dateStr;
    });

    if (matched.length === 0) return null;
    const hasUnpaid = matched.some(b => b.status === 'unpaid' || b.status === 'partially_paid');
    const hasOverdue = matched.some(b => {
      if (b.status === 'paid') return false;
      const targetDate = b.status === 'postponed' && b.postponedDate ? b.postponedDate : b.dueDate;
      return new Date(targetDate) < today;
    });

    if (hasOverdue) return { type: 'overdue', bills: matched };
    if (hasUnpaid) return { type: 'upcoming', bills: matched };
    return { type: 'paid', bills: matched };
  };

  // Metrics
  const unpaidBills = bills.filter(b => b.status !== 'paid');
  const paidBills = bills.filter(b => b.status === 'paid');
  
  const totalUnpaid = unpaidBills.reduce((acc, b) => {
    if (b.status === 'partially_paid' && b.partiallyPaidAmount) {
      return acc + (b.amount - b.partiallyPaidAmount);
    }
    return acc + b.amount;
  }, 0);

  const totalPaid = paidBills.reduce((acc, b) => acc + b.amount, 0);

  // Financial Health Score Calculation
  const calculateHealthScore = () => {
    if (bills.length === 0) return 100;
    
    let penalty = 0;
    bills.forEach(b => {
      const targetDate = b.status === 'postponed' && b.postponedDate ? b.postponedDate : b.dueDate;
      const isPastDue = new Date(targetDate) < today && b.status !== 'paid';
      
      if (isPastDue) {
        penalty += b.priority === 'high' ? 25 : b.priority === 'medium' ? 15 : 8;
      } else if (b.status === 'partially_paid') {
        penalty += 4;
      } else if (b.status === 'postponed') {
        penalty += 6;
      }
    });

    return Math.max(10, 100 - penalty);
  };

  const healthScore = calculateHealthScore();
  const getHealthLevel = (score: number) => {
    if (score >= 90) return { label: "Excellent", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" };
    if (score >= 70) return { label: "Stable", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" };
    return { label: "Disrupted", color: "text-rose-400 bg-rose-500/10 border-rose-500/20" };
  };
  const healthLevel = getHealthLevel(healthScore);

  return (
    <div id="bills-system-root" className="space-y-6">
      
      {/* HEADER SECTION */}
      <div id="bills-header" className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/40 pb-4">
        <div>
          <h2 id="bills-title" className="text-2xl font-bold tracking-tight text-white font-serif">Financial Obligations & Timelines</h2>
          <p id="bills-desc" className="text-xs text-slate-400 mt-1">
            Keep your administrative bills fully aligned. Overdue items trigger schedule adjustments and mandate cognitive focus sessions.
          </p>
        </div>
        <button
          id="btn-add-bill-modal"
          onClick={() => setShowAddForm(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2.5 px-4 rounded-xl flex items-center gap-1.5 shadow-md shadow-indigo-600/15 cursor-pointer self-start md:self-auto transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add Bill Obligation</span>
        </button>
      </div>

      {/* FINANCIAL HEALTH & AI SUMMARY PANELS */}
      <div id="bills-summary-dashboard" className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* HEALTH CARD */}
        <div id="card-financial-health" className="bg-slate-900/30 border border-slate-800/40 p-5 rounded-2xl flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest">Financial Health</span>
            <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${healthLevel.color}`}>
              {healthLevel.label}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-white font-mono">{healthScore}%</span>
            <span className="text-xs text-slate-500">Stability Score</span>
          </div>
          <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800/20">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                healthScore >= 90 ? 'bg-emerald-500' : healthScore >= 70 ? 'bg-amber-500' : 'bg-rose-500'
              }`}
              style={{ width: `${healthScore}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400 leading-normal">
            Calculated reactively based on overdue bills, postponed deadlines, and total administrative outflows. Keep above 85% to maintain schedule tranquility.
          </p>
        </div>

        {/* METRICS CARD */}
        <div id="card-financial-metrics" className="bg-slate-900/30 border border-slate-800/40 p-5 rounded-2xl grid grid-cols-2 gap-4">
          <div className="space-y-1 flex flex-col justify-center">
            <div className="flex items-center gap-1.5 text-slate-400 text-xs font-semibold">
              <DollarSign className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span>Unpaid Balance</span>
            </div>
            <p className="text-2xl font-bold font-mono text-white mt-1">${totalUnpaid.toFixed(2)}</p>
            <span className="text-[9px] text-slate-500 font-mono">{unpaidBills.length} pending obligations</span>
          </div>

          <div className="space-y-1 flex flex-col justify-center border-l border-slate-800/60 pl-4">
            <div className="flex items-center gap-1.5 text-slate-400 text-xs font-semibold">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Fully Settle</span>
            </div>
            <p className="text-2xl font-bold font-mono text-white mt-1">${totalPaid.toFixed(2)}</p>
            <span className="text-[9px] text-slate-500 font-mono">{paidBills.length} obligations paid</span>
          </div>
        </div>

        {/* AI CONSULTANT BLOCK */}
        <div id="card-ai-financial-coach" className="bg-slate-900/40 border border-indigo-950/40 p-5 rounded-2xl flex flex-col justify-between space-y-3.5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-200">AI Financial Consultant</h4>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[90px] pr-1">
            {aiAdviceResponse ? (
              <div className="text-[11px] text-indigo-300 leading-relaxed font-sans">
                {aiAdviceResponse}
              </div>
            ) : (
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Analyze payment stress, detect subscription clutter, or optimize split utilities with your personal scheduling assistant.
              </p>
            )}
          </div>

          <form onSubmit={askAIConsultant} className="flex gap-2">
            <input 
              type="text"
              placeholder="Ask about Rent, SaaS costs..."
              value={aiQuestion}
              onChange={e => setAiQuestion(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[11px] text-white focus:outline-none focus:border-indigo-500"
            />
            <button 
              type="submit"
              disabled={isConsulting}
              className="bg-indigo-600/90 hover:bg-indigo-500 text-white px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer shrink-0"
            >
              {isConsulting ? "..." : "Consult"}
            </button>
          </form>
        </div>

      </div>

      {/* MONTHLY OBLIGATION TIMELINE */}
      <div id="bills-monthly-timeline" className="bg-slate-900/20 border border-slate-800/40 p-5 rounded-2xl space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Calendar className="w-4.5 h-4.5 text-indigo-400" />
            <h3 className="text-xs font-bold font-mono text-slate-300 uppercase tracking-widest">
              Obligation Horizon Timeline
            </h3>
          </div>
          <div className="flex gap-3 text-[10px] text-slate-500 font-mono">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Paid</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> Upcoming</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500" /> Overdue</span>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="flex gap-2 min-w-max py-2">
            {getTimelineDays().map((d, index) => {
              const formattedDate = d.toISOString().split('T')[0];
              const isToday = formattedDate === today.toISOString().split('T')[0];
              const status = getDayStatus(formattedDate);
              const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
              const dateLabel = d.getDate();

              return (
                <div 
                  key={index}
                  className={`w-14 p-2.5 rounded-xl border flex flex-col items-center justify-center space-y-1 transition text-center shrink-0 ${
                    isToday 
                      ? 'border-indigo-500/50 bg-indigo-500/5 shadow-md shadow-indigo-600/5' 
                      : 'border-slate-800/40 bg-slate-900/10'
                  }`}
                >
                  <span className={`text-[9px] font-mono ${isToday ? 'text-indigo-400 font-bold' : 'text-slate-500'}`}>
                    {dayLabel}
                  </span>
                  <span className={`text-sm font-bold font-mono ${isToday ? 'text-indigo-300' : 'text-white'}`}>
                    {dateLabel}
                  </span>
                  
                  {/* Status Indicator Badge */}
                  {status ? (
                    <div 
                      title={`${status.bills.length} Obligation${status.bills.length > 1 ? 's' : ''}`}
                      className={`w-2.5 h-2.5 rounded-full ${
                        status.type === 'overdue' 
                          ? 'bg-rose-500 animate-pulse' 
                          : status.type === 'upcoming' 
                            ? 'bg-amber-500' 
                            : 'bg-emerald-500'
                      }`}
                    />
                  ) : (
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-800/20" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* MAIN LAYOUT: ACTIVE OBLIGATIONS & ARCHIVE */}
      <div id="bills-ledger-layout" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* ACTIVE BILLS LIST (LEFT 2 COLUMNS) */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest px-1">
            Active Accounts Payable
          </h3>

          <div id="bills-list-container" className="space-y-4">
            {unpaidBills.length === 0 ? (
              <div className="bg-slate-900/10 border border-dashed border-slate-800 p-8 rounded-xl text-center text-xs text-slate-500 italic">
                All bill commitments fully settled! Your financial timeline is clean.
              </div>
            ) : (
              unpaidBills.map((b) => {
                const targetDate = b.status === 'postponed' && b.postponedDate ? b.postponedDate : b.dueDate;
                const bDate = new Date(targetDate);
                const diffTime = bDate.getTime() - today.getTime();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                const isOverdue = bDate < today && b.status !== 'paid';
                const isImminent = diffDays >= 0 && diffDays <= 4 && b.status !== 'paid';

                return (
                  <div 
                    key={b.id} 
                    className={`bg-slate-900/30 border p-5 rounded-2xl space-y-4 transition hover:bg-slate-900/40 ${
                      isOverdue 
                        ? 'border-rose-500/40 bg-rose-500/5' 
                        : isImminent 
                          ? 'border-amber-500/30 bg-amber-500/5' 
                          : 'border-slate-800/50'
                    }`}
                  >
                    
                    <div className="flex items-start justify-between gap-4 flex-wrap sm:flex-nowrap">
                      <div className="flex gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                          <CreditCard className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-sm font-semibold text-white">{b.title}</h4>
                            <span className="text-[10px] font-mono bg-slate-950 border border-slate-800 text-indigo-400 px-2 py-0.2 rounded-md">
                              {b.category}
                            </span>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold uppercase ${
                              b.priority === 'high' 
                                ? 'text-rose-400 bg-rose-500/10 border border-rose-500/20' 
                                : b.priority === 'medium'
                                  ? 'text-amber-400 bg-amber-500/10 border border-amber-500/20'
                                  : 'text-sky-400 bg-sky-500/10 border border-sky-500/20'
                            }`}>
                              {b.priority}
                            </span>
                            {b.isRecurring && (
                              <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.2 rounded">
                                🔁 {b.recurringInterval}
                              </span>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono mt-1.5">
                            <span>Due: {targetDate}</span>
                            <span>•</span>
                            <span className={isOverdue ? 'text-rose-400 font-bold' : isImminent ? 'text-amber-400 font-bold' : ''}>
                              {isOverdue 
                                ? `Overdue by ${Math.abs(diffDays)} days` 
                                : diffDays === 0 
                                  ? 'Due Today' 
                                  : diffDays === 1 
                                    ? 'Due Tomorrow' 
                                    : `Due in ${diffDays} days`
                              }
                            </span>
                            <span>•</span>
                            <span>Method: {b.paymentMethod}</span>
                          </div>
                        </div>
                      </div>

                      {/* RIGHT PRICE & CORE STATUS CONTROLS */}
                      <div className="text-right shrink-0 w-full sm:w-auto flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-800/40">
                        <div>
                          <span className="text-lg font-bold text-white font-mono block">${b.amount.toFixed(2)}</span>
                          {b.status === 'partially_paid' && b.partiallyPaidAmount && (
                            <span className="text-[10px] font-mono text-indigo-400 block">
                              Paid: ${b.partiallyPaidAmount.toFixed(2)} (Bal: ${(b.amount - b.partiallyPaidAmount).toFixed(2)})
                            </span>
                          )}
                        </div>
                        <div className="flex gap-1.5 flex-wrap justify-end">
                          <button
                            onClick={() => onUpdateBillStatus(b.id, 'paid')}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] py-1 px-2.5 rounded-lg transition cursor-pointer"
                          >
                            Mark Paid
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Operational Details (Notes, splits, etc) */}
                    {(b.notes || b.isSplit || b.splitDetails || b.status === 'postponed') && (
                      <div className="bg-slate-950/60 border border-slate-800/40 p-3 rounded-xl space-y-1.5 text-[11px] text-slate-400">
                        {b.notes && (
                          <p className="font-sans leading-normal">
                            <span className="font-mono text-slate-500">Notes:</span> {b.notes}
                          </p>
                        )}
                        {b.isSplit && b.splitDetails && (
                          <div className="flex items-center gap-1.5 text-indigo-300 font-mono">
                            <Split className="w-3.5 h-3.5 shrink-0 text-indigo-400" />
                            <span>{b.splitDetails}</span>
                          </div>
                        )}
                        {b.status === 'postponed' && (
                          <p className="text-amber-300/90 font-mono">
                            ⚠️ Postponed from original deadline. New date: {b.postponedDate}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Proactive AI Risk Insights */}
                    {(isOverdue || isImminent) && (
                      <div className={`p-3 rounded-xl flex gap-2.5 items-start text-[11px] border ${
                        isOverdue 
                          ? 'bg-rose-950/20 border-rose-900/30 text-rose-300' 
                          : 'bg-amber-950/20 border-amber-900/30 text-amber-300'
                      }`}>
                        <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${isOverdue ? 'text-rose-400' : 'text-amber-400'}`} />
                        <div className="space-y-1">
                          <p className="leading-relaxed">
                            <b>AI Risk Evaluation:</b> {b.aiRecommendation || "Obligation approaching due date. Settle to retain timeline peace."}
                          </p>
                          {b.aiPriorityDetails && (
                            <p className="opacity-80 font-mono text-[10px] leading-relaxed">
                              {b.aiPriorityDetails}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* MULTI-ACTION ROW CONTROLS */}
                    <div className="flex gap-2 border-t border-slate-800/40 pt-3 justify-between items-center text-[11px]">
                      <span className="text-[10px] font-mono text-slate-500">
                        ID: {b.id}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedBillForAction(b);
                            setActionType('partial');
                          }}
                          className="text-slate-400 hover:text-white bg-slate-800/40 hover:bg-slate-800 py-1 px-2.5 rounded-md transition cursor-pointer flex items-center gap-1"
                        >
                          <TrendingDown className="w-3 h-3 text-indigo-400" />
                          <span>Partial</span>
                        </button>
                        <button
                          onClick={() => {
                            setSelectedBillForAction(b);
                            setActionType('postpone');
                          }}
                          className="text-slate-400 hover:text-white bg-slate-800/40 hover:bg-slate-800 py-1 px-2.5 rounded-md transition cursor-pointer flex items-center gap-1"
                        >
                          <Calendar className="w-3 h-3 text-amber-400" />
                          <span>Postpone</span>
                        </button>
                        <button
                          onClick={() => {
                            setSelectedBillForAction(b);
                            setActionType('split');
                          }}
                          className="text-slate-400 hover:text-white bg-slate-800/40 hover:bg-slate-800 py-1 px-2.5 rounded-md transition cursor-pointer flex items-center gap-1"
                        >
                          <Split className="w-3 h-3 text-sky-400" />
                          <span>Split</span>
                        </button>
                        <button
                          onClick={() => {
                            setSelectedBillForAction(b);
                            setActionType('recovery');
                          }}
                          className="text-indigo-400 hover:text-indigo-300 bg-indigo-950/20 hover:bg-indigo-950/40 py-1 px-2.5 rounded-md transition cursor-pointer flex items-center gap-1 border border-indigo-900/30"
                        >
                          <Brain className="w-3 h-3 text-indigo-400 animate-pulse" />
                          <span>Rescue</span>
                        </button>
                        <button
                          onClick={() => onDeleteBill(b.id)}
                          title="Delete Obligation Ledger"
                          className="text-slate-500 hover:text-rose-400 py-1 px-2 rounded-md cursor-pointer transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                  </div>
                );
              })
            )}

            {/* SETTLED LEDGERS ARCHIVE PANEL */}
            {paidBills.length > 0 && (
              <div id="bills-archive" className="pt-4 space-y-2.5">
                <h4 className="text-xs font-bold font-mono text-slate-500 uppercase tracking-widest px-1">
                  Settled Ledgers ({paidBills.length})
                </h4>

                <div className="space-y-2 opacity-70">
                  {paidBills.map((b) => (
                    <div key={b.id} className="bg-slate-900/10 border border-slate-800/40 p-4 rounded-xl flex items-center justify-between text-xs text-slate-400 hover:opacity-100 transition">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                          <ShieldCheck className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-semibold text-slate-300 block">{b.title}</span>
                          <span className="text-[10px] font-mono text-slate-500">Paid on timeline via {b.paymentMethod}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-emerald-400">+${b.amount.toFixed(2)}</span>
                        <button
                          onClick={() => onDeleteBill(b.id)}
                          className="text-slate-600 hover:text-rose-400 transition cursor-pointer p-1"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>

        {/* SIDEBAR: ADVICE & HISTORIC BARRIERS */}
        <div id="bills-sidebar-advisories" className="space-y-5">
          
          <div className="bg-slate-900/30 border border-slate-800/50 p-5 rounded-2xl space-y-4">
            <div className="flex gap-2 text-indigo-400 items-center">
              <Sparkles className="w-4.5 h-4.5" />
              <h4 className="text-xs font-bold font-mono uppercase tracking-wider">AI Recovery Planning rules</h4>
            </div>

            <div className="text-[11px] text-slate-300 leading-relaxed space-y-2">
              <p>
                <b>Rent / Tuition Obligations:</b> Classified as Critical Barrier Tier. Failure to settle Rent/Housing within due dates results in severe timeline pressure score penalties and triggers mandatory calendar recovery blocking.
              </p>
              <p>
                <b>SaaS & Utilities:</b> Utility obligations (Internet, Electricity) due within 4 days automatically lock focus-session scheduling weights so you pay early.
              </p>
            </div>
          </div>

          <div className="bg-slate-900/30 border border-slate-800/50 p-5 rounded-2xl space-y-4">
            <div className="flex gap-2 text-indigo-400 items-center">
              <Activity className="w-4.5 h-4.5 text-indigo-400" />
              <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-300">Financial Stress Forecast</h4>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center border-b border-slate-800/40 pb-2">
                <span className="text-[11px] text-slate-400 font-sans">Timeline Congestion Risk</span>
                <span className="text-[11px] text-emerald-400 font-mono font-bold">Low</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-800/40 pb-2">
                <span className="text-[11px] text-slate-400 font-sans">AWS demo uptime protection</span>
                <span className="text-[11px] text-indigo-400 font-mono font-bold">Secured</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[11px] text-slate-400 font-sans">Active Cashflow Balance</span>
                <span className="text-[11px] text-slate-300 font-mono font-bold font-mono">Good</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* ADD BILL FORM MODAL */}
      {showAddForm && (
        <div id="add-bill-modal-overlay" className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div id="add-bill-modal-content" className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-5 text-left max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <CreditCard className="w-4.5 h-4.5 text-indigo-400" />
                Register Bill Obligation Ledger
              </h3>
              <button 
                onClick={() => setShowAddForm(false)}
                className="text-slate-400 hover:text-white font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAdd} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">Obligation Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g., Google Cloud Server, Rent, Tuition, Internet"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-400 uppercase">Obligation Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-400 uppercase">Priority Rating</label>
                  <select
                    value={priority}
                    onChange={e => setPriority(e.target.value as Priority)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="low">Low Priority (Optional subscription)</option>
                    <option value="medium">Medium Priority (Utilities/Hosting)</option>
                    <option value="high">High Priority (Rent/Housing/Tuition)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-400 uppercase">Amount ($)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    required
                    placeholder="120.00"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-400 uppercase">Payment Due Date</label>
                  <input 
                    type="date" 
                    required
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-400 uppercase">Preferred Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={e => setPaymentMethod(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Credit Card">Credit Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="PayPal">PayPal</option>
                    <option value="Direct Debit">Direct Debit</option>
                    <option value="Cash">Cash</option>
                    <option value="Other">Other Method</option>
                  </select>
                </div>

                <div className="space-y-3 pt-4 flex flex-col justify-center">
                  <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                    <input 
                      type="checkbox"
                      checked={isRecurring}
                      onChange={e => setIsRecurring(e.target.checked)}
                      className="w-4.5 h-4.5 rounded border-slate-800 bg-slate-950 text-indigo-600 focus:ring-0"
                    />
                    <span>Is Recurring Subscription</span>
                  </label>
                </div>
              </div>

              {isRecurring && (
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-400 uppercase">Recurrence Interval</label>
                  <select
                    value={recurringInterval}
                    onChange={e => setRecurringInterval(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">Additional Notes & Covenants (Optional)</label>
                <textarea 
                  placeholder="Insert payment notes, auto-debit accounts, or roommate split agreements..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-semibold py-2 px-4 rounded-xl cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 px-5 rounded-xl cursor-pointer transition"
                >
                  Register Obligation
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* OPERATIONS INTERACTIVE MODALS */}
      {selectedBillForAction && actionType && (
        <div id="action-modal-overlay" className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div id="action-modal-content" className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-4 text-left">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                {actionType === 'partial' && <TrendingDown className="w-4.5 h-4.5 text-indigo-400" />}
                {actionType === 'postpone' && <Calendar className="w-4.5 h-4.5 text-amber-400" />}
                {actionType === 'split' && <Split className="w-4.5 h-4.5 text-sky-400" />}
                {actionType === 'recovery' && <Brain className="w-4.5 h-4.5 text-indigo-400" />}
                <span className="capitalize">{actionType} Payment Operation</span>
              </h3>
              <button 
                onClick={() => {
                  setSelectedBillForAction(null);
                  setActionType(null);
                }}
                className="text-slate-400 hover:text-white font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* PARTIAL PAYMENT MODULE */}
            {actionType === 'partial' && (
              <form onSubmit={handleActionSubmit} className="space-y-4">
                <p className="text-xs text-slate-400">
                  Register a partial payment amount for <b>{selectedBillForAction.title}</b> (Total amount: ${selectedBillForAction.amount.toFixed(2)}).
                </p>
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-400 uppercase">Paid Amount ($)</label>
                  <input 
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 50.00"
                    value={partialAmount}
                    onChange={e => setPartialAmount(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button 
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 px-4 rounded-xl cursor-pointer"
                  >
                    Confirm Partial Payment
                  </button>
                </div>
              </form>
            )}

            {/* POSTPONE PAYMENT MODULE */}
            {actionType === 'postpone' && (
              <form onSubmit={handleActionSubmit} className="space-y-4">
                <p className="text-xs text-slate-400">
                  Reschedule <b>{selectedBillForAction.title}</b>. The AI will reconstruct stress indexes to align with your new postpone date.
                </p>
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-400 uppercase">New Postponed Date</label>
                  <input 
                    type="date"
                    required
                    value={newPostponedDate}
                    onChange={e => setNewPostponedDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button 
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 px-4 rounded-xl cursor-pointer"
                  >
                    Confirm Reschedule
                  </button>
                </div>
              </form>
            )}

            {/* SPLIT BILL MODULE */}
            {actionType === 'split' && (
              <form onSubmit={handleActionSubmit} className="space-y-4">
                <p className="text-xs text-slate-400">
                  Configure roommate / client splits for <b>{selectedBillForAction.title}</b> (${selectedBillForAction.amount.toFixed(2)}).
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-slate-400 uppercase">Split Count (Persons)</label>
                    <input 
                      type="number"
                      min="2"
                      required
                      value={splitCount}
                      onChange={e => setSplitCount(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-slate-400 uppercase">Roommate Names</label>
                    <input 
                      type="text"
                      placeholder="e.g. John, Sarah"
                      value={splitNames}
                      onChange={e => setSplitNames(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>
                <p className="text-[10px] text-slate-500">
                  This records split details on your ledger card and computes your dynamic share.
                </p>
                <div className="flex justify-end gap-3 pt-2">
                  <button 
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 px-4 rounded-xl cursor-pointer"
                  >
                    Confirm Split Details
                  </button>
                </div>
              </form>
            )}

            {/* DYNAMIC FINANCIAL RECOVERY RESCUE */}
            {actionType === 'recovery' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-400">
                  AI generated tactical financial recovery suggestion for <b>{selectedBillForAction.title}</b>:
                </p>
                <div className="bg-indigo-950/25 border border-indigo-900/30 p-4 rounded-xl text-xs text-slate-300 leading-relaxed font-sans space-y-2">
                  <div className="flex items-center gap-1.5 text-indigo-400 font-bold font-mono text-[10px] uppercase">
                    <Brain className="w-3.5 h-3.5" />
                    <span>Gemini Rescue Algorithm</span>
                  </div>
                  <p>
                    <b>Outflow Risk:</b> Slipped obligation represents a total budget impact of ${selectedBillForAction.amount.toFixed(2)}. 
                  </p>
                  <p>
                    <b>Immediate Rescue Actions:</b>
                    <br />
                    1. Navigate to the **Active Commitments** board and schedule an intensive 45-minute focus session on your highest-paying client task.
                    <br />
                    2. Mark this bill partially paid ($15-$20) or split it to defer cash pressures while finishing staging code.
                  </p>
                </div>
                <div className="flex justify-end pt-2">
                  <button 
                    onClick={() => {
                      setSelectedBillForAction(null);
                      setActionType(null);
                    }}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 px-4 rounded-xl cursor-pointer"
                  >
                    Acknowledge Suggestions
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
