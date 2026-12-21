import { sortChapters } from './chapters'
import { REVIEW_TEXT_MAX } from './planData'
import { cleanMultiline } from './text'
import type { Chapter, ChapterReview, PlanData } from './types'

export type ReviewInput = Pick<ChapterReview, 'wentWell' | 'didntWork' | 'carryForward'>

export function reviewOf(plan: Pick<PlanData, 'reviews'>, chapterId: string): ChapterReview | undefined {
  return plan.reviews.find((r) => r.chapterId === chapterId)
}

/** Save (create or replace) a chapter's review. An all-empty review is removed. */
export function saveReview(plan: PlanData, chapterId: string, input: ReviewInput, now = new Date()): PlanData {
  if (!plan.chapters.some((c) => c.id === chapterId)) return plan
  const clean = {
    wentWell: cleanMultiline(input.wentWell, REVIEW_TEXT_MAX),
    didntWork: cleanMultiline(input.didntWork, REVIEW_TEXT_MAX),
    carryForward: cleanMultiline(input.carryForward, REVIEW_TEXT_MAX),
  }
  const others = plan.reviews.filter((r) => r.chapterId !== chapterId)
  if (!clean.wentWell && !clean.didntWork && !clean.carryForward) return { ...plan, reviews: others }
  return { ...plan, reviews: [...others, { chapterId, ...clean, updatedAt: now.toISOString() }] }
}

export function nextChapter(chapters: Chapter[], id: string): Chapter | undefined {
  const sorted = sortChapters(chapters)
  const i = sorted.findIndex((c) => c.id === id)
  return i >= 0 ? sorted[i + 1] : undefined
}

/** Move a chapter's unfinished goals into the next chapter. Finished goals stay where they were achieved. */
export function carryForwardGoals(plan: PlanData, chapterId: string): PlanData {
  const next = nextChapter(plan.chapters, chapterId)
  if (!next) return plan
  return {
    ...plan,
    chapterGoals: plan.chapterGoals.map((g) => (g.chapterId === chapterId && g.status !== 'done' ? { ...g, chapterId: next.id } : g)),
  }
}
