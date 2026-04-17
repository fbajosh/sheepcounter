import { LANGUAGE_CODES, type LanguageCode } from "./types";

type TranslationLeaf = string;
type TranslationNode = {
  [key: string]: TranslationLeaf | TranslationNode;
};

const TRANSLATIONS: Record<LanguageCode, TranslationNode> = {
  "en-US": {
    accessibility: {
      jumpZone: "Sheep jumping zone",
      keypad: "Custom keypad",
      keyStats: "Key stats",
      tabs: "Game tabs",
    },
    app: {
      title: "Sheep Counter",
    },
    autoclickers: {
      names: {
        tier1: "Counter I",
        tier2: "Counter II",
        tier3: "Counter III",
        tier4: "Counter IV",
        tier5: "Counter V",
        tier6: "Counter VI",
        tier7: "Counter VII",
        tier8: "Counter VIII",
      },
      descriptions: {
        tier1: "A small nudge every sixty seconds.",
        tier2: "A steady nudge every six seconds.",
        tier3: "A quicker helper for quiet counting.",
        tier4: "A soft rhythm across the pasture.",
        tier5: "A calm stream of counted sheep.",
        tier6: "A near-whisper of constant counting.",
        tier7: "A deep dream helper.",
        tier8: "A moonlit counting engine.",
      },
    },
    game: {
      prompt: "Count the number on the sheep.",
    },
    keypad: {
      back: "Back",
      clear: "Clear",
      count: "Count",
      entry: "Entry",
      empty: "...",
    },
    menu: {
      auto: "Auto counted",
      build: "Build {version}",
      language: "Language",
      lifetime: "Lifetime sheep",
      manual: "Hand counted",
      reset: "Reset progress",
      resetConfirm: "Reset all sheep, counters, and upgrades?",
      subtitle: "Keep the room quiet.",
      title: "Menu",
    },
    orientation: {
      message: "Turn your phone upright and settle in.",
    },
    purchases: {
      buy: "Buy",
      complete: "Complete",
      cost: "{amount} sheep",
      interval: "Every {time}",
      locked: "Own one counter first.",
      nextUpgrade: "Next upgrade",
      owned: "Owned {count}",
      production: "{amount}/min",
      subtitle: "Sleepy helpers count while the sheep keeps moving.",
      title: "Purchases",
      upgrade: "Upgrade",
      upgradeEffect: "+{percent} pace",
    },
    stats: {
      available: "Available",
      next: "Next",
      rate: "Per min",
    },
    status: {
      auto: "+{amount} counted in the hush.",
      bought: "{name} is counting now.",
      correct: "Good. {number} drifts by.",
      notEnough: "Need {amount} more sheep.",
      ready: "Softly now.",
      reset: "The field is quiet again.",
      upgraded: "{name} is softer and faster.",
      wrong: "Try that sheep again.",
    },
    tabs: {
      keypad: "Keypad",
      menu: "Menu",
      purchases: "Purchases",
    },
    upgrades: {
      names: {
        level1: "Soft Step I",
        level2: "Soft Step II",
        level3: "Soft Step III",
        level4: "Soft Step IV",
        level5: "Soft Step V",
        level6: "Soft Step VI",
      },
    },
  },
  "es-ES": {
    accessibility: {
      jumpZone: "Zona de salto de ovejas",
      keypad: "Teclado personalizado",
      keyStats: "Datos clave",
      tabs: "Pestanas del juego",
    },
    app: {
      title: "Contador de Ovejas",
    },
    autoclickers: {
      names: {
        tier1: "Contador I",
        tier2: "Contador II",
        tier3: "Contador III",
        tier4: "Contador IV",
        tier5: "Contador V",
        tier6: "Contador VI",
        tier7: "Contador VII",
        tier8: "Contador VIII",
      },
      descriptions: {
        tier1: "Un pequeno empujon cada sesenta segundos.",
        tier2: "Un ritmo suave cada seis segundos.",
        tier3: "Una ayuda mas rapida para contar tranquilo.",
        tier4: "Un paso suave por el prado.",
        tier5: "Una corriente calma de ovejas contadas.",
        tier6: "Un susurro casi constante.",
        tier7: "Una ayuda de sueno profundo.",
        tier8: "Un motor de conteo bajo la luna.",
      },
    },
    game: {
      prompt: "Cuenta el numero de la oveja.",
    },
    keypad: {
      back: "Borrar",
      clear: "Limpiar",
      count: "Contar",
      entry: "Entrada",
      empty: "...",
    },
    menu: {
      auto: "Auto contadas",
      build: "Build {version}",
      language: "Idioma",
      lifetime: "Ovejas totales",
      manual: "Contadas a mano",
      reset: "Reiniciar progreso",
      resetConfirm: "Reiniciar ovejas, contadores y mejoras?",
      subtitle: "Mantén la habitacion tranquila.",
      title: "Menu",
    },
    orientation: {
      message: "Pon el telefono vertical y acomodate.",
    },
    purchases: {
      buy: "Comprar",
      complete: "Completo",
      cost: "{amount} ovejas",
      interval: "Cada {time}",
      locked: "Compra un contador primero.",
      nextUpgrade: "Siguiente mejora",
      owned: "Tienes {count}",
      production: "{amount}/min",
      subtitle: "Ayudantes somnolientos cuentan mientras la oveja sigue.",
      title: "Compras",
      upgrade: "Mejorar",
      upgradeEffect: "+{percent} ritmo",
    },
    stats: {
      available: "Disponibles",
      next: "Siguiente",
      rate: "Por min",
    },
    status: {
      auto: "+{amount} contadas en silencio.",
      bought: "{name} ya cuenta.",
      correct: "Bien. {number} pasa flotando.",
      notEnough: "Faltan {amount} ovejas.",
      ready: "Suavemente.",
      reset: "El campo vuelve al silencio.",
      upgraded: "{name} va mas suave y rapido.",
      wrong: "Intenta esa oveja otra vez.",
    },
    tabs: {
      keypad: "Teclado",
      menu: "Menu",
      purchases: "Compras",
    },
    upgrades: {
      names: {
        level1: "Paso Suave I",
        level2: "Paso Suave II",
        level3: "Paso Suave III",
        level4: "Paso Suave IV",
        level5: "Paso Suave V",
        level6: "Paso Suave VI",
      },
    },
  },
  "pt-BR": {
    accessibility: {
      jumpZone: "Zona de salto das ovelhas",
      keypad: "Teclado personalizado",
      keyStats: "Dados principais",
      tabs: "Abas do jogo",
    },
    app: {
      title: "Contador de Ovelhas",
    },
    autoclickers: {
      names: {
        tier1: "Contador I",
        tier2: "Contador II",
        tier3: "Contador III",
        tier4: "Contador IV",
        tier5: "Contador V",
        tier6: "Contador VI",
        tier7: "Contador VII",
        tier8: "Contador VIII",
      },
      descriptions: {
        tier1: "Um toque leve a cada sessenta segundos.",
        tier2: "Um ritmo suave a cada seis segundos.",
        tier3: "Uma ajuda mais rapida para contar em calma.",
        tier4: "Um passo macio pelo pasto.",
        tier5: "Um fluxo calmo de ovelhas contadas.",
        tier6: "Um sussurro quase constante.",
        tier7: "Uma ajuda de sono profundo.",
        tier8: "Um motor de contagem ao luar.",
      },
    },
    game: {
      prompt: "Conte o numero na ovelha.",
    },
    keypad: {
      back: "Voltar",
      clear: "Limpar",
      count: "Contar",
      entry: "Entrada",
      empty: "...",
    },
    menu: {
      auto: "Auto contadas",
      build: "Build {version}",
      language: "Idioma",
      lifetime: "Ovelhas totais",
      manual: "Contadas a mao",
      reset: "Reiniciar progresso",
      resetConfirm: "Reiniciar ovelhas, contadores e melhorias?",
      subtitle: "Mantenha o quarto quieto.",
      title: "Menu",
    },
    orientation: {
      message: "Vire o celular para vertical e acomode-se.",
    },
    purchases: {
      buy: "Comprar",
      complete: "Completo",
      cost: "{amount} ovelhas",
      interval: "A cada {time}",
      locked: "Compre um contador primeiro.",
      nextUpgrade: "Proxima melhoria",
      owned: "Voce tem {count}",
      production: "{amount}/min",
      subtitle: "Ajudantes sonolentos contam enquanto a ovelha segue.",
      title: "Compras",
      upgrade: "Melhorar",
      upgradeEffect: "+{percent} ritmo",
    },
    stats: {
      available: "Disponiveis",
      next: "Proxima",
      rate: "Por min",
    },
    status: {
      auto: "+{amount} contadas no silencio.",
      bought: "{name} ja esta contando.",
      correct: "Certo. {number} passa devagar.",
      notEnough: "Faltam {amount} ovelhas.",
      ready: "Com calma.",
      reset: "O campo ficou quieto de novo.",
      upgraded: "{name} ficou mais suave e rapido.",
      wrong: "Tente essa ovelha de novo.",
    },
    tabs: {
      keypad: "Teclado",
      menu: "Menu",
      purchases: "Compras",
    },
    upgrades: {
      names: {
        level1: "Passo Macio I",
        level2: "Passo Macio II",
        level3: "Passo Macio III",
        level4: "Passo Macio IV",
        level5: "Passo Macio V",
        level6: "Passo Macio VI",
      },
    },
  },
};

function lookup(language: LanguageCode, key: string): string | null {
  const parts = key.split(".");
  let current: TranslationLeaf | TranslationNode | undefined = TRANSLATIONS[language];

  for (const part of parts) {
    if (!current || typeof current === "string") {
      return null;
    }
    current = current[part];
  }

  return typeof current === "string" ? current : null;
}

export function resolveLanguage(candidate: string | null | undefined): LanguageCode {
  if (candidate && LANGUAGE_CODES.includes(candidate as LanguageCode)) {
    return candidate as LanguageCode;
  }

  const prefix = candidate?.split("-")[0]?.toLowerCase();
  if (prefix === "es") {
    return "es-ES";
  }

  if (prefix === "pt") {
    return "pt-BR";
  }

  return "en-US";
}

export function translate(language: LanguageCode, key: string, params?: Record<string, string | number>): string {
  const template = lookup(language, key) ?? lookup("en-US", key) ?? key;
  if (!params) {
    return template;
  }

  return template.replace(/\{(\w+)\}/g, (_, token: string) => String(params[token] ?? `{${token}}`));
}

export function applyTranslations(language: LanguageCode, root: ParentNode = document): void {
  document.documentElement.lang = language;
  document.title = translate(language, "app.title");

  for (const element of root.querySelectorAll<HTMLElement>("[data-i18n]")) {
    const key = element.dataset.i18n;
    if (key) {
      element.textContent = translate(language, key);
    }
  }

  for (const element of root.querySelectorAll<HTMLElement>("[data-i18n-aria-label]")) {
    const key = element.dataset.i18nAriaLabel;
    if (key) {
      element.setAttribute("aria-label", translate(language, key));
    }
  }
}
