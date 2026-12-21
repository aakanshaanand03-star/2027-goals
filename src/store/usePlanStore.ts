import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { ColorKey } from '../lib/colors'
import * as plan from '../lib/planData'
import type { GoalInput, PlanData } from '../lib/types'

type Actions = {
  setName: (name: string) => void
  addGoal: (input: GoalInput) => void
  updateGoal: (id: string, input: GoalInput) => void
  toggleGoalDone: (id: string) => void
  deleteGoal: (id: string) => void
  addCategory: (name: string, color: ColorKey) => void
  updateCategory: (id: string, name: string, color: ColorKey) => void
  deleteCategory: (id: string) => void
}

export type PlanStore = PlanData & Actions

/** Pull just the saved data out of the store (without the action functions). */
const dataOf = (s: PlanStore): PlanData => ({ profile: s.profile, categories: s.categories, goals: s.goals })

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
        setName: (name) => apply((d) => plan.setName(d, name)),
        addGoal: (input) => apply((d) => plan.addGoal(d, input)),
        updateGoal: (id, input) => apply((d) => plan.updateGoal(d, id, input)),
        toggleGoalDone: (id) => apply((d) => plan.toggleGoalDone(d, id)),
        deleteGoal: (id) => apply((d) => plan.deleteGoal(d, id)),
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
