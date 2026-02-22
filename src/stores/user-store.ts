import { create } from "zustand";

export type SkillLevel =
  | "absolute_beginner"
  | "beginner"
  | "intermediate"
  | "advanced"
  | "expert";

interface UserState {
  skillLevel: SkillLevel;
  totalXp: number;
  currentLevel: number;
  streakDays: number;
  onboardingCompleted: boolean;
  setSkillLevel: (level: SkillLevel) => void;
  addXp: (amount: number) => void;
  setOnboardingCompleted: (completed: boolean) => void;
  setUserData: (data: Partial<UserState>) => void;
}

export const useUserStore = create<UserState>((set) => ({
  skillLevel: "absolute_beginner",
  totalXp: 0,
  currentLevel: 1,
  streakDays: 0,
  onboardingCompleted: false,
  setSkillLevel: (level) => set({ skillLevel: level }),
  addXp: (amount) =>
    set((state) => {
      const newXp = state.totalXp + amount;
      return {
        totalXp: newXp,
        currentLevel: calculateLevel(newXp),
      };
    }),
  setOnboardingCompleted: (completed) => set({ onboardingCompleted: completed }),
  setUserData: (data) => set((state) => ({ ...state, ...data })),
}));

export function calculateLevel(xp: number): number {
  const thresholds = [
    0, 200, 500, 800, 1000, 1500, 2500, 3500, 5000, 7500, 10000, 15000,
    20000, 25000, 35000, 45000, 55000, 70000, 85000, 100000, 120000, 140000,
    165000, 190000, 220000, 260000, 300000, 340000, 380000, 420000, 470000,
    520000, 575000, 630000, 690000, 750000, 815000, 885000, 960000, 1050000,
    1150000, 1250000, 1375000, 1500000, 1650000, 1800000, 1975000, 2175000,
    2400000, 2650000,
  ];
  let level = 1;
  for (let i = 0; i < thresholds.length; i++) {
    if (xp >= thresholds[i]) {
      level = i + 1;
    } else {
      break;
    }
  }
  return level;
}

export function getXpForLevel(level: number): number {
  const thresholds = [
    0, 200, 500, 800, 1000, 1500, 2500, 3500, 5000, 7500, 10000, 15000,
    20000, 25000, 35000, 45000, 55000, 70000, 85000, 100000, 120000, 140000,
    165000, 190000, 220000, 260000, 300000, 340000, 380000, 420000, 470000,
    520000, 575000, 630000, 690000, 750000, 815000, 885000, 960000, 1050000,
    1150000, 1250000, 1375000, 1500000, 1650000, 1800000, 1975000, 2175000,
    2400000, 2650000,
  ];
  return thresholds[Math.min(level - 1, thresholds.length - 1)] || 0;
}

export function getLevelTitle(level: number): string {
  if (level <= 4) return "Novice";
  if (level <= 9) return "Beginner";
  if (level <= 14) return "Apprentice";
  if (level <= 19) return "Intermediate";
  if (level <= 24) return "Skilled";
  if (level <= 29) return "Advanced";
  if (level <= 34) return "Expert";
  if (level <= 39) return "Virtuoso";
  if (level <= 44) return "Master";
  return "Guitar Hero";
}
