import { addMonths } from 'date-fns'
import { addDaysISO, diffDays, isISODate, lengthInDays, toISODate, yearEnd, yearStart, type ISODate } from './dates'
import { cleanText, newId } from './text'
import type { Chapter, PlanData } from './types'

/**
 * Chapters split the year into back-to-back parts.
 * Rules (always true after any function here):
 *  1. The first chapter starts on Jan 1 and the last ends on Dec 31.
 *  2. Each chapter starts the day after the previous one ends — no gaps, no overlaps.
 *  3. Each chapter is at least MIN_CHAPTER_DAYS long.
 */
export const MIN_CHAPTER_DAYS = 14
export const CHAPTER_TITLE_MAX = 40
export const CHAPTER_FOCUS_MAX = 200

export type Template = { months: number; label: string; detail: string }

export const TEMPLATES: Template[] = [
  { months: 3, label: '4 chapters', detail: '3 months each' },
  { months: 2, label: '6 chapters', detail: '2 months each' },
  { months: 4, label: '3 chapters', detail: '4 months each' },
]

const SUGGESTED_TITLES: Record<number, string[]> = {
  3: ['Foundation', 'Build', 'Grow', 'Finish strong'],
  4: ['Start', 'Momentum', 'Finish strong'],
  2: ['Begin', 'Build', 'Focus', 'Grow', 'Push', 'Finish strong'],
}

/** Date ranges for a template: chapters of `months` months each, covering the year. */
export function templateRanges(year: number, months: number): { startDate: ISODate; endDate: ISODate }[] {
  const ranges = []
  for (let m = 0; m < 12; m += months) {
    const start = new Date(year, m, 1)
    const nextStart = addMonths(start, months)
    const end = m + months >= 12 ? yearEnd(year) : addDaysISO(toISODate(nextStart), -1)
    ranges.push({ startDate: toISODate(start), endDate: end })
  }
  return ranges
}

export function sortChapters(chapters: Chapter[]): Chapter[] {
  return [...chapters].sort((a, b) => a.startDate.localeCompare(b.startDate))
}

/** The chapter that contains a date, if any. */
export function chapterForDate(chapters: Chapter[], date: ISODate): Chapter | undefined {
  return chapters.find((c) => c.startDate <= date && date <= c.endDate)
}

/** 1-based number of a chapter in the year ("Chapter 2"). */
export function chapterNumber(chapters: Chapter[], id: string): number {
  return sortChapters(chapters).findIndex((c) => c.id === id) + 1
}

export function chapterLabel(chapters: Chapter[], chapter: Chapter): string {
  const n = chapterNumber(chapters, chapter.id)
  return chapter.title ? `Chapter ${n} · ${chapter.title}` : `Chapter ${n}`
}

export type ChapterTiming =
  | { kind: 'upcoming'; startsIn: number }
  | { kind: 'current'; dayNumber: number; totalDays: number; daysLeft: number }
  | { kind: 'finished' }

export function chapterTiming(chapter: Chapter, today: ISODate): ChapterTiming {
  if (today < chapter.startDate) return { kind: 'upcoming', startsIn: diffDays(today, chapter.startDate) }
  if (today > chapter.endDate) return { kind: 'finished' }
  return {
    kind: 'current',
    dayNumber: diffDays(chapter.startDate, today) + 1,
    totalDays: lengthInDays(chapter.startDate, chapter.endDate),
    daysLeft: diffDays(today, chapter.endDate),
  }
}

/** Moves every chapter-goal whose chapter no longer exists into the chapter that now covers `oldStart`. */
function reassignGoals(plan: PlanData, oldChapters: Chapter[], newChapters: Chapter[]): PlanData {
  const keep = new Set(newChapters.map((c) => c.id))
  const oldStart = new Map(oldChapters.map((c) => [c.id, c.startDate]))
  return {
    ...plan,
    chapters: newChapters,
    chapterGoals: plan.chapterGoals.flatMap((g) => {
      if (keep.has(g.chapterId)) return [g]
      const start = oldStart.get(g.chapterId)
      const target = start ? chapterForDate(newChapters, start) : undefined
      return target ? [{ ...g, chapterId: target.id }] : []
    }),
    reviews: plan.reviews.filter((r) => keep.has(r.chapterId)),
  }
}

/** Replace all chapters with a template. Existing chapter goals move to the new chapter covering their old start date. */
export function applyTemplate(plan: PlanData, year: number, months: number, makeId: () => string = newId): PlanData {
  const titles = SUGGESTED_TITLES[months] ?? []
  const chapters: Chapter[] = templateRanges(year, months).map((r, i) => ({
    id: makeId(),
    title: titles[i] ?? '',
    focus: '',
    ...r,
  }))
  return reassignGoals(plan, plan.chapters, chapters)
}

export function updateChapterInfo(plan: PlanData, id: string, title: string, focus: string): PlanData {
  return {
    ...plan,
    chapters: plan.chapters.map((c) =>
      c.id === id ? { ...c, title: cleanText(title, CHAPTER_TITLE_MAX), focus: cleanText(focus, CHAPTER_FOCUS_MAX) } : c,
    ),
  }
}

/** Earliest and latest allowed end date for a chapter (the last chapter can't move). */
export function endDateLimits(chapters: Chapter[], id: string): { min: ISODate; max: ISODate } | null {
  const sorted = sortChapters(chapters)
  const i = sorted.findIndex((c) => c.id === id)
  if (i < 0 || i === sorted.length - 1) return null
  return {
    min: addDaysISO(sorted[i].startDate, MIN_CHAPTER_DAYS - 1),
    max: addDaysISO(sorted[i + 1].endDate, -MIN_CHAPTER_DAYS),
  }
}

/** Move a chapter's end date. The next chapter's start moves with it, so there's never a gap. */
export function setChapterEnd(plan: PlanData, id: string, end: ISODate): PlanData {
  const limits = endDateLimits(plan.chapters, id)
  if (!limits || !isISODate(end)) return plan
  const clamped = end < limits.min ? limits.min : end > limits.max ? limits.max : end
  const sorted = sortChapters(plan.chapters)
  const i = sorted.findIndex((c) => c.id === id)
  const chapters = sorted.map((c, j) => {
    if (j === i) return { ...c, endDate: clamped }
    if (j === i + 1) return { ...c, startDate: addDaysISO(clamped, 1) }
    return c
  })
  return { ...plan, chapters }
}

/** Can this chapter be split into two, each at least the minimum length? */
export function canSplit(chapter: Chapter): boolean {
  return lengthInDays(chapter.startDate, chapter.endDate) >= MIN_CHAPTER_DAYS * 2
}

/** Split a chapter in half. Its goals stay in the first half. */
export function splitChapter(plan: PlanData, id: string, newChapterId: string = newId()): PlanData {
  const chapter = plan.chapters.find((c) => c.id === id)
  if (!chapter || !canSplit(chapter)) return plan
  const firstEnd = addDaysISO(chapter.startDate, Math.floor(lengthInDays(chapter.startDate, chapter.endDate) / 2) - 1)
  const second: Chapter = { id: newChapterId, title: '', focus: '', startDate: addDaysISO(firstEnd, 1), endDate: chapter.endDate }
  return {
    ...plan,
    chapters: sortChapters([...plan.chapters.map((c) => (c.id === id ? { ...c, endDate: firstEnd } : c)), second]),
  }
}

/**
 * Remove a chapter. Its days join the chapter before it (or after it, for the first chapter),
 * and its goals move there too. Removing the only chapter clears the plan of chapters.
 */
export function deleteChapter(plan: PlanData, id: string): PlanData {
  const sorted = sortChapters(plan.chapters)
  const i = sorted.findIndex((c) => c.id === id)
  if (i < 0) return plan
  if (sorted.length === 1) {
    return { ...plan, chapters: [], chapterGoals: plan.chapterGoals.filter((g) => g.chapterId !== id), reviews: plan.reviews.filter((r) => r.chapterId !== id) }
  }
  const removed = sorted[i]
  const heirIndex = i > 0 ? i - 1 : 1
  const heir = sorted[heirIndex]
  const chapters = sorted
    .filter((c) => c.id !== id)
    .map((c) => (c.id !== heir.id ? c : i > 0 ? { ...c, endDate: removed.endDate } : { ...c, startDate: removed.startDate }))
  return {
    ...plan,
    chapters,
    chapterGoals: plan.chapterGoals.map((g) => (g.chapterId === id ? { ...g, chapterId: heir.id } : g)),
    reviews: plan.reviews.filter((r) => r.chapterId !== id),
  }
}

/** True when chapters follow all the rules above for `year`. */
export function chaptersAreValid(chapters: Chapter[], year: number): boolean {
  if (chapters.length === 0) return true
  const sorted = sortChapters(chapters)
  if (sorted[0].startDate !== yearStart(year) || sorted.at(-1)!.endDate !== yearEnd(year)) return false
  return sorted.every((c, i) => {
    if (!isISODate(c.startDate) || !isISODate(c.endDate) || c.endDate < c.startDate) return false
    return i === 0 || sorted[i - 1].endDate === addDaysISO(c.startDate, -1)
  })
}

/** Position of a date along the year, 0–100 (for the timeline). */
export function yearPercent(date: ISODate, year: number): number {
  const total = lengthInDays(yearStart(year), yearEnd(year))
  return (diffDays(yearStart(year), date) / total) * 100
}

