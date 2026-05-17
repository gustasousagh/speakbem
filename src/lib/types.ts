export type EnglishLevel = "beginner" | "intermediate" | "advanced";

export interface LevelInfo {
  id: EnglishLevel;
  label: string;
  sublabel: string;
  description: string;
}

export interface PhaseContext {
  userContext: string;
  aiContext: string;
  objectives: string[];
  mockQuestions?: string[];
}

export interface Phase {
  id: string;
  title: string;
  description: string;
  context: PhaseContext;
}

export interface Character {
  id: string;
  name: string;
  role: string;
  avatar: string;
  tags: string[];
  userStory: string;
  aiContext: string;
  phases: Phase[];
}

export interface Scenario {
  id: string;
  name: string;
  level: EnglishLevel;
  available: boolean;
  icon: string;
  characters: Character[];
}

export interface StoriesData {
  scenarios: Scenario[];
}

export interface ConversationMessage {
  role: "ai" | "user";
  content: string;
  feedback?: MessageFeedback;
}

export interface MessageFeedback {
  alternatives: string[];
  improvements: string[];
}

export interface UserProfile {
  level: EnglishLevel;
  scenarioId: string;
  characterId: string;
  phaseProgress: Record<string, boolean>;
  savedAt: string;
}

export type AppStep =
  | "level-select"
  | "scenario-select"
  | "character-select"
  | "character-history"
  | "phases"
  | "phase-context"
  | "conversation";
