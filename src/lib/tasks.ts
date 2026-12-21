import { addDaysISO, isISODate, type ISODate } from './dates'
import { TASK_TITLE_MAX } from './planData'
import { cleanText, newId } from './text'
import type { PlanData, Task } from './types'

function validLink(plan: PlanData, chapterGoalId: string | null): string | null {
  return chapterGoalId && plan.chapterGoals.some((g) => g.id === chapterGoalId) ? chapterGoalId : null
}

const byOrder = (a: Task, b: Task) => a.order - b.order || a.createdAt.localeCompare(b.createdAt)

/** A day's tasks in the user's chosen order. */
export function tasksForDate(plan: Pick<PlanData, 'tasks'>, date: ISODate): Task[] {
  return plan.tasks.filter((t) => t.date === date).sort(byOrder)
}

function nextOrder(plan: PlanData, date: ISODate): number {
  const orders = plan.tasks.filter((t) => t.date === date).map((t) => t.order)
  return orders.length ? Math.max(...orders) + 1 : 0
}

export function addTask(plan: PlanData, date: ISODate, title: string, chapterGoalId: string | null, id = newId(), now = new Date()): PlanData {
  const clean = cleanText(title, TASK_TITLE_MAX)
  if (!clean || !isISODate(date)) return plan
  const task: Task = { id, date, title: clean, done: false, chapterGoalId: validLink(plan, chapterGoalId), order: nextOrder(plan, date), createdAt: now.toISOString() }
  return { ...plan, tasks: [...plan.tasks, task] }
}

export function updateTask(plan: PlanData, id: string, title: string, chapterGoalId: string | null): PlanData {
  const clean = cleanText(title, TASK_TITLE_MAX)
  if (!clean) return plan
  return { ...plan, tasks: plan.tasks.map((t) => (t.id === id ? { ...t, title: clean, chapterGoalId: validLink(plan, chapterGoalId) } : t)) }
}

export function toggleTask(plan: PlanData, id: string): PlanData {
  return { ...plan, tasks: plan.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) }
}

export function deleteTask(plan: PlanData, id: string): PlanData {
  return { ...plan, tasks: plan.tasks.filter((t) => t.id !== id) }
}

/** Save a new order for a day's tasks (ids in the order they should appear). */
export function reorderTasks(plan: PlanData, date: ISODate, orderedIds: string[]): PlanData {
  const position = new Map(orderedIds.map((id, i) => [id, i]))
  return {
    ...plan,
    tasks: plan.tasks.map((t) => (t.date === date && position.has(t.id) ? { ...t, order: position.get(t.id)! } : t)),
  }
}

/** Move one task up (-1) or down (+1) in its day's list. */
export function moveTask(plan: PlanData, id: string, direction: -1 | 1): PlanData {
  const task = plan.tasks.find((t) => t.id === id)
  if (!task) return plan
  const ids = tasksForDate(plan, task.date).map((t) => t.id)
  const i = ids.indexOf(id)
  const j = i + direction
  if (j < 0 || j >= ids.length) return plan
  ;[ids[i], ids[j]] = [ids[j], ids[i]]
  return reorderTasks(plan, task.date, ids)
}

/** Move a day's unfinished tasks to the next day, after the tasks already there. */
export function moveUnfinishedToNextDay(plan: PlanData, date: ISODate): PlanData {
  const unfinished = tasksForDate(plan, date).filter((t) => !t.done)
  if (unfinished.length === 0) return plan
  const next = addDaysISO(date, 1)
  const start = nextOrder(plan, next)
  const moved = new Map(unfinished.map((t, i) => [t.id, start + i]))
  return {
    ...plan,
    tasks: plan.tasks.map((t) => (moved.has(t.id) ? { ...t, date: next, order: moved.get(t.id)! } : t)),
  }
}
