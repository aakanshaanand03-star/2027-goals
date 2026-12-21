import type { ColorKey } from './colors'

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

export type Profile = {
  name: string
}

/** Everything the user has saved. Lives only on their device. */
export type PlanData = {
  profile: Profile
  categories: Category[]
  goals: YearlyGoal[]
}

export type GoalInput = Pick<YearlyGoal, 'title' | 'why' | 'categoryId' | 'target'>
