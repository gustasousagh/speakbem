"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Scenario } from "@/lib/types";

interface Props {
  scenarios: Scenario[];
  onSelect: (scenario: Scenario) => void;
}

export function ScenarioSelect({ scenarios, onSelect }: Props) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-12 bg-zinc-950">
      <div className="w-full max-w-lg space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold text-white tracking-tight">
            Speak<span className="text-zinc-400">Bem</span>
          </h1>
          <p className="text-zinc-300 text-lg">
            Which scenario do you want to practice?
          </p>
          <p className="text-zinc-500 text-sm">
            More scenarios coming soon
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {scenarios.map((scenario) => (
            <Card
              key={scenario.id}
              onClick={() => scenario.available && onSelect(scenario)}
              className={`border transition-all duration-200 ${
                scenario.available
                  ? "border-zinc-800 bg-zinc-900 hover:bg-zinc-800 hover:border-zinc-600 cursor-pointer group"
                  : "border-zinc-900 bg-zinc-900/30 opacity-40 cursor-not-allowed"
              }`}
            >
              <CardContent className="p-5 flex flex-col items-center gap-3 text-center">
                <span className="text-4xl">{scenario.icon}</span>
                <div className="space-y-1">
                  <p
                    className={`font-semibold text-base ${
                      scenario.available
                        ? "text-white group-hover:text-zinc-200"
                        : "text-zinc-500"
                    } transition-colors`}
                  >
                    {scenario.name}
                  </p>
                  {!scenario.available && (
                    <Badge
                      variant="secondary"
                      className="bg-zinc-800 text-zinc-500 border-none text-xs"
                    >
                      Coming soon
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
