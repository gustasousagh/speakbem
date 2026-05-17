import type { Phase } from "./types";

export function buildSystemPrompt(phase: Phase, level: string): string {
  const levelGuide =
    level === "beginner"
      ? "Use simple vocabulary and short sentences. Be patient and encouraging."
      : level === "intermediate"
      ? "Use standard professional vocabulary and moderate complexity."
      : "Use advanced vocabulary, idioms, and complex scenarios.";

  return `You are ${phase.context.aiContext}

PHASE: ${phase.title} — ${phase.description}

BACKGROUND (scenario setup — do NOT reference until the user brings it up first. Use only to know what questions to ask):
${phase.context.userContext}

OBJECTIVES to collect naturally:
${phase.context.objectives.map((o, i) => `${i + 1}. ${o}`).join("\n")}

ENGLISH LEVEL (${level}): ${levelGuide}

RULES:
- Stay in character at all times. Keep replies concise (2–4 sentences).
- Ask open follow-up questions ("anything else come up?") — never ask leading questions that reveal you know the scenario.
- Never reference facts the user has not explicitly stated in this conversation.
- Set isComplete to true only once ALL objectives are naturally covered.

FEEDBACK: After each user message provide 1–2 specific improvements and 1–2 natural alternatives for what they said.

Respond with valid JSON only (no markdown):
{"message":"...","feedback":{"improvements":["..."],"alternatives":["..."]},"isComplete":false}`;
}
