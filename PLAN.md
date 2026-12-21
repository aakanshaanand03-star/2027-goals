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

## 2. Features

### MVP (version 1 — build first)

| Area | What the user can do |
|---|---|
| **Year view** | Add / edit / delete yearly goals with title, "why it matters", category, and target (e.g. "10 km"). See a progress bar per goal. |
| **Phases** | Split 2027 into N chunks. Pick a template (4 × 3 months, 6 × 2 months) or set custom start/end dates. Rename phases ("Foundation", "Build", "Launch"). |
| **Phase goals** | Inside each phase, add short-term goals and link each to a yearly goal. Mark them done. |
| **Today view** | Daily to-do list for any date: add, tick off, delete, reorder. Link a task to a phase goal. Unfinished tasks can be moved to tomorrow. |
| **Timeline** | A horizontal bar of the year showing phases and "you are here" marker. |
| **Save data** | Data stays saved after closing the browser. |

### Version 2 (after MVP works)

- **Categories with colours**: Career, Health, Learning, Finance, Relationships, Personal.
- **SMART goal helper**: prompts that make goals Specific, Measurable, Achievable, Relevant, Time-bound.
- **Phase review**: at the end of each phase, a short form (what worked, what didn't,
  what to carry forward), and a button to roll unfinished goals into the next phase.
- **Habits & streaks**: recurring daily items (e.g. "Read 20 min") with a streak counter.
- **Weekly layer (optional)**: a weekly focus between the phase and the day.
- **Dashboard stats**: % of year elapsed vs % of goals complete, tasks completed per week chart.
- **Accounts & sync**: log in and use the same data on phone and laptop.
- **Reminders**: browser/phone notification for the day's plan.
- **Export**: download your plan as PDF or JSON.

### Version 3 (the AI layer)

- **AI goal breakdown**: write "I want to get a data-science job by December" and
  Claude suggests phase goals and starter daily tasks — the user accepts or edits.
- **AI weekly coach**: a summary of what you did, where you're behind, and one suggestion.
- **Natural-language task entry**: "gym tomorrow 7am, linked to fitness goal".

---

## 3. Rules the app must follow (validation)

1. Phases must stay inside 2027 (Jan 1 – Dec 31).
2. Phases must not overlap. When the user moves one phase's end date, the next phase's
   start date moves with it, so there are no gaps.
3. Each phase is at least 2 weeks long (prevents accidental tiny phases).
4. Deleting a yearly goal asks what to do with the phase goals linked to it
   (unlink them or delete them).
5. A daily task's date decides which phase it belongs to — the user never has to pick that.

---

## 4. Data model

```
YearlyGoal   { id, title, why, category, target, status, createdAt }
Phase        { id, name, startDate, endDate, order, focus }
PhaseGoal    { id, phaseId, yearlyGoalId?, title, measure, status }
Task         { id, date, title, done, phaseGoalId?, priority, order }
Reflection   { id, phaseId? | date?, text }          (version 2)
Habit        { id, title, yearlyGoalId?, daysDone[] } (version 2)
```

Progress is **calculated, not stored**:
- PhaseGoal progress = done tasks ÷ linked tasks (or manual if no tasks are linked)
- YearlyGoal progress = average of its linked phase goals

---

## 5. Screens

1. **Home / Year** — yearly goals as cards with progress bars + the year timeline.
2. **Phase** — one phase at a time; its goals grouped by yearly goal; date editor.
3. **Today** — the daily list, a date picker, and the current phase's goals on the
   side so you can link tasks quickly.
4. **Settings** — phase template, theme (light/dark), export/import.

Mobile-first layout: bottom tab bar (Year · Phases · Today) on phones, side bar on desktop.

---

## 6. Tech stack (recommended)

| Layer | Choice | Why |
|---|---|---|
| UI | **React + TypeScript**, built with **Vite** | Most-used frontend stack; TypeScript catches mistakes early; great for placements. |
| Styling | **Tailwind CSS** | Fast to style, consistent, responsive by default. |
| State | **Zustand** | Simple store for goals/phases/tasks. |
| Dates | **date-fns** | Reliable date maths for phases and days. |
| Storage v1 | **localStorage** | No server needed; works offline. |
| Storage v2 | **Supabase** (Postgres + login) | Free tier, accounts, sync across devices. |
| Hosting | **Vercel** | Free, deploys from GitHub on every push. |
| AI v3 | **Claude API** | Goal breakdown and weekly coaching. |
| Tests | **Vitest** + **Playwright** | Unit tests for date/phase rules; one end-to-end test of the main flow. |

The storage is hidden behind one small "repository" module, so switching from
localStorage to Supabase later changes one file, not the whole app.

---

## 7. Build roadmap

| Step | Deliverable |
|---|---|
| 1 | Project setup (Vite, React, TS, Tailwind), layout with the 3 tabs |
| 2 | Yearly goals: add / edit / delete, saved in localStorage |
| 3 | Phases: templates, custom dates with the no-gap/no-overlap rules, timeline bar |
| 4 | Phase goals linked to yearly goals |
| 5 | Today view: daily tasks, link to phase goals, move to tomorrow |
| 6 | Progress calculation + dashboard bars |
| 7 | Polish: dark mode, empty states, mobile layout, tests → deploy to Vercel (**MVP done**) |
| 8 | Version 2: accounts with Supabase, reviews, habits, stats |
| 9 | Version 3: Claude-powered goal breakdown and weekly coach |

---

## 8. Open decisions

- **Single device or accounts from day one?** (Recommended: start with localStorage, add accounts in v2.)
- **Weekly layer**: include in MVP or later? (Recommended: later.)
- **Name and look**: app name, colour theme, minimal vs playful.
- **Only 2027, or reusable for any year?** (Recommended: build for any year, default to 2027.)
