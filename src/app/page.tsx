"use client";

import { useEffect, useState } from "react";
import storiesData from "@/data/stories.json";
import { CharacterHistory } from "@/components/CharacterHistory";
import { CharacterSelect } from "@/components/CharacterSelect";
import { ConversationScreen } from "@/components/ConversationScreen";
import { LevelSelect } from "@/components/LevelSelect";
import { PhaseContext } from "@/components/PhaseContext";
import { PhasesScreen } from "@/components/PhasesScreen";
import { ScenarioSelect } from "@/components/ScenarioSelect";
import {
  clearProfile,
  getProfile,
  saveProfile,
  updatePhaseProgress,
} from "@/lib/storage";
import type {
  AppStep,
  Character,
  EnglishLevel,
  Phase,
  Scenario,
  UserProfile,
} from "@/lib/types";

export default function Home() {
  const [step, setStep] = useState<AppStep | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<EnglishLevel>("beginner");
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [selectedPhase, setSelectedPhase] = useState<Phase | null>(null);

  const scenarios = (storiesData as unknown as { scenarios: Scenario[] }).scenarios;

  useEffect(() => {
    const saved = getProfile();
    if (saved && saved.characterId) {
      const scenario = scenarios.find((s) => s.id === saved.scenarioId) ?? null;
      const character = scenario?.characters.find((c) => c.id === saved.characterId) ?? null;
      if (scenario && character) {
        setProfile(saved);
        setSelectedLevel(saved.level);
        setSelectedScenario(scenario);
        setSelectedCharacter(character);
        setStep("phases");
        return;
      }
    }
    clearProfile();
    setStep("level-select");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLevelSelect = (level: EnglishLevel) => {
    setSelectedLevel(level);
    // Filter scenarios for this level and auto-advance if only one
    const levelScenarios = scenarios.filter((s) => s.level === level && s.available);
    if (levelScenarios.length === 1) {
      setSelectedScenario(levelScenarios[0]);
      // Auto-advance to character-select (or character-history if single character)
      if (levelScenarios[0].characters.length === 1) {
        setSelectedCharacter(levelScenarios[0].characters[0]);
        setStep("character-history");
      } else {
        setStep("character-select");
      }
    } else {
      setStep("scenario-select");
    }
  };

  const handleScenarioSelect = (scenario: Scenario) => {
    setSelectedScenario(scenario);
    setStep("character-select");
  };

  const handleCharacterSelect = (character: Character) => {
    setSelectedCharacter(character);
    setStep("character-history");
  };

  const handleCharacterContinue = () => {
    const newProfile: UserProfile = {
      level: selectedLevel,
      scenarioId: selectedScenario!.id,
      characterId: selectedCharacter!.id,
      phaseProgress: {},
      savedAt: new Date().toISOString(),
    };
    saveProfile(newProfile);
    setProfile(newProfile);
    setStep("phases");
  };

  const handleSelectPhase = (phase: Phase) => {
    setSelectedPhase(phase);
    setStep("phase-context");
  };

  const handleConversationComplete = () => {
    if (selectedPhase) {
      updatePhaseProgress(selectedPhase.id, true);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              phaseProgress: { ...prev.phaseProgress, [selectedPhase.id]: true },
            }
          : prev
      );
    }
    setStep("phases");
  };

  const handleChangeScenario = () => {
    clearProfile();
    setProfile(null);
    setSelectedScenario(null);
    setSelectedCharacter(null);
    setStep("level-select");
  };

  if (step === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950">
        <div className="w-8 h-8 border-2 border-zinc-600 border-t-zinc-200 rounded-full animate-spin" />
      </div>
    );
  }

  if (step === "level-select") {
    return <LevelSelect onSelect={handleLevelSelect} />;
  }

  if (step === "scenario-select") {
    const levelScenarios = scenarios.filter((s) => s.level === selectedLevel && s.available);
    return <ScenarioSelect scenarios={levelScenarios} onSelect={handleScenarioSelect} />;
  }

  if (step === "character-select" && selectedScenario) {
    return <CharacterSelect scenario={selectedScenario} onSelect={handleCharacterSelect} />;
  }

  if (step === "character-history" && selectedScenario && selectedCharacter) {
    return (
      <CharacterHistory
        scenario={selectedScenario}
        character={selectedCharacter}
        onContinue={handleCharacterContinue}
        onBack={() => setStep("character-select")}
      />
    );
  }

  if (step === "phases" && selectedScenario && selectedCharacter && profile) {
    return (
      <PhasesScreen
        scenario={selectedScenario}
        character={selectedCharacter}
        profile={profile}
        onSelectPhase={handleSelectPhase}
        onChangeScenario={handleChangeScenario}
        onShowCharacter={() => setStep("character-history")}
      />
    );
  }

  if (step === "phase-context" && selectedPhase) {
    return (
      <PhaseContext
        phase={selectedPhase}
        onStart={() => setStep("conversation")}
        onBack={() => setStep("phases")}
      />
    );
  }

  if (step === "conversation" && selectedPhase && selectedCharacter) {
    return (
      <ConversationScreen
        phase={selectedPhase}
        character={selectedCharacter}
        level={selectedLevel}
        onComplete={handleConversationComplete}
        onBack={() => setStep("phase-context")}
      />
    );
  }

  return <LevelSelect onSelect={handleLevelSelect} />;
}
