import { addChapterGoal } from './chapterGoals'
import { chapterLabel, sortChapters } from './chapters'
import { formatRange, type ISODate } from './dates'
import { addHabit } from './habits'
import { GOAL_TEXT_MAX, GOAL_TITLE_MAX, TASK_TITLE_MAX } from './planData'
import { addTask } from './tasks'
import { cleanText, newId } from './text'
import type { Category, Chapter, PlanData, YearlyGoal } from './types'

/**
 * AI goal breakdown, the parts that need no network: what we send, the shape we
 * ask for, cleaning what comes back, and adding what the user accepted.
 * Nothing here talks to the API (see aiClient.ts), so it can be tested offline.
 */

export const EXTRA_CONTEXT_MAX = 500
const GOALS_PER_CHAPTER = 3
const STEPS_PER_GOAL = 3
const HABITS_MAX = 3

/** What Claude returns (the schema that enforces it lives in aiSchema.ts). */
export type RawBreakdown = {
  chapters: { chapter: number; goals: { title: string; firstSteps: string[] }[] }[]
  habits: string[]
  tip: string
}

export type BreakdownPrompt = { system: string; user: string }

const SYSTEM_PROMPT = `You help a person plan one yearly goal in a goal-setting app called "2027 Chapter".
The year is split into chapters (blocks of a few weeks or months). Break the yearly goal into goals for each chapter, so that together they lead to the yearly goal, building step by step.

Guidelines:
- Give at most ${GOALS_PER_CHAPTER} goals per chapter. Fewer is fine. Skip a chapter if nothing fits.
- Each chapter goal is short (under 12 words), specific and measurable.
- For each chapter goal, give up to ${STEPS_PER_GOAL} first steps: small tasks that take under an hour.
- Suggest up to ${HABITS_MAX} simple daily habits that support the yearly goal.
- Be realistic for someone with a busy life. Write in plain, friendly English.
- Use only the chapter numbers in the list (earlier chapters have already ended).`

/** The exact text sent to Claude. Shown to the user before anything is sent. */
export function buildBreakdownPrompt(
  goal: YearlyGoal,
  category: Category | undefined,
  chapters: Chapter[],
  today: ISODate,
  extra: string,
): BreakdownPrompt {
  const sorted = sortChapters(chapters)
  const lines = [`Yearly goal: ${goal.title}`]
  if (goal.target) lines.push(`Target: ${goal.target}`)
  if (category) lines.push(`Area of life: ${category.name}`)
  if (goal.why) lines.push(`Why it matters: ${cleanText(goal.why, GOAL_TEXT_MAX)}`)
  lines.push('', 'Chapters:')
  for (const c of openChapters(sorted, today)) {
    const focus = c.focus ? ` — focus: ${c.focus}` : ''
    lines.push(`- ${chapterLabel(sorted, c)}, ${formatRange(c.startDate, c.endDate)}${focus}`)
  }
  const note = cleanText(extra, EXTRA_CONTEXT_MAX)
  if (note) lines.push('', `More about me: ${note}`)
  return { system: SYSTEM_PROMPT, user: lines.join('\n') }
}

/** Chapters worth planning: those that have not ended yet. */
export function openChapters(chapters: Chapter[], today: ISODate): Chapter[] {
  return sortChapters(chapters).filter((c) => c.endDate >= today)
}

export type SuggestedStep = { id: string; title: string; selected: boolean }
export type SuggestedGoal = { id: string; chapterId: string; title: string; selected: boolean; steps: SuggestedStep[] }
export type SuggestedHabit = { id: string; title: string; selected: boolean }
export type Suggestions = { goals: SuggestedGoal[]; habits: SuggestedHabit[]; tip: string }

/**
 * Turn Claude's reply into suggestions the user can review. Drops unknown chapter
 * numbers, empty or repeated text and anything over the limits, so a strange reply
 * can never put bad data into the plan.
 */
export function cleanSuggestions(raw: RawBreakdown, chapters: Chapter[], today: ISODate, makeId: () => string = newId): Suggestions {
  const sorted = sortChapters(chapters)
  const goals: SuggestedGoal[] = []
  const seenGoals = new Set<string>()

  for (const entry of raw.chapters) {
    const chapter = sorted[entry.chapter - 1]
    if (!chapter || chapter.endDate < today) continue
    let count = goals.filter((g) => g.chapterId === chapter.id).length
    for (const g of entry.goals) {
      const title = cleanText(g.title, GOAL_TITLE_MAX)
      const key = `${chapter.id}:${title.toLowerCase()}`
      if (!title || seenGoals.has(key) || count >= GOALS_PER_CHAPTER) continue
      seenGoals.add(key)
      count++
      const steps = unique(g.firstSteps.map((s) => cleanText(s, TASK_TITLE_MAX)))
        .slice(0, STEPS_PER_GOAL)
        .map((title) => ({ id: makeId(), title, selected: true }))
      goals.push({ id: makeId(), chapterId: chapter.id, title, selected: true, steps })
    }
  }

  const habits = unique(raw.habits.map((h) => cleanText(h, GOAL_TITLE_MAX)))
    .slice(0, HABITS_MAX)
    .map((title) => ({ id: makeId(), title, selected: true }))

  // Keep the chapter order of the plan, whatever order the reply used.
  const order = new Map(sorted.map((c, i) => [c.id, i]))
  goals.sort((a, b) => (order.get(a.chapterId) ?? 0) - (order.get(b.chapterId) ?? 0))

  return { goals, habits, tip: cleanText(raw.tip, 200) }
}

function unique(items: string[]): string[] {
  const seen = new Set<string>()
  return items.filter((item) => {
    const key = item.toLowerCase()
    if (!item || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/** How many items the user has ticked. */
export function countSelected(s: Suggestions): number {
  return s.goals.reduce((n, g) => n + (g.selected ? 1 + g.steps.filter((t) => t.selected).length : 0), 0) + s.habits.filter((h) => h.selected).length
}

/**
 * Add the accepted suggestions to the plan. Chapter goals and habits are linked to
 * the yearly goal; first steps become tasks on the chapter's first day (or today,
 * if the chapter has already started). Steps of an unticked goal are skipped.
 */
export function applySuggestions(plan: PlanData, yearlyGoalId: string, s: Suggestions, today: ISODate, makeId: () => string = newId): PlanData {
  let next = plan
  for (const g of s.goals) {
    if (!g.selected) continue
    const chapter = next.chapters.find((c) => c.id === g.chapterId)
    if (!chapter) continue
    const goalId = makeId()
    const before = next
    next = addChapterGoal(next, chapter.id, g.title, yearlyGoalId, goalId)
    if (next === before) continue // empty title after editing
    const date = chapter.startDate > today ? chapter.startDate : today
    for (const step of g.steps) {
      if (step.selected) next = addTask(next, date, step.title, goalId, makeId())
    }
  }
  for (const h of s.habits) {
    if (h.selected) next = addHabit(next, h.title, yearlyGoalId, makeId())
  }
  return next
}

/* ---------- A gentle limit, to protect the user's own spending ---------- */

const USAGE_KEY = 'chapter.aiUsage'
export const AI_DAILY_LIMIT = 15
export const AI_COOLDOWN_MS = 15_000

type Usage = { date: string; count: number; last: number }

function readUsage(today: ISODate): Usage {
  try {
    const raw = JSON.parse(localStorage.getItem(USAGE_KEY) ?? 'null') as Partial<Usage> | null
    if (raw && raw.date === today && typeof raw.count === 'number' && typeof raw.last === 'number') return raw as Usage
  } catch {
    /* ignore broken data */
  }
  return { date: today, count: 0, last: 0 }
}

/** null if a request may be sent now, otherwise a friendly reason. */
export function usageBlock(today: ISODate, now = Date.now()): string | null {
  const u = readUsage(today)
  if (u.count >= AI_DAILY_LIMIT) return `You have used AI ${AI_DAILY_LIMIT} times today. This limit protects your API spending — try again tomorrow.`
  const wait = Math.ceil((u.last + AI_COOLDOWN_MS - now) / 1000)
  if (wait > 0) return `Please wait ${wait} seconds before asking again.`
  return null
}

export function recordUsage(today: ISODate, now = Date.now()): void {
  const u = readUsage(today)
  localStorage.setItem(USAGE_KEY, JSON.stringify({ date: today, count: u.count + 1, last: now }))
}
