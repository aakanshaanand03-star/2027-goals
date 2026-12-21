# 2027 Goals Planner — Project Plan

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
| Which year? | Built for any year, defaulting to 2027. |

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
4. **Settings** — phase template, categories, theme (light/dark), export/import.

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
| AI | **Claude API**, called from one small **Vercel serverless function** | The API key must stay secret, so it lives on the server, never in the browser code. The function asks Claude for a structured JSON answer (phase goals + tasks + habits) that the app turns into cards. |
| Hosting | **Vercel** | Free, deploys from GitHub on every push, and runs the AI function. |
| Storage v2 | **Supabase** (Postgres + login) | Accounts and sync across devices. |
| Tests | **Vitest** + **Playwright** | Unit tests for phase/streak/progress rules; one end-to-end test of the main flow. |

The storage is hidden behind one small "repository" module, so switching from
localStorage to Supabase later changes one file, not the whole app.

**Why AI needs a tiny server even in a "browser-only" app:** anyone can read the code
a website sends to the browser. If the Claude API key were in that code, anyone could
copy it and use it at your cost. So the app's data stays in the browser, but the
single "ask Claude" request goes through a small function on Vercel that keeps the key.
Without the key set up, the rest of the app still works; the ✨ button just shows a
friendly "AI not set up" message.

---

## 9. Build roadmap (version 1)

| Step | Deliverable |
|---|---|
| 1 | Project setup (Vite, React, TS, Tailwind, Framer Motion), clean layout with the 3 tabs, light/dark theme |
| 2 | Categories + yearly goals: add / edit / delete, saved in localStorage |
| 3 | Phases: templates, custom dates with the no-gap/no-overlap rules, timeline bar |
| 4 | Phase goals linked to yearly goals |
| 5 | Today view: daily tasks, link to phase goals, move to tomorrow, greeting + daily quote |
| 6 | Habits & streaks |
| 7 | Progress calculation, animated progress bars, confetti and streak celebrations |
| 8 | Phase review + carry unfinished goals forward |
| 9 | AI goal breakdown: Vercel function + review-and-accept screen |
| 10 | Polish: empty states, mobile layout, reduce-motion support, export/import, tests → deploy (**version 1 done**) |

Then version 2 (accounts with Supabase, weekly layer, stats, reminders), then version 3 (AI coach).

---

## 10. Still open

- **App name** (ideas: "Stride 2027", "Yearline", "North Star").
- **Accent colour** (e.g. calm indigo, fresh green, or warm coral).
- **Claude API key**: needed only for step 9; can be set up when we get there.
