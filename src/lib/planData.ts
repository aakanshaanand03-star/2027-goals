import { chaptersAreValid, sortChapters } from './chapters'
import { isColorKey, type ColorKey } from './colors'
import { isISODate } from './dates'
import { cleanMultiline, cleanText, newId } from './text'
import type { Category, Chapter, ChapterGoal, ChapterReview, GoalInput, Habit, PlanData, Task, YearlyGoal } from './types'
import { PLAN_YEAR } from './year'

export { cleanText, newId }

/**
 * Pure functions that change the user's plan. Each one takes the current data and
 * returns new data; nothing is changed in place. The store calls these, and the
 * tests check them directly.
 */

export const NAME_MAX = 40
export const GOAL_TITLE_MAX = 120
export const GOAL_TEXT_MAX = 500
export const CATEGORY_NAME_MAX = 24

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'career', name: 'Career', color: 'sky' },
  { id: 'health', name: 'Health', color: 'emerald' },
  { id: 'learning', name: 'Learning', color: 'violet' },
  { id: 'finance', name: 'Finance', color: 'amber' },
  { id: 'relationships', name: 'Relationships', color: 'rose' },
  { id: 'personal', name: 'Personal', color: 'orange' },
]

export const TASK_TITLE_MAX = 200
export const REVIEW_TEXT_MAX = 2000

export function emptyPlan(): PlanData {
  return {
    profile: { name: '' },
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
    goals: [],
    chapters: [],
    chapterGoals: [],
    tasks: [],
    habits: [],
    reviews: [],
  }
}

// ---------- Profile ----------

export function setName(plan: PlanData, name: string): PlanData {
  return { ...plan, profile: { ...plan.profile, name: cleanText(name, NAME_MAX) } }
}

// ---------- Yearly goals ----------

function cleanGoalInput(plan: PlanData, input: GoalInput): GoalInput {
  const categoryExists = plan.categories.some((c) => c.id === input.categoryId)
  return {
    title: cleanText(input.title, GOAL_TITLE_MAX),
    why: cleanMultiline(input.why, GOAL_TEXT_MAX),
    target: cleanText(input.target, GOAL_TITLE_MAX),
    categoryId: categoryExists ? input.categoryId : null,
  }
}

export function addGoal(plan: PlanData, input: GoalInput, id = newId(), now = new Date()): PlanData {
  const clean = cleanGoalInput(plan, input)
  if (!clean.title) return plan
  const goal: YearlyGoal = { id, ...clean, status: 'active', createdAt: now.toISOString() }
  return { ...plan, goals: [...plan.goals, goal] }
}

export function updateGoal(plan: PlanData, id: string, input: GoalInput): PlanData {
  const clean = cleanGoalInput(plan, input)
  if (!clean.title) return plan
  return { ...plan, goals: plan.goals.map((g) => (g.id === id ? { ...g, ...clean } : g)) }
}

export function toggleGoalDone(plan: PlanData, id: string): PlanData {
  return {
    ...plan,
    goals: plan.goals.map((g) => (g.id === id ? { ...g, status: g.status === 'done' ? 'active' : 'done' } : g)),
  }
}

/**
 * Delete a yearly goal. Chapter goals and habits linked to it are either unlinked (kept)
 * or deleted too, as the user chooses. Tasks linked to deleted chapter goals are unlinked.
 */
export function deleteGoal(plan: PlanData, id: string, alsoDeleteLinked = false): PlanData {
  const goals = plan.goals.filter((g) => g.id !== id)
  if (!alsoDeleteLinked) {
    return {
      ...plan,
      goals,
      chapterGoals: plan.chapterGoals.map((g) => (g.yearlyGoalId === id ? { ...g, yearlyGoalId: null } : g)),
      habits: plan.habits.map((h) => (h.yearlyGoalId === id ? { ...h, yearlyGoalId: null } : h)),
    }
  }
  const removed = new Set(plan.chapterGoals.filter((g) => g.yearlyGoalId === id).map((g) => g.id))
  return {
    ...plan,
    goals,
    chapterGoals: plan.chapterGoals.filter((g) => !removed.has(g.id)),
    tasks: plan.tasks.map((t) => (t.chapterGoalId && removed.has(t.chapterGoalId) ? { ...t, chapterGoalId: null } : t)),
    habits: plan.habits.filter((h) => h.yearlyGoalId !== id),
  }
}

/** How many chapter goals and habits point at a yearly goal. */
export function linkedToGoal(plan: Pick<PlanData, 'chapterGoals' | 'habits'>, id: string): { chapterGoals: number; habits: number } {
  return {
    chapterGoals: plan.chapterGoals.filter((g) => g.yearlyGoalId === id).length,
    habits: plan.habits.filter((h) => h.yearlyGoalId === id).length,
  }
}

// ---------- Categories ----------

export function addCategory(plan: PlanData, name: string, color: ColorKey, id = newId()): PlanData {
  const clean = cleanText(name, CATEGORY_NAME_MAX)
  if (!clean || categoryNameTaken(plan, clean)) return plan
  return { ...plan, categories: [...plan.categories, { id, name: clean, color }] }
}

export function updateCategory(plan: PlanData, id: string, name: string, color: ColorKey): PlanData {
  const clean = cleanText(name, CATEGORY_NAME_MAX)
  if (!clean || categoryNameTaken(plan, clean, id)) return plan
  return { ...plan, categories: plan.categories.map((c) => (c.id === id ? { ...c, name: clean, color } : c)) }
}

/** Removes a category. Its goals are kept and become "no category". */
export function deleteCategory(plan: PlanData, id: string): PlanData {
  return {
    ...plan,
    categories: plan.categories.filter((c) => c.id !== id),
    goals: plan.goals.map((g) => (g.categoryId === id ? { ...g, categoryId: null } : g)),
  }
}

export function categoryNameTaken(plan: PlanData, name: string, exceptId?: string): boolean {
  const lower = cleanText(name, CATEGORY_NAME_MAX).toLowerCase()
  return plan.categories.some((c) => c.id !== exceptId && c.name.toLowerCase() === lower)
}

// ---------- Loading saved data safely ----------

/**
 * Turns whatever was found in storage (or an imported file) into valid PlanData.
 * Anything broken or unknown is dropped instead of crashing the app.
 */
export function sanitizePlan(raw: unknown): PlanData {
  const base = emptyPlan()
  if (!raw || typeof raw !== 'object') return base
  const r = raw as Record<string, unknown>

  const profile = r.profile as Record<string, unknown> | undefined
  const name = typeof profile?.name === 'string' ? cleanText(profile.name, NAME_MAX) : ''

  const categories: Category[] = Array.isArray(r.categories)
    ? r.categories.flatMap((c): Category[] => {
        if (!c || typeof c !== 'object') return []
        const { id, name, color } = c as Record<string, unknown>
        if (typeof id !== 'string' || typeof name !== 'string' || !cleanText(name, CATEGORY_NAME_MAX)) return []
        return [{ id, name: cleanText(name, CATEGORY_NAME_MAX), color: isColorKey(color) ? color : 'stone' }]
      })
    : base.categories
  const categoryIds = new Set(categories.map((c) => c.id))

  const goals: YearlyGoal[] = Array.isArray(r.goals)
    ? r.goals.flatMap((g): YearlyGoal[] => {
        if (!g || typeof g !== 'object') return []
        const o = g as Record<string, unknown>
        if (typeof o.id !== 'string' || typeof o.title !== 'string' || !cleanText(o.title, GOAL_TITLE_MAX)) return []
        return [
          {
            id: o.id,
            title: cleanText(o.title, GOAL_TITLE_MAX),
            why: typeof o.why === 'string' ? cleanMultiline(o.why, GOAL_TEXT_MAX) : '',
            target: typeof o.target === 'string' ? cleanText(o.target, GOAL_TITLE_MAX) : '',
            categoryId: typeof o.categoryId === 'string' && categoryIds.has(o.categoryId) ? o.categoryId : null,
            status: o.status === 'done' ? 'done' : 'active',
            createdAt: typeof o.createdAt === 'string' ? o.createdAt : new Date(0).toISOString(),
          },
        ]
      })
    : []

  const goalIds = new Set(goals.map((g) => g.id))

  const rawChapters: Chapter[] = arrayOf(r.chapters, (o) =>
    typeof o.id === 'string' && isISODate(o.startDate) && isISODate(o.endDate)
      ? {
          id: o.id,
          title: str(o.title, 40),
          focus: str(o.focus, 200),
          startDate: o.startDate,
          endDate: o.endDate,
        }
      : null,
  )
  // Chapters that break the rules (gaps, overlaps, wrong year) are dropped as a set.
  const chapters = chaptersAreValid(rawChapters, PLAN_YEAR) ? sortChapters(rawChapters) : []
  const chapterIds = new Set(chapters.map((c) => c.id))

  const chapterGoals: ChapterGoal[] = arrayOf(r.chapterGoals, (o) =>
    typeof o.id === 'string' && typeof o.chapterId === 'string' && chapterIds.has(o.chapterId) && str(o.title, GOAL_TITLE_MAX)
      ? {
          id: o.id,
          chapterId: o.chapterId,
          yearlyGoalId: typeof o.yearlyGoalId === 'string' && goalIds.has(o.yearlyGoalId) ? o.yearlyGoalId : null,
          title: str(o.title, GOAL_TITLE_MAX),
          status: o.status === 'done' ? 'done' : 'active',
          createdAt: typeof o.createdAt === 'string' ? o.createdAt : new Date(0).toISOString(),
        }
      : null,
  )
  const chapterGoalIds = new Set(chapterGoals.map((g) => g.id))

  const tasks: Task[] = arrayOf(r.tasks, (o) =>
    typeof o.id === 'string' && isISODate(o.date) && str(o.title, TASK_TITLE_MAX)
      ? {
          id: o.id,
          date: o.date,
          title: str(o.title, TASK_TITLE_MAX),
          done: o.done === true,
          chapterGoalId: typeof o.chapterGoalId === 'string' && chapterGoalIds.has(o.chapterGoalId) ? o.chapterGoalId : null,
          order: typeof o.order === 'number' && Number.isFinite(o.order) ? o.order : 0,
          createdAt: typeof o.createdAt === 'string' ? o.createdAt : new Date(0).toISOString(),
        }
      : null,
  )

  const habits: Habit[] = arrayOf(r.habits, (o) =>
    typeof o.id === 'string' && str(o.title, GOAL_TITLE_MAX)
      ? {
          id: o.id,
          title: str(o.title, GOAL_TITLE_MAX),
          yearlyGoalId: typeof o.yearlyGoalId === 'string' && goalIds.has(o.yearlyGoalId) ? o.yearlyGoalId : null,
          doneDates: Array.isArray(o.doneDates) ? [...new Set(o.doneDates.filter(isISODate))].sort() : [],
          createdAt: typeof o.createdAt === 'string' ? o.createdAt : new Date(0).toISOString(),
        }
      : null,
  )

  const reviews: ChapterReview[] = arrayOf(r.reviews, (o) =>
    typeof o.chapterId === 'string' && chapterIds.has(o.chapterId)
      ? {
          chapterId: o.chapterId,
          wentWell: typeof o.wentWell === 'string' ? cleanMultiline(o.wentWell, REVIEW_TEXT_MAX) : '',
          didntWork: typeof o.didntWork === 'string' ? cleanMultiline(o.didntWork, REVIEW_TEXT_MAX) : '',
          carryForward: typeof o.carryForward === 'string' ? cleanMultiline(o.carryForward, REVIEW_TEXT_MAX) : '',
          updatedAt: typeof o.updatedAt === 'string' ? o.updatedAt : new Date(0).toISOString(),
        }
      : null,
  ).filter((rev, i, all) => all.findIndex((x) => x.chapterId === rev.chapterId) === i)

  return { profile: { name }, categories, goals, chapters, chapterGoals, tasks, habits, reviews }
}

/** Keep the items of an array that `parse` accepts (it returns null for bad ones). */
function arrayOf<T>(value: unknown, parse: (o: Record<string, unknown>) => T | null): T[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    const parsed = parse(item as Record<string, unknown>)
    return parsed ? [parsed] : []
  })
}

function str(value: unknown, max: number): string {
  return typeof value === 'string' ? cleanText(value, max) : ''
}
