import { createInitialTierProgress, normalizeTierProgress } from "./economy";
import { LANGUAGE_CODES, type GameState, type LanguageCode, type TabName } from "./types";

const STORAGE_KEY = "sheepcounter-game-state-v1";
const STATE_VERSION = 1;

function finiteNumber(value: unknown, fallback: number): number {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
}

function isLanguageCode(value: unknown): value is LanguageCode {
  return typeof value === "string" && LANGUAGE_CODES.includes(value as LanguageCode);
}

function isTabName(value: unknown): value is TabName {
  return value === "keypad" || value === "purchases" || value === "menu";
}

export function createDefaultGameState(language: LanguageCode): GameState {
  return {
    version: STATE_VERSION,
    spendableSheep: 0,
    totalCounted: 0,
    currentNumber: 1,
    typedValue: "",
    autoCarry: 0,
    manualCounts: 0,
    autoCounts: 0,
    activeTab: "keypad",
    language,
    tierProgress: createInitialTierProgress(),
    lastSavedAt: Date.now(),
  };
}

export function readStoredGameState(defaultLanguage: LanguageCode): GameState {
  const fallback = createDefaultGameState(defaultLanguage);

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }

    const parsed = JSON.parse(raw) as Partial<GameState>;
    const currentNumber = Math.max(1, Math.floor(finiteNumber(parsed.currentNumber, fallback.currentNumber)));

    return {
      version: STATE_VERSION,
      spendableSheep: Math.max(0, Math.floor(finiteNumber(parsed.spendableSheep, fallback.spendableSheep))),
      totalCounted: Math.max(0, Math.floor(finiteNumber(parsed.totalCounted, fallback.totalCounted))),
      currentNumber,
      typedValue: typeof parsed.typedValue === "string" ? parsed.typedValue.replace(/\D/g, "").slice(0, 12) : "",
      autoCarry: Math.max(0, finiteNumber(parsed.autoCarry, fallback.autoCarry)),
      manualCounts: Math.max(0, Math.floor(finiteNumber(parsed.manualCounts, fallback.manualCounts))),
      autoCounts: Math.max(0, Math.floor(finiteNumber(parsed.autoCounts, fallback.autoCounts))),
      activeTab: isTabName(parsed.activeTab) ? parsed.activeTab : fallback.activeTab,
      language: isLanguageCode(parsed.language) ? parsed.language : defaultLanguage,
      tierProgress: normalizeTierProgress(parsed.tierProgress),
      lastSavedAt: Math.max(0, finiteNumber(parsed.lastSavedAt, fallback.lastSavedAt)),
    };
  } catch {
    return fallback;
  }
}

export function writeStoredGameState(state: GameState): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...state,
        lastSavedAt: Date.now(),
      }),
    );
  } catch {
    // The game remains playable if storage is unavailable.
  }
}

export function clearStoredGameState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
}
