import { isColorKey, type ColorKey } from './colors'
import type { Category, GoalInput, PlanData, YearlyGoal } from './types'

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

export function emptyPlan(): PlanData {
  return { profile: { name: '' }, categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })), goals: [] }
}

export function newId(): string {
  return crypto.randomUUID()
}

/** Collapse spaces and trim, then cut to `max` characters. */
export function cleanText(value: string, max: number): string {
  return value.replace(/\s+/g, ' ').trim().slice(0, max)
}

/** Like cleanText but keeps line breaks (for longer notes such as "why"). */
function cleanMultiline(value: string, max: number): string {
  return value
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, max)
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

export function deleteGoal(plan: PlanData, id: string): PlanData {
  return { ...plan, goals: plan.goals.filter((g) => g.id !== id) }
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

  return { profile: { name }, categories, goals }
}
