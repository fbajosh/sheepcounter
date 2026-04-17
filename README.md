# Sheep Counter

Sheep Counter is a mobile portrait idle game for counting sheep. Type the number on the jumping sheep with the in-app keypad, spend counted sheep on autoclickers, and let upgrades make each helper count faster.

Live path target: `appmogged.com/sheepcounter`

## Current Build

- static TypeScript app built with Vite
- portrait-first mobile layout with custom keypad, purchases, and menu tabs
- localStorage persistence for sheep, counters, upgrades, language, and idle carry
- configurable economy formulas in [`src/economy.ts`](./src/economy.ts)
- lightweight i18n support for English, Spanish, and Portuguese
- PWA manifest and service worker for install/offline app shell support
- GitHub Actions deploy workflow matching the Appmogged SSH sync pattern

## Economy Hooks

The economy is intentionally data-driven:

- `AUTOCLICKER_TIER_COUNT`: number of autoclicker tiers
- `UPGRADES_PER_TIER`: upgrade count per tier
- `baseCostForTier()`: first unit cost by tier
- `autoclickerCost()`: repeat purchase scaling
- `intervalSecondsForTier()`: autoclick speed by tier
- `upgradeEffectPercent()`: per-upgrade performance increase
- `upgradeCost()`: upgrade pricing

Tier 1 starts at one count every `60` seconds. Each next tier is `10x` faster and has a first-unit cost `10x` higher than the previous tier.

## Local Development

Install dependencies:

```bash
npm install
```

Run the dev server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the build:

```bash
npm run preview
```

## Deployment

Production deploys are handled by [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml).

The Vite production base path is `/sheepcounter/`. The workflow expects the same deployment secrets as the sibling games:

- `DEPLOY_SSH_HOST`
- `DEPLOY_SSH_USER`
- `DEPLOY_SSH_PORT`
- `DEPLOY_SSH_KEY`
- `DEPLOY_SSH_KNOWN_HOSTS`
- `DEPLOY_TARGET_DIR`
