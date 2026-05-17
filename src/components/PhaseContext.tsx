"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Phase } from "@/lib/types";

function renderMarkdown(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="text-white font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

interface Props {
  phase: Phase;
  onStart: () => void;
  onBack: () => void;
}

export function PhaseContext({ phase, onStart, onBack }: Props) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-12 bg-zinc-950">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center space-y-2">
          <p className="text-zinc-500 text-sm font-medium uppercase tracking-widest">
            Phase
          </p>
          <h2 className="text-3xl font-bold text-white">{phase.title}</h2>
          <p className="text-zinc-400">{phase.description}</p>
        </div>

        <Card className="border border-zinc-800 bg-zinc-900">
          <CardContent className="p-6 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-zinc-400" />
              <p className="text-zinc-400 text-xs font-medium uppercase tracking-wider">
                Your situation
              </p>
            </div>
            <p className="text-zinc-300 leading-relaxed text-sm">
              {renderMarkdown(phase.context.userContext)}
            </p>
          </CardContent>
        </Card>

        <Card className="border border-zinc-700/50 bg-zinc-800/40">
          <CardContent className="p-4 flex gap-3">
            <span className="text-xl shrink-0">💡</span>
            <p className="text-zinc-300 text-sm leading-relaxed">
              <strong className="text-white">Remember:</strong> Once you start speaking, there&apos;s no editing. What you say is what gets evaluated — just like a real conversation.
            </p>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <Button
            onClick={onStart}
            className="w-full bg-white text-zinc-950 hover:bg-zinc-100 font-semibold py-6 text-base rounded-xl"
          >
            Start conversation →
          </Button>
          <Button
            variant="ghost"
            onClick={onBack}
            className="w-full text-zinc-500 hover:text-white hover:bg-zinc-800/60"
          >
            ← Back to phases
          </Button>
        </div>
      </div>
    </div>
  );
}
