# 2027 Chapter

> Write your year, one chapter at a time.

A personal goal planner: set big goals for the year, split the year into
**chapters** of 2–3 months with short-term goals, and plan each **day** with a to-do list.
Your plan is saved only on your own device.

See [PLAN.md](PLAN.md) for the full plan and roadmap.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

## Other commands

| Command | What it does |
|---|---|
| `npm run build` | Checks the TypeScript and builds the site into `dist/` |
| `npm run preview` | Serves the built site locally |
| `npm test` | Runs the unit tests |
| `npm run lint` | Checks the code for common mistakes |

## Project layout

```
src/
  main.tsx          app start: router + global styles
  App.tsx           the list of pages
  index.css         Tailwind, fonts, accent colour, dark mode
  components/       shared pieces: side bar, tab bar, cards, theme switcher
  pages/            Year, Chapters, Today, Settings
  hooks/useTheme.ts light / dark / system theme, saved on this device
  store/            the user's plan (Zustand), saved in this browser's localStorage
  lib/planData.ts   pure functions that change the plan + tests
  lib/quotes.ts     daily motivational lines
  lib/year.ts       date helpers (countdown, % of year, greeting) + tests
```

## Progress

- [x] Step 1 — setup, layout with tabs, light/dark theme
- [x] Step 2 — welcome + name greeting, categories, yearly goals
- [x] Step 3 — chapters with editable dates
- [x] Step 4 — chapter goals linked to yearly goals
- [x] Step 5 — Today: daily to-do list
- [x] Step 6 — habits and streaks
- [x] Step 7 — progress bars and celebrations
- [x] Step 8 — chapter review and carry forward
- [x] Step 9 — AI goal breakdown with your own Anthropic API key
- [ ] Step 10 — polish: export/import, security headers, final checks
