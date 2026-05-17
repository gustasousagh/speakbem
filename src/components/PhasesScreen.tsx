"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Character, Phase, Scenario, UserProfile } from "@/lib/types";

interface Props {
  scenario: Scenario;
  character: Character;
  profile: UserProfile;
  onSelectPhase: (phase: Phase) => void;
  onChangeScenario: () => void;
  onShowCharacter: () => void;
}

export function PhasesScreen({
  scenario,
  character,
  profile,
  onSelectPhase,
  onChangeScenario,
  onShowCharacter,
}: Props) {
  return (
    <div className="min-h-screen bg-zinc-950 px-4 py-8">
      <div className="max-w-lg mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Speak<span className="text-zinc-400">Bem</span>
            </h1>
            <p className="text-zinc-500 text-sm mt-0.5">
              {scenario.icon} {scenario.name} · {profile.level.charAt(0).toUpperCase() + profile.level.slice(1)}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onChangeScenario}
            className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-white bg-transparent"
          >
            Change scenario
          </Button>
        </div>

        {/* Character card */}
        <Card
          className="border border-zinc-800 bg-zinc-900 cursor-pointer hover:bg-zinc-800 transition-all"
          onClick={onShowCharacter}
        >
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-zinc-700 flex items-center justify-center text-white font-bold text-sm shrink-0">
              {character.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium text-sm">Playing as {character.name}</p>
              <p className="text-zinc-500 text-xs">{character.role} · Tap to read your story</p>
            </div>
            <span className="text-zinc-600 text-sm">→</span>
          </CardContent>
        </Card>

        {/* Phases */}
        <div className="space-y-3">
          <h2 className="text-white font-semibold text-lg">Phases</h2>
          {character.phases.map((phase, index) => {
            const completed = profile.phaseProgress[phase.id] === true;
            return (
              <Card
                key={phase.id}
                onClick={() => onSelectPhase(phase)}
                className="border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 hover:border-zinc-600 transition-all duration-200 cursor-pointer group"
              >
                <CardContent className="p-5 flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 transition-colors ${
                      completed
                        ? "bg-white text-zinc-950"
                        : "bg-zinc-800 text-zinc-400 border border-zinc-700 group-hover:bg-zinc-700 group-hover:text-white"
                    }`}
                  >
                    {completed ? "✓" : index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-white font-medium group-hover:text-zinc-200 transition-colors">
                        {phase.title}
                      </p>
                      {completed && (
                        <Badge className="bg-zinc-700 text-zinc-300 border-none text-xs">
                          Done
                        </Badge>
                      )}
                    </div>
                    <p className="text-zinc-500 text-sm mt-0.5 truncate">
                      {phase.description}
                    </p>
                  </div>
                  <span className="text-zinc-700 group-hover:text-zinc-400 text-lg transition-colors">
                    →
                  </span>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <p className="text-center text-zinc-700 text-xs pb-4">
          Speak naturally — there&apos;s no right or wrong way to practice
        </p>
      </div>
    </div>
  );
}
