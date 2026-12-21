import { GOAL_TITLE_MAX } from './planData'
import { cleanText, newId } from './text'
import type { ChapterGoal, PlanData } from './types'

/** Only keep a yearly-goal link if that yearly goal exists. */
function validLink(plan: PlanData, yearlyGoalId: string | null): string | null {
  return yearlyGoalId && plan.goals.some((g) => g.id === yearlyGoalId) ? yearlyGoalId : null
}

export function addChapterGoal(
  plan: PlanData,
  chapterId: string,
  title: string,
  yearlyGoalId: string | null,
  id = newId(),
  now = new Date(),
): PlanData {
  const clean = cleanText(title, GOAL_TITLE_MAX)
  if (!clean || !plan.chapters.some((c) => c.id === chapterId)) return plan
  const goal: ChapterGoal = { id, chapterId, yearlyGoalId: validLink(plan, yearlyGoalId), title: clean, status: 'active', createdAt: now.toISOString() }
  return { ...plan, chapterGoals: [...plan.chapterGoals, goal] }
}

export function updateChapterGoal(plan: PlanData, id: string, title: string, yearlyGoalId: string | null): PlanData {
  const clean = cleanText(title, GOAL_TITLE_MAX)
  if (!clean) return plan
  return {
    ...plan,
    chapterGoals: plan.chapterGoals.map((g) => (g.id === id ? { ...g, title: clean, yearlyGoalId: validLink(plan, yearlyGoalId) } : g)),
  }
}

export function toggleChapterGoal(plan: PlanData, id: string): PlanData {
  return {
    ...plan,
    chapterGoals: plan.chapterGoals.map((g) => (g.id === id ? { ...g, status: g.status === 'done' ? 'active' : 'done' } : g)),
  }
}

/** Delete a chapter goal. Tasks linked to it are kept and unlinked. */
export function deleteChapterGoal(plan: PlanData, id: string): PlanData {
  return {
    ...plan,
    chapterGoals: plan.chapterGoals.filter((g) => g.id !== id),
    tasks: plan.tasks.map((t) => (t.chapterGoalId === id ? { ...t, chapterGoalId: null } : t)),
  }
}

export function goalsOfChapter(plan: Pick<PlanData, 'chapterGoals'>, chapterId: string): ChapterGoal[] {
  return plan.chapterGoals.filter((g) => g.chapterId === chapterId)
}
