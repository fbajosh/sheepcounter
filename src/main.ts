import "./style.css";
import {
  AUTOCLICKER_TIERS,
  autoclickerCost,
  intervalSecondsForTier,
  nextUpgradeForTier,
  productionPerSecondForTier,
  totalProductionPerSecond,
  upgradeCost,
} from "./economy";
import { applyTranslations, resolveLanguage, translate } from "./i18n";
import { registerPwaServiceWorker } from "./pwa";
import { clearStoredGameState, createDefaultGameState, readStoredGameState, writeStoredGameState } from "./storage";
import type { AutoclickerTier, GameState, LanguageCode, TabName } from "./types";

const INPUT_MAX_LENGTH = 12;
const OFFLINE_EARNINGS_CAP_SECONDS = 8 * 60 * 60;
const SAVE_EVERY_MS = 2000;
const AUTO_STATUS_EVERY_MS = 4500;
const BUILD_VERSION = import.meta.env.VITE_BUILD_VERSION?.trim() || "dev";

function requiredElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Missing element: ${id}`);
  }
  return element as T;
}

const elements = {
  autoDisplay: requiredElement<HTMLElement>("auto-display"),
  availableSheep: requiredElement<HTMLElement>("available-sheep"),
  buildNote: requiredElement<HTMLElement>("build-note"),
  entryValue: requiredElement<HTMLElement>("entry-value"),
  lifetimeDisplay: requiredElement<HTMLElement>("lifetime-display"),
  manualDisplay: requiredElement<HTMLElement>("manual-display"),
  nextSheep: requiredElement<HTMLElement>("next-sheep"),
  purchaseList: requiredElement<HTMLElement>("purchase-list"),
  purchaseWallet: requiredElement<HTMLElement>("purchase-wallet"),
  rateDisplay: requiredElement<HTMLElement>("rate-display"),
  resetProgress: requiredElement<HTMLButtonElement>("reset-progress"),
  sheepNumber: requiredElement<HTMLElement>("sheep-number"),
  sheepRunner: requiredElement<HTMLElement>("sheep-runner"),
  statusCopy: requiredElement<HTMLElement>("status-copy"),
  languageSelect: requiredElement<HTMLSelectElement>("language-select"),
};

let state = readStoredGameState(resolveLanguage(navigator.language));
let lastTickAt = Date.now();
let lastSaveAt = 0;
let lastAutoStatusAt = 0;
let statusMessage: string | null = null;

function t(key: string, params?: Record<string, string | number>): string {
  return translate(state.language, key, params);
}

function formatWholeNumber(value: number): string {
  return new Intl.NumberFormat(state.language, {
    maximumFractionDigits: 0,
  }).format(Math.max(0, Math.floor(value)));
}

function formatCompactNumber(value: number): string {
  const absValue = Math.abs(value);
  return new Intl.NumberFormat(state.language, {
    notation: absValue >= 10000 ? "compact" : "standard",
    maximumFractionDigits: absValue >= 10000 ? 1 : 0,
  }).format(Math.max(0, Math.floor(value)));
}

function formatRate(value: number): string {
  return new Intl.NumberFormat(state.language, {
    notation: value >= 10000 ? "compact" : "standard",
    maximumFractionDigits: value >= 100 ? 0 : 2,
  }).format(Math.max(0, value));
}

function formatDuration(seconds: number): string {
  if (seconds >= 10) {
    return `${Math.round(seconds)}s`;
  }

  if (seconds >= 1) {
    return `${seconds.toFixed(1).replace(/\.0$/, "")}s`;
  }

  return `${seconds.toFixed(4).replace(/0+$/, "").replace(/\.$/, "")}s`;
}

function formatPercent(value: number): string {
  return new Intl.NumberFormat(state.language, {
    maximumFractionDigits: 0,
    style: "percent",
  }).format(value);
}

function setStatus(key: string, params?: Record<string, string | number>): void {
  statusMessage = t(key, params);
  elements.statusCopy.textContent = statusMessage;
}

function persistNow(): void {
  state.lastSavedAt = Date.now();
  writeStoredGameState(state);
  lastSaveAt = state.lastSavedAt;
}

function persistSoon(): void {
  const now = Date.now();
  if (now - lastSaveAt >= SAVE_EVERY_MS) {
    persistNow();
  }
}

function addCountedSheep(amount: number, source: "manual" | "auto", animate = true): void {
  const counted = Math.max(0, Math.floor(amount));
  if (counted <= 0) {
    return;
  }

  state.spendableSheep += counted;
  state.totalCounted += counted;
  state.currentNumber += counted;

  if (source === "manual") {
    state.manualCounts += counted;
  } else {
    state.autoCounts += counted;
  }

  if (animate) {
    elements.sheepRunner.classList.remove("manual-hop", "auto-pulse");
    void elements.sheepRunner.offsetWidth;
    elements.sheepRunner.classList.add(source === "manual" ? "manual-hop" : "auto-pulse");
  }
}

function accrueAutomation(elapsedSeconds: number): number {
  const rate = totalProductionPerSecond(state.tierProgress);
  if (rate <= 0 || elapsedSeconds <= 0) {
    return 0;
  }

  state.autoCarry += rate * elapsedSeconds;
  const earned = Math.floor(state.autoCarry);
  if (earned <= 0) {
    return 0;
  }

  state.autoCarry -= earned;
  addCountedSheep(earned, "auto");
  return earned;
}

function applyOfflineEarnings(): void {
  const elapsedSeconds = Math.min(Math.max(0, (Date.now() - state.lastSavedAt) / 1000), OFFLINE_EARNINGS_CAP_SECONDS);
  const earned = accrueAutomation(elapsedSeconds);
  if (earned > 0) {
    setStatus("status.auto", { amount: formatCompactNumber(earned) });
  }
}

function submitEntry(): void {
  if (!state.typedValue) {
    setStatus("status.ready");
    return;
  }

  const targetNumber = state.currentNumber;
  if (Number(state.typedValue) !== targetNumber) {
    state.typedValue = "";
    elements.entryValue.classList.remove("entry-error");
    elements.sheepNumber.classList.remove("entry-error");
    void elements.entryValue.offsetWidth;
    elements.entryValue.classList.add("entry-error");
    elements.sheepNumber.classList.add("entry-error");
    setStatus("status.wrong");
    render();
    return;
  }

  state.typedValue = "";
  addCountedSheep(1, "manual");
  setStatus("status.correct", { number: formatWholeNumber(targetNumber) });
  render();
  persistSoon();
}

function appendDigit(digit: string): void {
  if (state.typedValue.length >= INPUT_MAX_LENGTH) {
    return;
  }

  state.typedValue += digit;
  render();
}

function handleKeyAction(action: string): void {
  if (action === "clear") {
    state.typedValue = "";
    render();
    return;
  }

  if (action === "backspace") {
    state.typedValue = state.typedValue.slice(0, -1);
    render();
    return;
  }

  if (action === "submit") {
    submitEntry();
  }
}

function missingSheep(cost: number): string {
  return formatCompactNumber(Math.max(0, cost - state.spendableSheep));
}

function buyAutoclicker(tier: AutoclickerTier): void {
  const progress = state.tierProgress[tier.id];
  const cost = autoclickerCost(tier.tier, progress.owned);
  if (state.spendableSheep < cost) {
    setStatus("status.notEnough", { amount: missingSheep(cost) });
    return;
  }

  state.spendableSheep -= cost;
  progress.owned += 1;
  setStatus("status.bought", { name: t(tier.nameKey) });
  render();
  persistNow();
}

function buyUpgrade(tier: AutoclickerTier): void {
  const progress = state.tierProgress[tier.id];
  if (progress.owned <= 0) {
    setStatus("purchases.locked");
    return;
  }

  const upgrade = nextUpgradeForTier(tier, progress);
  if (!upgrade) {
    return;
  }

  const cost = upgradeCost(tier.tier, upgrade.level);
  if (state.spendableSheep < cost) {
    setStatus("status.notEnough", { amount: missingSheep(cost) });
    return;
  }

  state.spendableSheep -= cost;
  progress.upgradesPurchased += 1;
  setStatus("status.upgraded", { name: t(tier.nameKey) });
  render();
  persistNow();
}

function setActiveTab(tab: TabName): void {
  state.activeTab = tab;

  for (const view of document.querySelectorAll<HTMLElement>("[data-tab-view]")) {
    view.classList.toggle("active", view.dataset.tabView === tab);
  }

  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-tab-target]")) {
    const active = button.dataset.tabTarget === tab;
    button.classList.toggle("active", active);
    button.setAttribute("aria-current", active ? "page" : "false");
  }

  render();
  persistSoon();
}

function createTextElement(tagName: string, className: string, textContent: string): HTMLElement {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = textContent;
  return element;
}

function renderPurchaseList(): void {
  elements.purchaseList.replaceChildren();

  for (const tier of AUTOCLICKER_TIERS) {
    const progress = state.tierProgress[tier.id];
    const cost = autoclickerCost(tier.tier, progress.owned);
    const ratePerMinute = productionPerSecondForTier(tier, progress) * 60;
    const nextUpgrade = nextUpgradeForTier(tier, progress);
    const upgradePrice = nextUpgrade ? upgradeCost(tier.tier, nextUpgrade.level) : null;

    const card = document.createElement("section");
    card.className = "purchase-card";

    const summary = document.createElement("div");
    summary.className = "purchase-summary";

    const icon = createTextElement("span", "purchase-icon", tier.iconLabel);
    summary.append(icon);

    const copy = document.createElement("div");
    copy.className = "purchase-copy";
    copy.append(createTextElement("h2", "purchase-title", t(tier.nameKey)));
    copy.append(createTextElement("p", "purchase-description", t(tier.descriptionKey)));
    summary.append(copy);

    const metrics = document.createElement("div");
    metrics.className = "purchase-metrics";
    metrics.append(createTextElement("span", "metric-pill", t("purchases.owned", { count: formatWholeNumber(progress.owned) })));
    metrics.append(createTextElement("span", "metric-pill", t("purchases.interval", { time: formatDuration(intervalSecondsForTier(tier.tier)) })));
    metrics.append(createTextElement("span", "metric-pill", t("purchases.production", { amount: formatRate(ratePerMinute) })));

    const buyButton = document.createElement("button");
    buyButton.className = "buy-button";
    buyButton.type = "button";
    buyButton.disabled = state.spendableSheep < cost;
    buyButton.textContent = `${t("purchases.buy")} - ${t("purchases.cost", { amount: formatCompactNumber(cost) })}`;
    buyButton.addEventListener("click", () => buyAutoclicker(tier));

    const upgradeRow = document.createElement("div");
    upgradeRow.className = "upgrade-row";

    const upgradeCopy = document.createElement("div");
    upgradeCopy.className = "upgrade-copy";

    if (nextUpgrade && upgradePrice !== null) {
      upgradeCopy.append(createTextElement("span", "upgrade-kicker", t("purchases.nextUpgrade")));
      upgradeCopy.append(createTextElement("strong", "upgrade-name", t(nextUpgrade.nameKey)));
      upgradeCopy.append(
        createTextElement("span", "upgrade-effect", t("purchases.upgradeEffect", { percent: formatPercent(nextUpgrade.effectPercent) })),
      );
    } else {
      upgradeCopy.append(createTextElement("strong", "upgrade-name", t("purchases.complete")));
      upgradeCopy.append(createTextElement("span", "upgrade-effect", t("purchases.upgradeEffect", { percent: formatPercent(0) })));
    }

    const upgradeButton = document.createElement("button");
    upgradeButton.className = "upgrade-button";
    upgradeButton.type = "button";

    if (!nextUpgrade || upgradePrice === null) {
      upgradeButton.disabled = true;
      upgradeButton.textContent = t("purchases.complete");
    } else if (progress.owned <= 0) {
      upgradeButton.disabled = true;
      upgradeButton.textContent = t("purchases.locked");
    } else {
      upgradeButton.disabled = state.spendableSheep < upgradePrice;
      upgradeButton.textContent = `${t("purchases.upgrade")} - ${t("purchases.cost", { amount: formatCompactNumber(upgradePrice) })}`;
      upgradeButton.addEventListener("click", () => buyUpgrade(tier));
    }

    upgradeRow.append(upgradeCopy, upgradeButton);
    card.append(summary, metrics, buyButton, upgradeRow);
    elements.purchaseList.append(card);
  }
}

function render(): void {
  const productionPerMinute = totalProductionPerSecond(state.tierProgress) * 60;

  elements.availableSheep.textContent = formatCompactNumber(state.spendableSheep);
  elements.purchaseWallet.textContent = formatCompactNumber(state.spendableSheep);
  elements.nextSheep.textContent = formatCompactNumber(state.currentNumber);
  elements.rateDisplay.textContent = formatRate(productionPerMinute);
  elements.sheepNumber.textContent = formatWholeNumber(state.currentNumber);
  elements.entryValue.textContent = state.typedValue || t("keypad.empty");
  elements.lifetimeDisplay.textContent = formatWholeNumber(state.totalCounted);
  elements.manualDisplay.textContent = formatWholeNumber(state.manualCounts);
  elements.autoDisplay.textContent = formatWholeNumber(state.autoCounts);
  elements.languageSelect.value = state.language;
  elements.buildNote.textContent = t("menu.build", { version: BUILD_VERSION });

  if (!statusMessage) {
    elements.statusCopy.textContent = t("status.ready");
  }

  renderPurchaseList();
}

function resetProgress(): void {
  if (!window.confirm(t("menu.resetConfirm"))) {
    return;
  }

  clearStoredGameState();
  state = createDefaultGameState(state.language);
  statusMessage = null;
  setStatus("status.reset");
  setActiveTab("keypad");
  render();
  persistNow();
}

function changeLanguage(language: LanguageCode): void {
  state.language = language;
  applyTranslations(state.language);
  statusMessage = null;
  render();
  persistNow();
}

function installEventHandlers(): void {
  document.querySelectorAll<HTMLButtonElement>("[data-key-value]").forEach((button) => {
    button.addEventListener("click", () => {
      const digit = button.dataset.keyValue;
      if (digit) {
        appendDigit(digit);
      }
    });
  });

  document.querySelectorAll<HTMLButtonElement>("[data-key-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.keyAction;
      if (action) {
        handleKeyAction(action);
      }
    });
  });

  document.querySelectorAll<HTMLButtonElement>("[data-tab-target]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.dataset.tabTarget;
      if (target === "keypad" || target === "purchases" || target === "menu") {
        setActiveTab(target);
      }
    });
  });

  elements.languageSelect.addEventListener("change", () => {
    changeLanguage(resolveLanguage(elements.languageSelect.value));
  });

  elements.resetProgress.addEventListener("click", resetProgress);

  document.addEventListener("keydown", (event) => {
    if (event.key >= "0" && event.key <= "9") {
      appendDigit(event.key);
      return;
    }

    if (event.key === "Backspace") {
      handleKeyAction("backspace");
      return;
    }

    if (event.key === "Enter") {
      submitEntry();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      persistNow();
    } else {
      lastTickAt = Date.now();
    }
  });

  window.addEventListener("beforeunload", persistNow);
}

function gameLoop(): void {
  const now = Date.now();
  const elapsedSeconds = Math.max(0, Math.min(10, (now - lastTickAt) / 1000));
  lastTickAt = now;

  const earned = accrueAutomation(elapsedSeconds);
  if (earned > 0) {
    if (now - lastAutoStatusAt > AUTO_STATUS_EVERY_MS) {
      setStatus("status.auto", { amount: formatCompactNumber(earned) });
      lastAutoStatusAt = now;
    }

    render();
    persistSoon();
  }

  window.requestAnimationFrame(gameLoop);
}

applyTranslations(state.language);
applyOfflineEarnings();
installEventHandlers();
setActiveTab(state.activeTab);
render();
persistNow();
registerPwaServiceWorker();
window.requestAnimationFrame(gameLoop);
