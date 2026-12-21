import type { ColorKey } from './colors'
import type { ISODate } from './dates'

export type Category = {
  id: string
  name: string
  color: ColorKey
}

export type GoalStatus = 'active' | 'done'

export type YearlyGoal = {
  id: string
  title: string
  /** Why this goal matters to the user — shown on the card as a reminder. */
  why: string
  /** null when the goal has no category (e.g. its category was deleted). */
  categoryId: string | null
  /** Optional measurable target, e.g. "10 km" or "₹1,00,000". */
  target: string
  status: GoalStatus
  createdAt: string
}

/** A 2–3 month part of the year. Chapters are back-to-back and cover the whole year. */
export type Chapter = {
  id: string
  /** Optional name, e.g. "Foundation". Shown as "Chapter 1 · Foundation". */
  title: string
  /** One line on what this chapter is about. */
  focus: string
  startDate: ISODate
  endDate: ISODate
}

/** A short-term goal inside one chapter, usually linked to a yearly goal. */
export type ChapterGoal = {
  id: string
  chapterId: string
  yearlyGoalId: string | null
  title: string
  status: GoalStatus
  createdAt: string
}

/** One item on a day's to-do list. */
export type Task = {
  id: string
  date: ISODate
  title: string
  done: boolean
  chapterGoalId: string | null
  /** Position in the day's list (lower first). */
  order: number
  createdAt: string
}

/** Something to do every day, with a streak. */
export type Habit = {
  id: string
  title: string
  yearlyGoalId: string | null
  /** Days the habit was done, sorted, no duplicates. */
  doneDates: ISODate[]
  createdAt: string
}

/** The end-of-chapter reflection. One per chapter. */
export type ChapterReview = {
  chapterId: string
  wentWell: string
  didntWork: string
  carryForward: string
  updatedAt: string
}

export type Profile = {
  name: string
}

/** Everything the user has saved. Lives only on their device. */
export type PlanData = {
  profile: Profile
  categories: Category[]
  goals: YearlyGoal[]
  chapters: Chapter[]
  chapterGoals: ChapterGoal[]
  tasks: Task[]
  habits: Habit[]
  reviews: ChapterReview[]
}

export type GoalInput = Pick<YearlyGoal, 'title' | 'why' | 'categoryId' | 'target'>
