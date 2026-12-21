import { addDaysISO, type ISODate } from './dates'
import { GOAL_TITLE_MAX } from './planData'
import { cleanText, newId } from './text'
import type { Habit, PlanData } from './types'

/** Streak lengths that get a celebration. */
export const STREAK_MILESTONES = [3, 7, 14, 21, 30, 50, 100, 200, 365]

function validLink(plan: PlanData, yearlyGoalId: string | null): string | null {
  return yearlyGoalId && plan.goals.some((g) => g.id === yearlyGoalId) ? yearlyGoalId : null
}

export function addHabit(plan: PlanData, title: string, yearlyGoalId: string | null, id = newId(), now = new Date()): PlanData {
  const clean = cleanText(title, GOAL_TITLE_MAX)
  if (!clean) return plan
  const habit: Habit = { id, title: clean, yearlyGoalId: validLink(plan, yearlyGoalId), doneDates: [], createdAt: now.toISOString() }
  return { ...plan, habits: [...plan.habits, habit] }
}

export function updateHabit(plan: PlanData, id: string, title: string, yearlyGoalId: string | null): PlanData {
  const clean = cleanText(title, GOAL_TITLE_MAX)
  if (!clean) return plan
  return { ...plan, habits: plan.habits.map((h) => (h.id === id ? { ...h, title: clean, yearlyGoalId: validLink(plan, yearlyGoalId) } : h)) }
}

export function deleteHabit(plan: PlanData, id: string): PlanData {
  return { ...plan, habits: plan.habits.filter((h) => h.id !== id) }
}

export function isDoneOn(habit: Habit, date: ISODate): boolean {
  return habit.doneDates.includes(date)
}

/** Tick or untick a habit for a day. Days after `today` can't be ticked. */
export function toggleHabitOn(plan: PlanData, id: string, date: ISODate, today: ISODate): PlanData {
  if (date > today) return plan
  return {
    ...plan,
    habits: plan.habits.map((h) => {
      if (h.id !== id) return h
      const doneDates = isDoneOn(h, date) ? h.doneDates.filter((d) => d !== date) : [...h.doneDates, date].sort()
      return { ...h, doneDates }
    }),
  }
}

/** Days in a row done, ending today — or ending yesterday if today isn't ticked yet (the streak is still alive). */
export function currentStreak(habit: Habit, today: ISODate): number {
  const done = new Set(habit.doneDates)
  let day = done.has(today) ? today : addDaysISO(today, -1)
  let streak = 0
  while (done.has(day)) {
    streak++
    day = addDaysISO(day, -1)
  }
  return streak
}

/** Longest run of days in a row ever. */
export function bestStreak(habit: Habit): number {
  let best = 0
  let run = 0
  let previous: ISODate | null = null
  for (const d of habit.doneDates) {
    run = previous && addDaysISO(previous, 1) === d ? run + 1 : 1
    best = Math.max(best, run)
    previous = d
  }
  return best
}

/** The `n` days ending on `end`, oldest first. */
export function lastDays(end: ISODate, n: number): ISODate[] {
  return Array.from({ length: n }, (_, i) => addDaysISO(end, i - n + 1))
}
