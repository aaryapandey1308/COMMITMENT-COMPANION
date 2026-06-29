import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialize Gemini client to prevent crash if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return aiClient;
}

// Check if Gemini is available
app.get("/api/health", (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";
  res.json({
    status: "ok",
    aiAvailable: hasKey,
    time: new Date().toISOString()
  });
});

// 1. Commitment Reality Check Endpoint
app.post("/api/commitment/reality-check", async (req, res) => {
  const { commitment, otherCommitments = [], lifeEvents = [] } = req.body;

  if (!commitment || !commitment.title) {
    return res.status(400).json({ error: "Commitment details are required." });
  }

  const client = getGeminiClient();

  if (!client) {
    // Graceful high-quality fallback generator
    console.warn("Gemini API key not configured or invalid. Generating mock reality check...");
    const confidence = commitment.priority === 'high' ? 75 : 88;
    const isRealistic = commitment.deadline ? new Date(commitment.deadline) > new Date() : true;
    
    const dlDate = commitment.deadline ? new Date(commitment.deadline) : new Date();
    const aiDl = new Date(dlDate.getTime() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const emerDl = new Date(dlDate.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    return res.json({
      realityCheck: `This plan to finish "${commitment.title}" looks promising but requires structured time-blocking. Because of its ${commitment.priority} priority, starting immediately will prevent the usual last-minute scramble.`,
      aiDeadline: aiDl,
      emergencyDeadline: emerDl,
      dailyWorkPlan: `Allocate 1-2 hours daily. Break the tasks into three major focus sprints, avoiding multitasking.`,
      completionConfidence: confidence,
      riskAnalysis: `Risk is relatively low unless unexpected life events occur. Ensure to block calendar slots around the final 48 hours.`,
      isRealistic: isRealistic,
      realisticReason: isRealistic ? "You have allowed sufficient time before the deadline." : "The deadline is in the past or too immediate.",
      milestones: [
        { title: "Define Core Architecture & Scope", effort: "2 hours", deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], completed: false },
        { title: "Core Implementation & Testing", effort: "6 hours", deadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], completed: false },
        { title: "Final Polish & Review", effort: "2 hours", deadline: commitment.deadline || new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], completed: false }
      ]
    });
  }

  try {
    const prompt = `
      Analyze the feasibility of this proposed commitment:
      Title: "${commitment.title}"
      Description: "${commitment.description || 'No description'}"
      Estimated Effort: "${commitment.estimatedEffort || 'Unspecified'}"
      Deadline: "${commitment.deadline || 'No deadline'}"
      Priority: "${commitment.priority}"
      Goal: "${commitment.goal || 'No goal specified'}"

      Existing schedule context:
      - Other Commitments: ${JSON.stringify(otherCommitments.map((c: any) => ({ title: c.title, deadline: c.deadline, status: c.status })))}
      - Life Events in calendar: ${JSON.stringify(lifeEvents.map((e: any) => ({ title: e.title, date: e.date, type: e.type, duration: e.durationDays })))}

      Evaluate the commitment realistically.
      Generate a responsive "Reality Check" and break it down into 2 to 3 practical, action-oriented Milestones. 
      Recommend an "AI Deadline" (which is slightly earlier, to act as a buffer) and an "Emergency Deadline" (the absolute drop-dead date with mitigation).
      Respond with a JSON object matching the requested schema.
    `;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            realityCheck: { type: Type.STRING, description: "Honest, constructive critique of the commitment's feasibility." },
            aiDeadline: { type: Type.STRING, description: "Optimized earlier buffer deadline date in YYYY-MM-DD format." },
            emergencyDeadline: { type: Type.STRING, description: "Hard cutoff date in YYYY-MM-DD format including safety buffer." },
            dailyWorkPlan: { type: Type.STRING, description: "A one-sentence description of the suggested daily commitment." },
            completionConfidence: { type: Type.INTEGER, description: "Confidence percentage (0-100) that user will complete this on time." },
            riskAnalysis: { type: Type.STRING, description: "Specific risks (e.g. conflicts with life events, too high effort)." },
            isRealistic: { type: Type.BOOLEAN, description: "Whether this commitment can be realistically accomplished." },
            realisticReason: { type: Type.STRING, description: "Why or why not this is realistic." },
            milestones: {
              type: Type.ARRAY,
              description: "2 to 4 milestones with YYYY-MM-DD deadlines.",
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Short title of the milestone" },
                  effort: { type: Type.STRING, description: "Estimated effort (e.g., '3 hours')" },
                  deadline: { type: Type.STRING, description: "Milestone deadline in YYYY-MM-DD format" }
                },
                required: ["title", "effort", "deadline"]
              }
            }
          },
          required: [
            "realityCheck", "aiDeadline", "emergencyDeadline", "dailyWorkPlan", 
            "completionConfidence", "riskAnalysis", "isRealistic", "realisticReason", "milestones"
          ]
        }
      }
    });

    const data = JSON.parse(response.text.trim());
    return res.json(data);
  } catch (error: any) {
    console.error("Gemini Reality Check failed:", error);
    return res.status(500).json({ error: "Could not evaluate reality check: " + error.message });
  }
});

// 2. Schedule Health & AI Recovery Engine Endpoint
app.post("/api/recovery/evaluate", async (req, res) => {
  const { commitments = [], lifeEvents = [], bills = [], focusSessions = [] } = req.body;
  const client = getGeminiClient();

  // Create mock / simple evaluation logic if Gemini is offline
  if (!client) {
    console.warn("Gemini API key not configured or invalid. Performing mock recovery evaluation...");
    
    // Simple rule-based engine to make fallbacks feel very intelligent!
    let health = 95;
    const reasons: string[] = [];
    let riskLevel: 'Low' | 'Medium' | 'High' = 'Low';
    
    const todayStr = new Date().toISOString().split('T')[0];
    const today = new Date();

    // 1. Missed milestones
    let missedCount = 0;
    commitments.forEach((c: any) => {
      if (c.status !== 'completed' && c.milestones) {
        c.milestones.forEach((m: any) => {
          if (!m.completed && new Date(m.deadline) < today) {
            missedCount++;
          }
        });
      }
    });
    if (missedCount > 0) {
      health -= missedCount * 12;
      reasons.push(`${missedCount} milestone${missedCount > 1 ? 's' : ''} currently overdue.`);
    }

    // 2. Overdue commitments
    let overdueCount = 0;
    commitments.forEach((c: any) => {
      if (c.status !== 'completed' && c.deadline && new Date(c.deadline) < today) {
        overdueCount++;
      }
    });
    if (overdueCount > 0) {
      health -= overdueCount * 20;
      reasons.push(`${overdueCount} primary commitment${overdueCount > 1 ? 's' : ''} past their deadlines.`);
    }

    // 3. Imminent Life Events
    lifeEvents.forEach((e: any) => {
      const eDate = new Date(e.date);
      const diffTime = eDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays >= 0 && diffDays <= 2) {
        health -= 10;
        reasons.push(`Upcoming "${e.title}" (${e.type}) in ${diffDays === 0 ? 'today' : diffDays === 1 ? 'tomorrow' : '2 days'}.`);
      }
    });

    // 4. Imminent Bills
    bills.forEach((b: any) => {
      if (b.status === 'unpaid') {
        const bDate = new Date(b.dueDate);
        const diffTime = bDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays >= 0 && diffDays <= 4) {
          health -= 8;
          reasons.push(`Bill "${b.title}" ($${b.amount}) due in ${diffDays} days.`);
        }
      }
    });

    // 5. Skipped focus sessions
    const skippedSessions = focusSessions.filter((s: any) => s.status === 'abandoned').length;
    if (skippedSessions > 0) {
      health -= skippedSessions * 5;
      reasons.push(`${skippedSessions} focus session${skippedSessions > 1 ? 's' : ''} abandoned.`);
    }

    health = Math.max(15, Math.min(100, health));
    
    if (health < 60) {
      riskLevel = 'High';
    } else if (health < 85) {
      riskLevel = 'Medium';
    }

    if (reasons.length === 0) {
      reasons.push("All commitments on track. Milestones fully completed.");
    }

    const highImpact = commitments.find((c: any) => c.status !== 'completed' && c.priority === 'high')?.title || 
                       commitments.find((c: any) => c.status !== 'completed')?.title || 
                       "Set up your first high-priority commitment";

    const aiStatus = health >= 90 ? "Your schedule is healthy. AI is monitoring for conflicts." :
                     health >= 70 ? "AI has detected mild schedule friction. Minor adjustments made." :
                     "CRITICAL SHIELD ENGAGED: AI has drafted an emergency recovery plan to rescue your deadlines.";

    const intervention = health >= 90 ? "None needed. Schedule aligned with focus capacity." :
                         `Buffered schedule around conflicts, suggesting a dedicated recovery focus block for ${highImpact}.`;

    const mockPlan = health < 90 ? {
      whyBehind: "You have accumulated overdue milestones combined with impending schedule interruptions (life events/bills).",
      whatCausedIt: "Slight underestimation of initial milestones or focus fragmentation.",
      timeLostHours: Math.round((100 - health) * 0.3),
      reprioritizedTasks: commitments.filter((c: any) => c.status !== 'completed').map((c: any, index: number) => ({
        title: c.title,
        action: index === 0 ? "Fast-track immediate focus sprint today" : "Defer supporting milestones to weekend"
      })),
      postponedTasks: commitments.filter((c: any) => c.status !== 'completed' && c.priority === 'low').map((c: any) => ({
        title: c.title,
        originalDate: c.deadline,
        newDate: new Date(new Date(c.deadline).getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      })),
      timeline: [
        { date: "Today", focusTask: `Launch a Recovery Session for "${highImpact}"`, notes: "Eliminate external distractions. Aim for at least 45 minutes of deep focus." },
        { date: "Tomorrow", focusTask: "Settle critical obligations", notes: "Wrap up outstanding small items before life events interfere." }
      ],
      recoveryScore: Math.round(health * 1.2),
      confidence: Math.round(health + (100 - health) * 0.5)
    } : null;

    return res.json({
      scheduleHealth: health,
      riskLevel,
      reasons,
      recoveryProbability: Math.min(99, Math.round(health + 15)),
      highestImpactTask: highImpact,
      aiStatus,
      latestIntervention: intervention,
      plan: mockPlan,
      lastUpdated: new Date().toISOString()
    });
  }

  try {
    const todayStr = new Date().toISOString();
    const prompt = `
      Perform an automated Schedule Health and Recovery analysis on the user's current productivity state.
      
      Current Date: ${todayStr}

      User Data:
      - Commitments: ${JSON.stringify(commitments.map((c: any) => ({
          id: c.id,
          title: c.title,
          deadline: c.deadline,
          status: c.status,
          priority: c.priority,
          milestones: c.milestones || []
        })))}
      - Life Events: ${JSON.stringify(lifeEvents)}
      - Bills: ${JSON.stringify(bills)}
      - Focus Sessions: ${JSON.stringify(focusSessions)}

      Perform these checks strictly:
      1. Deadlines past due with status pending/in_progress.
      2. Milestones overdue (deadline in past, completed is false).
      3. Life events occurring soon that block work hours (e.g., birthday tomorrow, vacation starting).
      4. Bills coming due that require attention.
      5. Abandoned focus sessions indicating focus decay.

      Calculate the overall "Schedule Health" (0 to 100). If everything is complete or on-time, it should be 90-100. If milestones or deadlines are missed, it should degrade significantly.
      Formulate a risk rating (Low, Medium, High).
      Provide clear reasons (e.g. "Missed milestone for XYZ", "Upcoming trip to Bali on Monday").
      
      If Health < 90, build a structured "Recovery Plan" inside the JSON response. If Health >= 90, set the "plan" key to null.
      The Recovery Plan must outline why they are behind, what tasks are reprioritized (e.g. telling them which task to focus on, what to defer), which low-priority tasks to postpone, and a day-by-day Recovery Timeline.
      
      Respond with a JSON object matching the requested schema.
    `;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scheduleHealth: { type: Type.INTEGER, description: "Calculated schedule health score (0-100)." },
            riskLevel: { type: Type.STRING, description: "Risk rating: 'Low', 'Medium', or 'High'." },
            reasons: { type: Type.ARRAY, description: "Bullet points detailing why the schedule is at risk.", items: { type: Type.STRING } },
            recoveryProbability: { type: Type.INTEGER, description: "Calculated probability of successful recovery (0-100)." },
            highestImpactTask: { type: Type.STRING, description: "The single, highest impact commitment title they must work on today." },
            aiStatus: { type: Type.STRING, description: "An intelligent, supportive, system status line." },
            latestIntervention: { type: Type.STRING, description: "The exact intervention adjustment the AI made." },
            plan: {
              type: Type.OBJECT,
              description: "Structured recovery plan. Return null if scheduleHealth is 90+.",
              nullable: true,
              properties: {
                whyBehind: { type: Type.STRING, description: "Analysis of what caused the schedule degradation." },
                whatCausedIt: { type: Type.STRING, description: "The root cause of delay." },
                timeLostHours: { type: Type.INTEGER, description: "Estimated productivity hours lost." },
                reprioritizedTasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING, description: "Task/Commitment Title" },
                      action: { type: Type.STRING, description: "What action to take (e.g. 'Fast-track', 'Combine with Focus session')" }
                    },
                    required: ["title", "action"]
                  }
                },
                postponedTasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING, description: "Task Title" },
                      originalDate: { type: Type.STRING, description: "Original deadline YYYY-MM-DD" },
                      newDate: { type: Type.STRING, description: "Postponed deadline YYYY-MM-DD" }
                    },
                    required: ["title", "originalDate", "newDate"]
                  }
                },
                timeline: {
                  type: Type.ARRAY,
                  description: "Recovery timeline actions.",
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      date: { type: Type.STRING, description: "Date or relative day (e.g. 'Today', 'Tomorrow', 'June 28')" },
                      focusTask: { type: Type.STRING, description: "Action item / focus task" },
                      notes: { type: Type.STRING, description: "Supportive instruction or details" }
                    },
                    required: ["date", "focusTask", "notes"]
                  }
                },
                recoveryScore: { type: Type.INTEGER, description: "Projected recovery score after executing plan." },
                confidence: { type: Type.INTEGER, description: "Confidence rating of the recovery plan (0-100)." }
              },
              required: ["whyBehind", "whatCausedIt", "timeLostHours", "reprioritizedTasks", "postponedTasks", "timeline", "recoveryScore", "confidence"]
            }
          },
          required: ["scheduleHealth", "riskLevel", "reasons", "recoveryProbability", "highestImpactTask", "aiStatus", "latestIntervention"]
        }
      }
    });

    const data = JSON.parse(response.text.trim());
    data.lastUpdated = new Date().toISOString();
    return res.json(data);
  } catch (error: any) {
    console.error("Gemini Recovery evaluation failed:", error);
    return res.status(500).json({ error: "Could not evaluate schedule: " + error.message });
  }
});

// 3. Accountability Coach Chat Endpoint
app.post("/api/coach/chat", async (req, res) => {
  const { messages = [], systemContext } = req.body;
  const client = getGeminiClient();

  if (!client) {
    // Graceful high-quality fallback responder
    console.warn("Gemini API key not configured or invalid. Generating mock coach chat response...");
    const lastUserMessage = messages[messages.length - 1]?.content || "Hello";
    
    // Simple custom responses based on key keywords
    let responseText = `I am reviewing your commitment workspace. I see your active goals and scheduled life events. Since your priorities are set, I want you to remember that real progress is built on standard execution, not sudden surges of motivation. Keep your focus distraction-free.`;
    
    if (systemContext) {
      const pendingCount = systemContext.commitments?.filter((c: any) => c.status !== 'completed').length || 0;
      const missedCount = systemContext.commitments?.filter((c: any) => {
        return c.status !== 'completed' && c.milestones?.some((m: any) => !m.completed && new Date(m.deadline) < new Date());
      }).length || 0;
      const soonBills = systemContext.bills?.filter((b: any) => b.status === 'unpaid').length || 0;

      if (missedCount > 0) {
        responseText = `Let's skip the small talk. I've scanned your workspace and you currently have **${missedCount} commitment milestone(s) slipping**. With multiple items falling behind, your Schedule Health is suffering. 

My advice: stop trying to do everything today. Identify your **Highest Impact Task** right now, eliminate all secondary tabs, and trigger a **Recovery Focus Session** for at least 30 minutes. Let's rebuild that momentum. What's holding you back from starting that session right now?`;
      } else if (pendingCount > 0) {
        responseText = `I'm looking at your **${pendingCount} pending commitment(s)**. Your timeline is clean, but let's make sure it stays that way. I notice you've got everything organized. 

To keep your momentum, I suggest launching a **Focus Session** today. It's the micro-steps that safeguard your schedule before any crisis starts. Let me know if you want me to help you refine your daily work plan for any specific commitment.`;
      }
    }

    if (lastUserMessage.toLowerCase().includes("help") || lastUserMessage.toLowerCase().includes("recovery")) {
      responseText = `I've prepared a custom schedule rescue strategy for you. The Recovery Engine shows exactly how we can reorganize your deadlines around any upcoming calendar blocks. 

The priority right now is securing the immediate milestones. Don't worry about next week—let's handle today. Launch a distraction-free focus block, and let the AI buffer your low-priority obligations. Are you ready to initiate the session?`;
    }

    return res.json({
      id: Math.random().toString(36).substr(2, 9),
      sender: "coach",
      content: responseText,
      timestamp: new Date().toISOString()
    });
  }

  try {
    // Format context for coach
    const formattedContext = `
      Current system status:
      - Commitments: ${JSON.stringify(systemContext.commitments?.map((c: any) => ({ title: c.title, deadline: c.deadline, status: c.status, priority: c.priority, milestones: c.milestones || [] })))}
      - Life Events: ${JSON.stringify(systemContext.lifeEvents)}
      - Bills: ${JSON.stringify(systemContext.bills)}
      - Focus Sessions: ${JSON.stringify(systemContext.focusSessions)}
      - Schedule Health Score: ${systemContext.recoveryStatus?.scheduleHealth ?? 'Unknown'}%
      - Risk Level: ${systemContext.recoveryStatus?.riskLevel ?? 'Unknown'}
      - Latest Intervention: ${systemContext.recoveryStatus?.latestIntervention ?? 'None'}
    `;

    const chatMessages = messages.map((m: any) => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }]
    }));

    // Start Chat
    const chat = client.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: `
          You are the Commitment Companion Accountability Coach, an intelligent, objective, tough-love but deeply supportive schedule mentor.
          Your core role is to detect failure patterns, suggest corrective interventions, and help the user navigate schedule overload.
          
          Guidelines:
          - DO NOT sound like a standard generic AI chatbot. Be assertive, perceptive, direct, and supportive.
          - Incorporate exact details of their commitments, deadlines, skipped focus blocks, and life events into your feedback.
          - Never say "What should the user do?". Instead say "What can the AI do for you before you fail?" or "Here is the plan we are executing."
          - Keep response lengths short, scannable, and extremely impactful (2 to 3 paragraphs max). Use markdown formatting (bolding, lists) to emphasize core advice.
          - Refer to the user's current Schedule Health Score and Risk Level. Challenge them if they are skipping focus sessions, or praise them when they finish a high-impact task.
          
          Context about user's workspace:
          ${formattedContext}
        `
      }
    });

    // We can send the last user message to the chat
    const lastUserMsg = messages[messages.length - 1]?.content || "Evaluate my current schedule.";
    
    const response = await chat.sendMessage({ message: lastUserMsg });
    
    return res.json({
      id: Math.random().toString(36).substr(2, 9),
      sender: "coach",
      content: response.text,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error("Gemini Coach Chat failed:", error);
    return res.status(500).json({ error: "Could not fetch coach feedback: " + error.message });
  }
});

// Serve static assets in production, and delegate to Vite in dev
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    // We'll import Vite dynamically to make sure esbuild doesn't get confused when bundling
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
}

setupVite().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Commitment Companion Server running on http://localhost:${PORT}`);
  });
});
