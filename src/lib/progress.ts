import type { PlanData } from './types'

/**
 * Progress is calculated from the plan, never stored, so it can't get out of date.
 *  - Chapter goal: 100 if done; otherwise done linked tasks ÷ all linked tasks.
 *  - Yearly goal: 100 if done; otherwise the average of its chapter goals.
 *  - Chapter: the average of its goals.
 * All values are whole numbers from 0 to 100.
 */
export type ProgressData = Pick<PlanData, 'goals' | 'chapterGoals' | 'tasks'>

const average = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0)

export function chapterGoalProgress(plan: ProgressData, id: string): number {
  const goal = plan.chapterGoals.find((g) => g.id === id)
  if (!goal) return 0
  if (goal.status === 'done') return 100
  const tasks = plan.tasks.filter((t) => t.chapterGoalId === id)
  if (tasks.length === 0) return 0
  return Math.round((tasks.filter((t) => t.done).length / tasks.length) * 100)
}

export function yearlyGoalProgress(plan: ProgressData, id: string): number {
  const goal = plan.goals.find((g) => g.id === id)
  if (!goal) return 0
  if (goal.status === 'done') return 100
  const linked = plan.chapterGoals.filter((g) => g.yearlyGoalId === id)
  return Math.round(average(linked.map((g) => chapterGoalProgress(plan, g.id))))
}

export function chapterProgress(plan: ProgressData, chapterId: string): number | null {
  const goals = plan.chapterGoals.filter((g) => g.chapterId === chapterId)
  if (goals.length === 0) return null
  return Math.round(average(goals.map((g) => chapterGoalProgress(plan, g.id))))
}

/** Average progress over all yearly goals (0 when there are none). */
export function overallProgress(plan: ProgressData): number {
  return Math.round(average(plan.goals.map((g) => yearlyGoalProgress(plan, g.id))))
}
