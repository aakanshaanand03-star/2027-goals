import { useMemo } from 'react'
import { chapterGoalProgress, chapterProgress, overallProgress, yearlyGoalProgress } from '../lib/progress'
import { usePlanStore } from '../store/usePlanStore'

/** Progress helpers bound to the current plan; recalculated only when goals or tasks change. */
export function useProgress() {
  const goals = usePlanStore((s) => s.goals)
  const chapterGoals = usePlanStore((s) => s.chapterGoals)
  const tasks = usePlanStore((s) => s.tasks)
  return useMemo(() => {
    const data = { goals, chapterGoals, tasks }
    return {
      chapterGoal: (id: string) => chapterGoalProgress(data, id),
      yearlyGoal: (id: string) => yearlyGoalProgress(data, id),
      chapter: (id: string) => chapterProgress(data, id),
      overall: () => overallProgress(data),
    }
  }, [goals, chapterGoals, tasks])
}
