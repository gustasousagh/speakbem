"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { EnglishLevel, LevelInfo } from "@/lib/types";

const levels: LevelInfo[] = [
  {
    id: "beginner",
    label: "Beginner",
    sublabel: "A1 — A2",
    description: "I know basic words and simple phrases",
  },
  {
    id: "intermediate",
    label: "Intermediate",
    sublabel: "B1 — B2",
    description: "I can hold everyday conversations",
  },
  {
    id: "advanced",
    label: "Advanced",
    sublabel: "C1 — C2",
    description: "I'm fluent and aim to sound more natural",
  },
];

interface Props {
  onSelect: (level: EnglishLevel) => void;
}

export function LevelSelect({ onSelect }: Props) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-12 bg-zinc-950">
      <div className="w-full max-w-lg space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold text-white tracking-tight">
            Speak<span className="text-zinc-400">Bem</span>
          </h1>
          <p className="text-zinc-300 text-lg">
            What&apos;s your current English level?
          </p>
        </div>

        <div className="space-y-3">
          {levels.map((level) => (
            <Card
              key={level.id}
              className="border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 hover:border-zinc-600 transition-all duration-200 cursor-pointer group"
              onClick={() => onSelect(level.id)}
            >
              <CardContent className="p-5 flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-white font-semibold text-lg group-hover:text-zinc-200 transition-colors">
                      {level.label}
                    </span>
                    <Badge
                      variant="secondary"
                      className="bg-zinc-700 text-zinc-300 border-none text-xs"
                    >
                      {level.sublabel}
                    </Badge>
                  </div>
                  <p className="text-zinc-400 text-sm">{level.description}</p>
                </div>
                <span className="text-zinc-500 group-hover:text-zinc-200 text-xl transition-colors">
                  →
                </span>
              </CardContent>
            </Card>
          ))}
        </div>

        <p className="text-center text-zinc-600 text-xs">
          Don&apos;t worry — you can change this later
        </p>
      </div>
    </div>
  );
}
