# 2027 Chapter — Project Plan

> *Write your year, one chapter at a time.*

A personal planning web app where one person sets goals for 2027 and breaks them
down from the **whole year → custom-length phases (2–3 months) → each day**.

---

## 1. The core idea: three levels, one thread

```
YEAR 2027  ── long-term goals ("Get a software job", "Run a 10K", "Save ₹1,00,000")
   │
   ├── PHASE 1 (Jan 1 – Mar 15)   ← start/end dates editable by the user
   │      └── short-term goals, each linked to a yearly goal
   │             └── DAILY TO-DOs, each optionally linked to a short-term goal
   ├── PHASE 2 (Mar 16 – May 31)
   ├── PHASE 3 ...
   └── PHASE N (… – Dec 31)
```

The most important design choice: **every level links to the one above it.**
A daily task like "Solve 3 LeetCode problems" links to the phase goal
"Finish 150 DSA problems", which links to the yearly goal "Get a software job".
That link lets the app show *real progress*: finishing daily tasks moves the
phase goal forward, and finishing phase goals moves the yearly goal forward.

---

## 2. Decisions made

| Question | Decision |
|---|---|
| Where is data saved? | **In the browser first** (localStorage). Accounts and sync come in version 2. |
| Weekly level? | **Later.** Version 1 is year → phases → days. |
| Extras in version 1 | **Goal categories, habits & streaks, phase review, AI goal breakdown.** |
| Look and feel | **Clean and minimal, with smooth animations and gentle motivation.** |
| App name | **2027 Chapter** — the year is the book, each phase is a chapter, each day is a page. In the app, phases are called **chapters** ("Chapter 1: Foundation"). |
| Greeting | On first open the app asks the user's name. Every time the app is opened it greets them ("Hello, Ankita 👋") with a time-of-day message and the quote of the day. |
| Which year? | Built for any year, defaulting to 2027. |
| Who can see/edit a plan? | **Only the user.** The developer controls the code, never the data (section 9). |
| Who pays for AI? | **The user, with their own API key.** The developer's key is never used (section 9.3). |

---

## 3. Features

### Version 1 (MVP)

| Area | What the user can do |
|---|---|
| **Year view** | Add / edit / delete yearly goals with title, "why it matters", category, and target (e.g. "10 km"). See a progress bar per goal. |
| **Goal categories** | Each yearly goal has a colour-coded category: Career, Health, Learning, Finance, Relationships, Personal (user can add their own). Filter by category. |
| **Phases** | Split the year into N chunks. Pick a template (4 × 3 months, 6 × 2 months) or set custom start/end dates. Rename phases ("Foundation", "Build", "Launch"). |
| **Phase goals** | Inside each phase, add short-term goals and link each to a yearly goal. Mark them done. |
| **Phase review** | When a phase ends (or any time), fill a short review: what worked, what didn't, what to carry forward. Unfinished phase goals can be moved into the next phase with one click. |
| **Today view** | Daily to-do list for any date: add, tick off, delete, reorder. Link a task to a phase goal. Unfinished tasks can be moved to tomorrow. |
| **Habits & streaks** | Repeating daily items (e.g. "Read 20 min", "Gym") shown on the Today view, with a 🔥 streak counter and a small calendar of done days. A habit can link to a yearly goal. |
| **AI goal breakdown** | On a yearly goal, press "✨ Break it down". Claude suggests phase goals for each phase and a few starter daily tasks/habits. The user ticks the ones to keep, edits them, and saves. Nothing is added without the user's approval. |
| **Timeline** | A horizontal bar of the year showing phases and a "you are here" marker. |
| **Save data** | Data stays saved after closing the browser; export/import as a JSON file as a backup. |

### Version 2

- **Accounts & sync** with Supabase: log in, use the same plan on phone and laptop.
- **Weekly layer**: a weekly focus between the phase and the day.
- **Dashboard stats**: % of year passed vs % of goals done, tasks completed per week chart.
- **Reminders**: browser/phone notification for the day's plan.
- **Export as PDF**.

### Version 3 (more AI)

- **AI weekly coach**: summary of the week, where you're behind, and one suggestion.
- **Natural-language task entry**: "gym tomorrow 7am, linked to fitness goal".
- **AI phase-review helper**: turns your review notes into next-phase goals.

---

## 4. Design: clean, animated, motivating

**Clean**
- Lots of white space, one font (Inter), soft rounded cards, light shadows.
- One accent colour plus the category colours. Light and dark mode.

**Animations** (with Framer Motion; kept short, 150–300 ms)
- Ticking a task: checkbox fills, text strikes through, card gently fades/slides.
- Progress bars grow smoothly when progress changes.
- Finishing all of today's tasks: a small confetti burst 🎉.
- Streak milestones (7, 30, 100 days): a short flame/badge animation.
- Page changes slide softly; new items pop in.
- Respects the system "reduce motion" setting for people who prefer less animation.

**Gentle motivation**
- A greeting on the Today view: "Good morning! 3 tasks to go."
- A short motivational quote that changes each day (from a built-in list, no internet needed).
- Encouraging messages instead of guilt: "2 of 5 done — nice momentum!",
  never "You failed 3 tasks".
- On each yearly goal card, the "why it matters" line is shown, to remind the user
  of their reason.
- Year countdown: "You're 12% through 2027 — and 18% through your goals. Ahead of schedule!"

---

## 5. Rules the app must follow (validation)

1. Phases must stay inside the chosen year (Jan 1 – Dec 31).
2. Phases must not overlap. When the user moves one phase's end date, the next phase's
   start date moves with it, so there are no gaps.
3. Each phase is at least 2 weeks long (prevents accidental tiny phases).
4. Deleting a yearly goal asks what to do with the phase goals and habits linked to it
   (unlink them or delete them).
5. A daily task's date decides which phase it belongs to — the user never has to pick that.
6. A streak counts consecutive days a habit was done; missing a day resets it
   (the best-ever streak is kept and shown too).

---

## 6. Data model

```
YearlyGoal   { id, title, why, categoryId, target, status, createdAt }
Category     { id, name, colour }
Phase        { id, name, startDate, endDate, order, focus }
PhaseGoal    { id, phaseId, yearlyGoalId?, title, measure, status }
Task         { id, date, title, done, phaseGoalId?, priority, order }
Habit        { id, title, yearlyGoalId?, doneDates[], createdAt }
PhaseReview  { id, phaseId, wentWell, didntWork, carryForward, createdAt }
```

Calculated, not stored:
- PhaseGoal progress = done tasks ÷ linked tasks (or manual if no tasks are linked)
- YearlyGoal progress = average of its linked phase goals
- Habit streak = count of consecutive days in `doneDates` up to today

---

## 7. Screens

1. **Home / Year** — yearly goals as cards (category colour, progress bar, "why"),
   the year timeline, and the "% of year vs % of goals" line.
2. **Phases** — one phase at a time; its goals grouped by yearly goal; date editor;
   "Review this phase" button.
3. **Today** — greeting + quote, habits row with streaks, the daily list, a date picker,
   and the current phase's goals on the side so tasks can be linked quickly.
4. **Settings** — phase template, categories, theme (light/dark), export/import, AI key.

Mobile-first layout: bottom tab bar (Year · Phases · Today) on phones, side bar on desktop.

---

## 8. Tech stack

| Layer | Choice | Why |
|---|---|---|
| UI | **React + TypeScript**, built with **Vite** | Most-used frontend stack; TypeScript catches mistakes early. |
| Styling | **Tailwind CSS** | Fast to style, consistent, responsive by default. |
| Animation | **Framer Motion** + **canvas-confetti** | Smooth, simple animations and the celebration burst. |
| State | **Zustand** | Simple store for goals, phases, tasks and habits. |
| Dates | **date-fns** | Reliable date maths for phases, days and streaks. |
| Storage v1 | **localStorage** | No server or login needed; works offline. |
| AI | **Claude API**, with the **user's own API key** (see section 9) | No server and no cost to the developer. The app asks Claude for a structured JSON answer (phase goals + tasks + habits) that it turns into cards. |
| Hosting | **Vercel** | Free, deploys from GitHub on every push. Serves the app only; it stores no user data. |
| Storage v2 | **Supabase** (Postgres + login) | Accounts and sync across devices. |
| Tests | **Vitest** + **Playwright** | Unit tests for phase/streak/progress rules; one end-to-end test of the main flow. |

The storage is hidden behind one small "repository" module, so switching from
localStorage to Supabase later changes one file, not the whole app.

---

## 9. Privacy, security and cost protection

Two promises the app makes:

1. **Only the user can see and edit their plan.** The developer cannot read or change it.
2. **Nobody can run up costs on the developer's account.**

### 9.1 The user's data belongs to the user

| Version | How it is protected |
|---|---|
| **v1 (browser only)** | All goals, phases, tasks, habits and reviews are saved **only on the user's own device** (localStorage / IndexedDB). They are never sent to any server, so the developer has nothing to see or edit. Export/import of a JSON file is the user's backup. |
| **v2 (accounts & sync)** | Supabase login + **Row Level Security (RLS)**: the database itself refuses any request to read or write a row unless it belongs to the logged-in user. On top of that, **end-to-end encryption**: the plan is encrypted in the browser (AES-GCM, Web Crypto API) with a key made from a passphrase only the user knows, before it is uploaded. The database (and the developer who owns it) only ever holds scrambled text. If anyone changes that text, decryption fails and the app warns the user, so the data cannot be secretly edited either. |

Trade-off to accept: with end-to-end encryption, a **forgotten passphrase cannot be recovered**
by the developer. The app will show a one-time recovery code at sign-up for the user to keep.

### 9.2 The developer controls the code, not the data

**Hard rule: there is no developer or admin access to anyone's plan.** Concretely:

- **No admin panel** and no "edit user" feature. The app has no screen, API or database
  query that lets the developer (or anyone other than the logged-in user) add, change or
  delete a user's goals, phases, tasks, habits, reviews or profile details.
- **No remote edits.** The app never downloads instructions or content that change a user's
  saved data. Templates, quotes and categories are only *suggestions* the user chooses to add.
- **Every change comes from the user's own action** on their own device (typing, ticking,
  dragging, importing their own backup, or accepting an AI suggestion).
- **AI suggestions are never auto-saved.** The user reviews and accepts each one.
- **Open-source code**, so anyone can check that these rules are true.

Code vs data:

- Only the developer can change the app's **code** (GitHub repo with protected `main`
  branch; Vercel deploys only from that repo).
- Code updates never touch user data; saved data has a version number, and the app
  upgrades old data on the user's device when it loads.
- No analytics, trackers or third-party scripts.
- A strict **Content Security Policy** so injected scripts cannot run and steal data or keys.

### 9.3 AI without cost to the developer: "bring your own key"

The developer's API key is **never** used by the app, so nobody can spend the developer's money.

- In **Settings → AI**, the user can paste **their own** Claude API key.
- The key is stored only in **their** browser (with a "don't remember, ask each time" option)
  and is sent only to Anthropic's API, directly from their browser.
- No key? The whole app still works; the ✨ button explains how to add one.
- Each AI request shows a short preview first ("This will use your API key — continue?"),
  and the app limits itself to a few requests per minute to avoid accidental repeats.
- Users should set a **monthly spend limit** on their own key in the Anthropic Console.

If, later, the developer wants to **pay for users' AI** instead, that needs a server and must
add: login required, a small daily limit per user (e.g. 5 breakdowns/day), a hard monthly
spend limit on the developer's key, and the key kept only as a secret on the server. That is
a version 2+ decision, not part of version 1.

---

## 10. Build roadmap (version 1)

| Step | Deliverable |
|---|---|
| 1 | Project setup (Vite, React, TS, Tailwind, Framer Motion), clean layout with the 3 tabs, light/dark theme |
| 2 | Welcome screen (name), greeting on every open, categories + yearly goals: add / edit / delete, saved in localStorage |
| 3 | Phases: templates, custom dates with the no-gap/no-overlap rules, timeline bar |
| 4 | Phase goals linked to yearly goals |
| 5 | Today view: daily tasks, link to phase goals, move to tomorrow, greeting + daily quote |
| 6 | Habits & streaks |
| 7 | Progress calculation, animated progress bars, confetti and streak celebrations |
| 8 | Phase review + carry unfinished goals forward |
| 9 | AI goal breakdown: Settings → AI (user's own key), request preview, review-and-accept screen |
| 10 | Polish: empty states, mobile layout, reduce-motion support, export/import, Content Security Policy, tests → deploy (**version 1 done**) |

**Status: steps 1–10 are done (version 1 complete).** Live at https://2027-chapter.vercel.app
(Vercel free plan, since 21 Dec 2026). A custom domain is not bought yet.

Then version 2 (accounts with Supabase + RLS + end-to-end encryption, weekly layer, stats,
reminders), then version 3 (AI coach).

---

## 11. Still open

- **Visual redesign** — the user wants a different look; do this now that all features are built.
- **More planning changes** — the user has more ideas for how planning should work.
- **App stores** — the app is now an installable PWA (works offline). Store versions need it
  online first. Play Store: wrap it as a Trusted Web Activity (Bubblewrap), Google Play developer
  account ($25 once). App Store: wrap it with Capacitor, needs a Mac with Xcode and the Apple
  Developer Program ($99 a year); Apple may reject apps that are mostly a website (guideline 4.2).
- **Custom domain** — if wanted, buy a domain (2027chapter.com was free
  in December 2026, about $11.90 a year).

- **Accent colour** (e.g. calm indigo, fresh green, or warm coral).
