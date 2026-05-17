"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Character, Scenario } from "@/lib/types";

interface Props {
  scenario: Scenario;
  character: Character;
  onContinue: () => void;
  onBack: () => void;
}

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

export function CharacterHistory({ scenario, character, onContinue, onBack }: Props) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-12 bg-zinc-950">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center space-y-2">
          <p className="text-zinc-500 text-sm font-medium uppercase tracking-widest">
            {scenario.icon} {scenario.name}
          </p>
          <h2 className="text-2xl font-bold text-white">Your character</h2>
        </div>

        <Card className="border border-zinc-800 bg-zinc-900">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-zinc-700 flex items-center justify-center text-white font-bold text-base shrink-0">
                {character.avatar}
              </div>
              <div>
                <p className="text-white font-semibold text-lg leading-tight">{character.name}</p>
                <p className="text-zinc-400 text-sm">{character.role}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {character.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="bg-zinc-800 text-zinc-300 border-none text-xs">
                  {tag}
                </Badge>
              ))}
            </div>

            <div className="border-t border-zinc-800 pt-4">
              <p className="text-zinc-300 leading-relaxed text-sm">
                {renderMarkdown(character.userStory)}
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <Button
            onClick={onContinue}
            className="w-full bg-white text-zinc-950 hover:bg-zinc-100 font-semibold py-6 text-base rounded-xl"
          >
            Got it — let&apos;s go! →
          </Button>
          <Button
            variant="ghost"
            onClick={onBack}
            className="w-full text-zinc-500 hover:text-white hover:bg-zinc-800/60"
          >
            ← Choose a different character
          </Button>
        </div>
      </div>
    </div>
  );
}
