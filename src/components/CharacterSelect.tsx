"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Character, Scenario } from "@/lib/types";

interface Props {
  scenario: Scenario;
  onSelect: (character: Character) => void;
}

export function CharacterSelect({ scenario, onSelect }: Props) {
  return (
    <div className="flex flex-col min-h-screen bg-zinc-950 px-4 py-12">
      <div className="max-w-4xl mx-auto w-full space-y-8">
        <div className="text-center space-y-3">
          <p className="text-zinc-500 text-sm font-medium uppercase tracking-widest">
            {scenario.icon} {scenario.name}
          </p>
          <h2 className="text-3xl font-bold text-white">Choose your character</h2>
          <p className="text-zinc-400 text-sm max-w-md mx-auto">
            Each character has different scenarios and situations to practice. Pick one that fits your goals.
          </p>
        </div>

        {/* Cards grid — 1 col mobile, 2 col md, 3 col lg */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {scenario.characters.map((character) => (
            <Card
              key={character.id}
              onClick={() => onSelect(character)}
              className="border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 hover:border-zinc-600 transition-all duration-200 cursor-pointer group"
            >
              <CardContent className="p-6 flex flex-col gap-4 h-full">
                {/* Avatar + name */}
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-zinc-700 group-hover:bg-zinc-600 flex items-center justify-center text-white font-bold text-base shrink-0 transition-colors">
                    {character.avatar}
                  </div>
                  <div>
                    <p className="text-white font-semibold text-base leading-tight">{character.name}</p>
                    <p className="text-zinc-400 text-sm">{character.role}</p>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5">
                  {character.tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="bg-zinc-800 group-hover:bg-zinc-700 text-zinc-300 border-none text-xs transition-colors"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>

                {/* Story preview */}
                <p className="text-zinc-400 text-sm leading-relaxed flex-1 line-clamp-3">
                  {character.userStory.replace(/\*\*/g, "")}
                </p>

                {/* Phases count + CTA */}
                <div className="flex items-center justify-between pt-2 border-t border-zinc-800 group-hover:border-zinc-700 transition-colors">
                  <span className="text-zinc-500 text-xs">
                    {character.phases.length} phase{character.phases.length !== 1 ? "s" : ""}
                  </span>
                  <span className="text-zinc-400 group-hover:text-white text-sm font-medium transition-colors">
                    Play as {character.name.split(" ")[0]} →
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
