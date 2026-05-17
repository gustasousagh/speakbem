"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { FeedbackPanel } from "./FeedbackPanel";
import { buildSystemPrompt } from "@/lib/prompts";
import type { Character, ConversationMessage, Phase } from "@/lib/types";

interface Props {
  phase: Phase;
  character: Character;
  level: string;
  onComplete: () => void;
  onBack: () => void;
}

type MicState = "idle" | "recording" | "sending";

export function ConversationScreen({ phase, character, level, onComplete, onBack }: Props) {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [micState, setMicState] = useState<MicState>("idle");
  const [selectedFeedback, setSelectedFeedback] = useState<{
    userSaid: string;
    alternatives: string[];
    improvements: string[];
  } | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [showPanel, setShowPanel] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    startConversation();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, micState]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const systemPrompt = useMemo(() => buildSystemPrompt(phase, level), [phase.id, level]);

  async function startConversation() {
    setMicState("sending");
    setError(null);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemPrompt,
          messages: [{ role: "user", content: "Hello, ready to start." }],
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(body.error ?? res.statusText);
      }
      const data = await res.json();
      // Store both the seed user message AND the AI reply so history always starts with user
      setMessages([
        { role: "user", content: "Hello, ready to start." },
        { role: "ai", content: data.message },
      ]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(`Error: ${msg}`);
    } finally {
      setMicState("idle");
    }
  }

  async function startRecording() {
    if (micState !== "idle" || isComplete) return;
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) clearInterval(timerRef.current);
        setRecordingSeconds(0);

        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size < 1000) {
          setError("Recording too short. Try speaking for longer.");
          setMicState("idle");
          return;
        }
        await sendAudio(blob, mimeType);
      };

      recorder.start(100);
      setMicState("recording");
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => setRecordingSeconds((s) => s + 1), 1000);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.includes("Permission") || msg.includes("denied") || msg.includes("NotAllowed")) {
        setError("Microphone access denied. Click the lock icon in the address bar and allow microphone.");
      } else {
        setError(`Could not access microphone: ${msg}`);
      }
    }
  }

  function stopRecording() {
    if (micState !== "recording") return;
    mediaRecorderRef.current?.stop();
    setMicState("sending");
  }

  async function sendAudio(blob: Blob, mimeType: string) {
    setMicState("sending");

    const base64 = await blobToBase64(blob);

    // Placeholder user message while waiting
    const placeholderMsg: ConversationMessage = { role: "user", content: "🎙 Processing audio..." };
    setMessages((prev) => [...prev, placeholderMsg]);

    const apiMessages = [
      ...messages.map((m) => ({ role: m.role === "ai" ? "model" : "user", content: m.content })),
      { role: "user" as const, content: "[audio message]" },
    ];

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemPrompt,
          messages: apiMessages,
          audio: { data: base64, mimeType },
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(body.error ?? res.statusText);
      }
      const data = await res.json();

      const userText = data.transcription ?? "[audio]";
      const feedback = {
        improvements: data.feedback?.improvements ?? [],
        alternatives: data.feedback?.alternatives ?? [],
      };

      const userMsg: ConversationMessage = { role: "user", content: userText, feedback };
      const aiMsg: ConversationMessage = { role: "ai", content: data.message };

      setMessages((prev) => [...prev.slice(0, -1), userMsg, aiMsg]);
      setSelectedFeedback({ userSaid: userText, ...feedback });
      setShowPanel(true);

      if (data.isComplete) setTimeout(() => setIsComplete(true), 600);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(`Error: ${msg}`);
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setMicState("idle");
    }
  }

  function blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(",")[1]); // strip data:...;base64,
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  return (
    <div className="flex flex-col h-dvh bg-zinc-950 overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900 shrink-0">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-400 hover:text-white hover:bg-zinc-800">
          &larr; Back
        </Button>
        <div className="text-center min-w-0 flex-1 mx-2">
          <p className="text-white font-medium text-sm truncate">{phase.title}</p>
          <p className="text-zinc-500 text-xs truncate">{phase.description}</p>
        </div>
        <Button
          variant="ghost" size="sm"
          onClick={() => setShowPanel(!showPanel)}
          className={`text-xs transition-colors shrink-0 ${showPanel ? "text-white bg-zinc-700" : "text-zinc-400 hover:text-white hover:bg-zinc-800"}`}
        >
          Feedback
        </Button>
      </div>

      {/* Main content */}
      <div className="flex flex-1 min-h-0 relative">
        {/* Chat area */}
        <div className={`flex flex-col min-h-0 transition-all duration-300 ${showPanel ? "hidden md:flex md:w-1/2" : "w-full"}`}>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <div className="space-y-4 max-w-lg mx-auto">
              {messages.filter((_, i) => !(i === 0 && messages[0]?.content === "Hello, ready to start.")).map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  {msg.role === "ai" && (
                    <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-white text-xs font-bold mr-2 mt-1 shrink-0">AI</div>
                  )}
                  <div
                    onClick={() => {
                      if (msg.role === "user" && msg.feedback) {
                        setSelectedFeedback({ userSaid: msg.content, ...msg.feedback });
                        setShowPanel(true);
                      }
                    }}
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === "ai"
                        ? "bg-zinc-800 text-zinc-100 rounded-tl-sm"
                        : `bg-zinc-200 text-zinc-900 rounded-tr-sm ${msg.feedback ? "cursor-pointer hover:bg-zinc-300 transition-colors" : ""}`
                    }`}
                  >
                    {msg.content}
                    {msg.role === "user" && msg.feedback && (
                      <p className="text-zinc-500 text-xs mt-1">Tap for feedback</p>
                    )}
                  </div>
                </div>
              ))}

              {micState === "sending" && messages.length > 0 && (
                <div className="flex justify-start">
                  <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-white text-xs font-bold mr-2 mt-1 shrink-0">AI</div>
                  <div className="bg-zinc-800 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-red-950/60 border border-red-800 rounded-xl px-4 py-3 text-sm text-red-300 space-y-2">
                  <p>{error}</p>
                  {messages.length === 0 && (
                    <button onClick={() => { setError(null); startConversation(); }} className="text-xs underline text-red-400 hover:text-red-200">
                      Try again
                    </button>
                  )}
                </div>
              )}

              {isComplete && (
                <div className="text-center py-6 space-y-4">
                  <div className="text-4xl">&#x1F389;</div>
                  <p className="text-white font-semibold text-lg">Conversation complete!</p>
                  <p className="text-zinc-400 text-sm">Great job practicing your English.</p>
                  <Button onClick={onComplete} className="bg-white text-zinc-950 hover:bg-zinc-100 px-8 py-5 rounded-xl font-semibold">
                    Back to phases &rarr;
                  </Button>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          </div>

          {/* Mic area */}
          {!isComplete && (
            <div className="shrink-0 border-t border-zinc-800 bg-zinc-900 px-4 py-6 flex flex-col items-center gap-3">
              <button
                onClick={micState === "recording" ? stopRecording : startRecording}
                disabled={micState === "sending"}
                className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg select-none ${
                  micState === "recording"
                    ? "bg-red-600 scale-110 shadow-red-950 shadow-xl ring-4 ring-red-500/30"
                    : micState === "sending"
                    ? "bg-zinc-700 opacity-50 cursor-not-allowed"
                    : "bg-white hover:bg-zinc-100 hover:scale-105 active:scale-95 cursor-pointer"
                }`}
              >
                {micState === "recording" ? (
                  /* Stop icon */
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-white">
                    <rect x="6" y="6" width="12" height="12" rx="2" />
                  </svg>
                ) : micState === "sending" ? (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-7 h-7 text-zinc-400 animate-spin">
                    <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                    <path d="M12 2a10 10 0 0 1 10 10" />
                  </svg>
                ) : (
                  /* Mic icon */
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-zinc-900">
                    <path d="M12 1a4 4 0 0 1 4 4v7a4 4 0 0 1-8 0V5a4 4 0 0 1 4-4z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>

              <p className="text-zinc-500 text-xs text-center">
                {micState === "idle" && "Tap to start speaking"}
                {micState === "recording" && (
                  <span className="text-red-400 flex items-center gap-1.5 justify-center">
                    <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse inline-block" />
                    Recording {recordingSeconds}s &mdash; tap to stop &amp; send
                  </span>
                )}
                {micState === "sending" && "Processing\u2026"}
              </p>
            </div>
          )}
        </div>

        {/* Feedback panel */}
        {showPanel && (
          <div className="absolute inset-0 md:static md:w-1/2 md:inset-auto border-l border-zinc-800 bg-zinc-900 flex flex-col min-h-0 z-10">
            <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 shrink-0">
              <p className="text-white font-medium text-sm">Feedback</p>
              <button onClick={() => setShowPanel(false)} className="text-zinc-500 hover:text-white text-lg leading-none">&times;</button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {selectedFeedback ? (
                <FeedbackPanel
                  userSaid={selectedFeedback.userSaid}
                  alternatives={selectedFeedback.alternatives}
                  improvements={selectedFeedback.improvements}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-40 text-zinc-600 text-sm p-4 text-center">
                  <p>Speak your first response</p>
                  <p className="text-xs mt-1">Feedback will appear here after each message</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}