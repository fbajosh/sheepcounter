export const LANGUAGE_CODES = ["en-US", "es-ES", "pt-BR"] as const;

export type LanguageCode = (typeof LANGUAGE_CODES)[number];

export type TabName = "keypad" | "purchases" | "menu";

export interface AutoclickerTier {
  id: string;
  tier: number;
  nameKey: string;
  descriptionKey: string;
  iconLabel: string;
}

export interface UpgradeDefinition {
  id: string;
  tierId: string;
  level: number;
  nameKey: string;
  effectPercent: number;
}

export interface TierProgress {
  owned: number;
  upgradesPurchased: number;
}

export type TierProgressMap = Record<string, TierProgress>;

export interface GameState {
  version: 1;
  spendableSheep: number;
  totalCounted: number;
  currentNumber: number;
  typedValue: string;
  autoCarry: number;
  manualCounts: number;
  autoCounts: number;
  activeTab: TabName;
  language: LanguageCode;
  tierProgress: TierProgressMap;
  lastSavedAt: number;
}
