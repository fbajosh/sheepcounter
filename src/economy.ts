import type { AutoclickerTier, TierProgress, TierProgressMap, UpgradeDefinition } from "./types";

export const AUTOCLICKER_TIER_COUNT = 8;
export const UPGRADES_PER_TIER = 6;

const FIRST_TIER_BASE_COST = 15;
const TIER_COST_MULTIPLIER = 10;
const PURCHASE_COST_GROWTH = 1.18;
const FIRST_TIER_INTERVAL_SECONDS = 60;
const INTERVAL_DIVISOR_PER_TIER = 10;
const FIRST_UPGRADE_EFFECT = 0.05;
const LAST_UPGRADE_EFFECT = 0.15;
const UPGRADE_COST_BASE_MULTIPLIER = 4;
const UPGRADE_COST_GROWTH = 2.35;

const ROMAN_NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

export const AUTOCLICKER_TIERS: AutoclickerTier[] = Array.from({ length: AUTOCLICKER_TIER_COUNT }, (_, index) => {
  const tier = index + 1;
  return {
    id: `tier-${tier}`,
    tier,
    nameKey: `autoclickers.names.tier${tier}`,
    descriptionKey: `autoclickers.descriptions.tier${tier}`,
    iconLabel: ROMAN_NUMERALS[index] ?? String(tier),
  };
});

export function createInitialTierProgress(): TierProgressMap {
  return Object.fromEntries(
    AUTOCLICKER_TIERS.map((tier) => [
      tier.id,
      {
        owned: 0,
        upgradesPurchased: 0,
      },
    ]),
  );
}

export function normalizeTierProgress(candidate: unknown): TierProgressMap {
  const source = typeof candidate === "object" && candidate ? (candidate as Record<string, Partial<TierProgress>>) : {};
  const normalized = createInitialTierProgress();

  for (const tier of AUTOCLICKER_TIERS) {
    const progress = source[tier.id];
    const owned = Number(progress?.owned ?? 0);
    const upgradesPurchased = Number(progress?.upgradesPurchased ?? 0);
    normalized[tier.id] = {
      owned: Number.isFinite(owned) ? Math.max(0, Math.floor(owned)) : 0,
      upgradesPurchased: Number.isFinite(upgradesPurchased)
        ? Math.min(UPGRADES_PER_TIER, Math.max(0, Math.floor(upgradesPurchased)))
        : 0,
    };
  }

  return normalized;
}

export function intervalSecondsForTier(tier: number): number {
  return FIRST_TIER_INTERVAL_SECONDS / Math.pow(INTERVAL_DIVISOR_PER_TIER, tier - 1);
}

export function baseCostForTier(tier: number): number {
  return FIRST_TIER_BASE_COST * Math.pow(TIER_COST_MULTIPLIER, tier - 1);
}

export function autoclickerCost(tier: number, owned: number): number {
  return Math.ceil(baseCostForTier(tier) * Math.pow(PURCHASE_COST_GROWTH, owned));
}

export function upgradeEffectPercent(level: number): number {
  if (UPGRADES_PER_TIER <= 1) {
    return FIRST_UPGRADE_EFFECT;
  }

  const progress = (level - 1) / (UPGRADES_PER_TIER - 1);
  return FIRST_UPGRADE_EFFECT + (LAST_UPGRADE_EFFECT - FIRST_UPGRADE_EFFECT) * progress;
}

export function upgradeCost(tier: number, level: number): number {
  return Math.ceil(baseCostForTier(tier) * UPGRADE_COST_BASE_MULTIPLIER * Math.pow(UPGRADE_COST_GROWTH, level - 1));
}

export function upgradeDefinitionForTier(tier: AutoclickerTier, level: number): UpgradeDefinition {
  return {
    id: `${tier.id}-upgrade-${level}`,
    tierId: tier.id,
    level,
    nameKey: `upgrades.names.level${level}`,
    effectPercent: upgradeEffectPercent(level),
  };
}

export function upgradeMultiplier(progress: TierProgress): number {
  let multiplier = 1;
  for (let level = 1; level <= progress.upgradesPurchased; level += 1) {
    multiplier *= 1 + upgradeEffectPercent(level);
  }
  return multiplier;
}

export function productionPerSecondForTier(tier: AutoclickerTier, progress: TierProgress): number {
  if (progress.owned <= 0) {
    return 0;
  }

  return (progress.owned * upgradeMultiplier(progress)) / intervalSecondsForTier(tier.tier);
}

export function totalProductionPerSecond(progressMap: TierProgressMap): number {
  return AUTOCLICKER_TIERS.reduce((total, tier) => total + productionPerSecondForTier(tier, progressMap[tier.id]), 0);
}

export function nextUpgradeForTier(tier: AutoclickerTier, progress: TierProgress): UpgradeDefinition | null {
  if (progress.upgradesPurchased >= UPGRADES_PER_TIER) {
    return null;
  }

  return upgradeDefinitionForTier(tier, progress.upgradesPurchased + 1);
}
