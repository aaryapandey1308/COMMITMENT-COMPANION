import { Commitment, LifeEvent, Bill, FocusSession, AIAnalysis, RecoveryReport, CoachMessage } from "../types";

export async function evaluateSchedule(
  commitments: Commitment[],
  lifeEvents: LifeEvent[],
  bills: Bill[],
  focusSessions: FocusSession[]
): Promise<RecoveryReport> {
  try {
    const response = await fetch("/api/recovery/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ commitments, lifeEvents, bills, focusSessions }),
    });
    if (!response.ok) {
      throw new Error(`Server returned code ${response.status}`);
    }
    return await response.json();
  } catch (err) {
    console.error("API evaluateSchedule failed, returning offline simulation:", err);
    throw err;
  }
}

export async function getRealityCheck(
  commitment: Partial<Commitment>,
  otherCommitments: Commitment[],
  lifeEvents: LifeEvent[]
): Promise<AIAnalysis> {
  try {
    const response = await fetch("/api/commitment/reality-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ commitment, otherCommitments, lifeEvents }),
    });
    if (!response.ok) {
      throw new Error(`Server returned code ${response.status}`);
    }
    return await response.json();
  } catch (err) {
    console.error("API getRealityCheck failed:", err);
    throw err;
  }
}

export async function sendCoachMessage(
  messages: CoachMessage[],
  systemContext: {
    commitments: Commitment[];
    lifeEvents: LifeEvent[];
    bills: Bill[];
    focusSessions: FocusSession[];
    recoveryStatus: RecoveryReport;
  }
): Promise<CoachMessage> {
  try {
    const response = await fetch("/api/coach/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, systemContext }),
    });
    if (!response.ok) {
      throw new Error(`Server returned code ${response.status}`);
    }
    return await response.json();
  } catch (err) {
    console.error("API sendCoachMessage failed:", err);
    throw err;
  }
}
