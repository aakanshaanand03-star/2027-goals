import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { ColorKey } from '../lib/colors'
import * as plan from '../lib/planData'
import type { GoalInput, PlanData } from '../lib/types'

type Actions = {
  /** Apply any pure change function from lib/ (e.g. `update((d) => splitChapter(d, id))`). */
  update: (change: (data: PlanData) => PlanData) => void
  setName: (name: string) => void
  addGoal: (input: GoalInput) => void
  updateGoal: (id: string, input: GoalInput) => void
  toggleGoalDone: (id: string) => void
  deleteGoal: (id: string, alsoDeleteLinked?: boolean) => void
  addCategory: (name: string, color: ColorKey) => void
  updateCategory: (id: string, name: string, color: ColorKey) => void
  deleteCategory: (id: string) => void
}

export type PlanStore = PlanData & Actions

/** Pull just the saved data out of the store (without the action functions). */
export const dataOf = (s: PlanStore): PlanData => ({
  profile: s.profile,
  categories: s.categories,
  goals: s.goals,
  chapters: s.chapters,
  chapterGoals: s.chapterGoals,
  tasks: s.tasks,
  habits: s.habits,
  reviews: s.reviews,
})

/**
 * The user's whole plan. Saved in this browser's localStorage under `chapter.plan`
 * and never sent anywhere else.
 */
export const usePlanStore = create<PlanStore>()(
  persist(
    (set) => {
      // Run one of the pure planData functions on the current data.
      const apply = (change: (data: PlanData) => PlanData) => set((s) => change(dataOf(s)))
      return {
        ...plan.emptyPlan(),
        update: apply,
        setName: (name) => apply((d) => plan.setName(d, name)),
        addGoal: (input) => apply((d) => plan.addGoal(d, input)),
        updateGoal: (id, input) => apply((d) => plan.updateGoal(d, id, input)),
        toggleGoalDone: (id) => apply((d) => plan.toggleGoalDone(d, id)),
        deleteGoal: (id, alsoDeleteLinked) => apply((d) => plan.deleteGoal(d, id, alsoDeleteLinked)),
        addCategory: (name, color) => apply((d) => plan.addCategory(d, name, color)),
        updateCategory: (id, name, color) => apply((d) => plan.updateCategory(d, id, name, color)),
        deleteCategory: (id) => apply((d) => plan.deleteCategory(d, id)),
      }
    },
    {
      name: 'chapter.plan',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: dataOf,
      // Whatever is in storage is checked before use, so broken data can't crash the app.
      merge: (saved, current) => ({ ...current, ...plan.sanitizePlan(saved) }),
    },
  ),
)
