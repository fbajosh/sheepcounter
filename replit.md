# Sheep Counting Game

A playful, mobile-first sheep counting game with a Nintendo-inspired cartoony aesthetic. Count animated sheep as they stroll across the screen, inputting numbers (or T9 words) on a custom keypad before each sheep escapes.

---

## Table of Contents

- [Gameplay](#gameplay)
- [Game Modes](#game-modes)
- [Scoring](#scoring)
- [Settings](#settings)
- [Themes](#themes)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Data & Persistence](#data--persistence)
- [Running Locally](#running-locally)

---

## Gameplay

Sheep appear on the left side of the screen and walk to the right. Each sheep carries a number (or word) in a bubble above its head. Your job is to type the correct number using the on-screen keypad and press **Enter** before the sheep exits the screen.

- **Correct answer**: The sheep does a happy exit and your score goes up.
- **Wrong answer**: Counts as a miss immediately.
- **Sheep escapes**: Counts as a miss (unless Repeat on Miss is enabled — see below).
- **Fast Forward**: After a correct answer, hold the green Enter button to speed up the sheep's exit animation and start the next round sooner.

The game is designed for portrait orientation on mobile devices, though it works in any browser.

---

## Game Modes

### Count Mode (Default)
Sheep are numbered sequentially starting from 1. Each correct answer increments the counter by one. Miss a sheep and the count continues from the next number (or repeats, depending on settings).

### Random Mode
Each sheep carries a random number between **1 and 200**. No two consecutive sheep are guaranteed to share a number. Good for practicing quick mental recognition across the full range.

### T9 Word Mode
Sheep carry a **3 or 4-letter word** instead of a number. Use the numeric keypad to type the T9 equivalent — the same digit-per-letter mapping used on classic mobile phones.

**T9 mapping:**

| Key | Letters     |
|-----|-------------|
| 2   | A B C       |
| 3   | D E F       |
| 4   | G H I       |
| 5   | J K L       |
| 6   | M N O       |
| 7   | P Q R S     |
| 8   | T U V       |
| 9   | W X Y Z     |

Example: **THE** → `8` `4` `3`

Enable **Show T9 Letters** in Settings to display the letter labels on each keypad button.

**Word bank (3-letter words):** THE, AND, FOR, ARE, BUT, NOT, YOU, ALL, ANY, CAN

**Word bank (4-letter words):** JUMP, WALK, PLAY, TIME, FAST, SLOW, BLUE, PINK, GAME, READ, HIGH, DEEP, COOL, WARM, SNOW, RAIN, BIRD, FISH, TREE, STAR

---

## Scoring

| Event | Effect |
|---|---|
| Correct guess (Enter pressed) | +1 Hit, +1 Sheep counted |
| Wrong guess (Enter pressed) | +1 Miss — always immediate |
| Sheep exits uncounted (Continue on Miss mode) | +1 Miss |
| Sheep exits uncounted (Repeat on Miss mode) | No penalty — same target repeats |

**Accuracy** = `Hits ÷ (Hits + Misses)`

In Repeat on Miss mode, letting a sheep exit without guessing is not penalized — only typing a wrong answer counts against you. This makes Repeat on Miss a safe practice mode.

### Stats Tracked

**Session stats** (reset each session / on tab blur):
- Sheep counted this session
- Accuracy %
- Elapsed time

**All-time stats** (persisted to the database):
- Total sheep ever counted
- Total time spent playing

---

## Settings

Open the gear icon to access the Settings panel.

| Setting | Description |
|---|---|
| **Game Mode** | Switch between Count, Random, and T9 Word modes |
| **Game Speed** | Slow (5 s), Medium (3 s), or Fast (2 s) crossing time per sheep |
| **Continue on Miss** | When ON, a new sheep appears even if the previous one escaped. When OFF (Repeat on Miss), the same number/word repeats until answered correctly |
| **Varying Arrival** | Adds randomness to the spawn interval so sheep don't appear on a fixed beat |
| **Show T9 Letters** | Displays letter labels on keypad buttons (T9 mode only) |
| **Night Mode** | Switches the UI to a high-contrast dark theme |
| **Auto Night Mode** | Automatically enables Night Mode between **9 PM and 5 AM** |

All settings are saved in `localStorage` and restored on next visit.

---

## Themes

### Day Theme
Bright sky-blue background with white clouds, green grass strip, and cheerful pastel tones. Keypad uses clean white/light styling.

### Night Theme
High-contrast black background with deep red and stone accent tones. Designed to be easy on the eyes in a dark room. Activates automatically during overnight hours (9 PM – 5 AM) when Auto Night Mode is on.

---

## Architecture

The game is a full-stack TypeScript application.

```
Browser (React + Vite)  ←→  Express API  ←→  PostgreSQL
```

### Frontend
- **React 18** with TypeScript
- **Vite** for bundling and HMR during development
- **Wouter** for lightweight client-side routing
- **TanStack React Query** for server state (stats fetching/posting)
- **Framer Motion** for sheep movement animations
- **Tailwind CSS** for styling with a custom playful theme
- **shadcn/ui** (Radix UI-based) for modal dialogs and UI primitives
- **Fonts**: Fredoka One (display), Nunito (body), JetBrains Mono (numbers/input)

### Backend
- **Node.js** with **Express**
- **TypeScript** via `tsx` (dev) and `esbuild` (production build)
- **Drizzle ORM** for type-safe database access
- **node-postgres (pg)** connection pool

### Shared Code (`/shared`)
- `schema.ts` — Drizzle table definitions, Zod schemas, and TypeScript types shared between client and server
- `routes.ts` — API route path constants

---

## Project Structure

```
├── client/
│   └── src/
│       ├── pages/
│       │   └── Game.tsx          # Main game logic and state
│       ├── components/
│       │   ├── Sheep.tsx         # Animated sheep SVG + movement
│       │   ├── Keypad.tsx        # Custom numeric keypad
│       │   ├── StatsBar.tsx      # Session and all-time stats display
│       │   └── SettingsModal.tsx # Settings panel
│       ├── lib/
│       │   ├── t9.ts             # T9 word bank and mapping helpers
│       │   └── queryClient.ts    # TanStack Query client + apiRequest
│       ├── hooks/
│       │   └── use-stats.ts      # Stats fetch/update hooks
│       └── index.css             # Global styles and CSS variables
├── server/
│   ├── index.ts                  # Express app entry point
│   ├── routes.ts                 # API route handlers
│   └── storage.ts                # Database access layer (IStorage)
├── shared/
│   ├── schema.ts                 # Drizzle schema + Zod types
│   └── routes.ts                 # Route path constants
└── vite.config.ts
```

---

## Data & Persistence

### Database Schema

A single `game_stats` table with one row (ID = 1) stores global all-time stats:

| Column | Type | Description |
|---|---|---|
| `id` | serial (PK) | Always 1 |
| `total_sheep` | integer | Cumulative sheep counted across all sessions |
| `total_time` | integer | Cumulative seconds of play time |

### API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/stats` | Fetch current global stats |
| `POST` | `/api/stats` | Add session stats to global totals |

Stats are posted to the server when the browser tab loses focus, effectively acting as an auto-save on session end.

---

## Running Locally

The project uses a single workflow that starts both the backend Express server and the Vite frontend dev server together.

```bash
npm run dev
```

The app will be available at `http://localhost:5000`.

To push the database schema:

```bash
npm run db:push
```

Environment variables required:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `SESSION_SECRET` | Secret used for session management |
