import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const MODELS = ["gemini-3.1-flash-lite", "gemini-2.5-flash", "gemini-2.5-flash-lite"];
const MAX_HISTORY = 10; // keep last N messages to limit token usage

function isCapacityError(msg: string) {
  return msg.includes("503") || msg.includes("429") || msg.includes("overloaded") || msg.includes("high demand") || msg.includes("Too Many Requests") || msg.includes("quota");
}

async function tryModels<T>(apiKey: string, fn: (genAI: GoogleGenerativeAI, model: string) => Promise<T>): Promise<T> {
  let lastError = "";
  for (const modelName of MODELS) {
    try {
      return await fn(new GoogleGenerativeAI(apiKey), modelName);
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
      if (!isCapacityError(lastError)) throw e;
      console.warn(`[chat] ${modelName} unavailable, trying next…`);
    }
  }
  throw new Error(`All models unavailable. ${lastError}`);
}

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "GEMINI_API_KEY not set" }, { status: 500 });
  }

  const { messages, systemPrompt, audio } = await req.json() as {
    messages: { role: "user" | "model"; content: string }[];
    systemPrompt: string;
    audio?: { data: string; mimeType: string };
  };

  try {
    // Step 1 — transcribe audio in isolation (no context, prevents hallucination)
    let transcription: string | undefined;
    if (audio) {
      transcription = await tryModels(apiKey, async (genAI, modelName) => {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent([
          { inlineData: { mimeType: audio.mimeType, data: audio.data } },
          { text: "Transcribe this audio verbatim. Output ONLY the spoken words, nothing else." },
        ]);
        return result.response.text().trim();
      });
    }

    // Step 2 — character response with trimmed history to save tokens
    const trimmed = [messages[0], ...messages.slice(1).slice(-MAX_HISTORY)];

    const response = await tryModels(apiKey, async (genAI, modelName) => {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: systemPrompt,
        generationConfig: { responseMimeType: "application/json" },
      });

      const history = trimmed.slice(0, -1).map((m) => ({
        role: m.role,
        parts: [{ text: m.content }],
      }));

      const chat = model.startChat({ history });
      const userContent = transcription ?? trimmed[trimmed.length - 1].content;
      const result = await chat.sendMessage(userContent);
      const parsed = JSON.parse(result.response.text());
      if (transcription) parsed.transcription = transcription;
      return parsed;
    });

    return NextResponse.json(response);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("[chat]", message);
    return NextResponse.json({ error: message }, { status: isCapacityError(message) ? 503 : 500 });
  }
}

