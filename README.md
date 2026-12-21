# 2027 Chapter

> Write your year, one chapter at a time.

A personal goal planner: set big goals for the year, split the year into
**chapters** of 2–3 months with short-term goals, and plan each **day** with a to-do list.
Your plan is saved only on your own device.

**Features (version 1):** a greeting with your name and a daily quote · yearly goals with
categories · chapters with dates you can edit · chapter goals · a daily to-do list · habits
with streaks · progress bars and celebrations · end-of-chapter review · "Plan with AI"
(with your own Anthropic API key) · backup, restore and delete-all · light/dark theme.

**Live app:** https://2027-chapter.vercel.app — open it on any phone or laptop and install it
(see below). Every push to this repository's main branch goes live automatically on Vercel.

See [PLAN.md](PLAN.md) for the full plan and roadmap.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

## Install it as an app

2027 Chapter is an installable web app (PWA): it gets its own icon, opens full screen and
works offline. Open https://2027-chapter.vercel.app, then:

- **Android / Chrome / Edge (Windows, Mac, Linux, ChromeOS):** Settings → "Install app", or the
  install icon in the address bar.
- **iPhone / iPad:** open it in Safari → Share → Add to Home Screen.
- **Mac Safari:** File → Add to Dock.

To try it on your own computer before it is online: `npm install`, `npm run build`,
`npm run preview`, open http://localhost:4173 in Chrome or Edge, and click the install icon.

Play Store / App Store versions can wrap this same app later (see PLAN.md).

## Other commands

| Command | What it does |
|---|---|
| `npm run build` | Checks the TypeScript and builds the site into `dist/` |
| `npm run preview` | Serves the built site locally, with the same security headers as online |
| `npm test` | Runs the unit tests |
| `npm run lint` | Checks the code for common mistakes |

## Project layout

```
src/
  main.tsx          app start: router + global styles
  App.tsx           the list of pages
  index.css         Tailwind, fonts, accent colour, dark mode
  components/       screens' building blocks (dialogs, cards, timeline, task list…)
  pages/            Year, Chapters, Today, Settings
  hooks/            theme and progress helpers
  store/            the plan (Zustand, saved in localStorage), AI key, toasts
  lib/              pure logic + tests: plan, chapters, tasks, habits, progress,
                    reviews, backup, AI prompt/cleaning (aiPlan.ts)
  lib/aiClient.ts   the only file that calls the Claude API (loaded only when used)
public/
  theme-init.js     sets dark mode before the page paints
  manifest.webmanifest, icons/   app name and icons for installing
  sw.js             service worker: lets the app open offline
vercel.json         hosting: page routing + security headers (CSP)
```

## Privacy and security

- Everything is stored in the browser (`localStorage`). There is no server and no database,
  so the developer cannot see or change anyone's plan.
- "Plan with AI" sends one goal and the chapter dates straight from the browser to Anthropic,
  using the user's own API key. The user sees exactly what is sent first, and nothing is saved
  until they accept it. The key is kept apart from the plan and is never in a backup.
- A strict Content Security Policy only lets the page load its own files and talk to
  `api.anthropic.com`.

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
- [x] Step 10 — polish: backup/restore, security headers, final checks (**version 1 done**)
