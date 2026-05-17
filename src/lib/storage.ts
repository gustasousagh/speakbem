import type { UserProfile } from "./types";

const PROFILE_KEY = "speakbem_profile";

export function getProfile(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function saveProfile(profile: Omit<UserProfile, "savedAt">): void {
  const data: UserProfile = { ...profile, savedAt: new Date().toISOString() };
  localStorage.setItem(PROFILE_KEY, JSON.stringify(data));
}

export function updatePhaseProgress(phaseId: string, completed: boolean): void {
  const profile = getProfile();
  if (!profile) return;
  profile.phaseProgress[phaseId] = completed;
  profile.savedAt = new Date().toISOString();
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function clearProfile(): void {
  localStorage.removeItem(PROFILE_KEY);
}
