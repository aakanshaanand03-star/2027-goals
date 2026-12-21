/** The year the planner is for. Later this becomes a user setting. */
export const PLAN_YEAR = 2027

export type YearStatus =
  | { kind: 'before'; daysUntilStart: number }
  | { kind: 'during'; dayOfYear: number; totalDays: number; percent: number }
  | { kind: 'after' }

const MS_PER_DAY = 24 * 60 * 60 * 1000

/** Midnight (local time) of the given date, as a day count that ignores daylight-saving shifts. */
function dayNumber(d: Date): number {
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / MS_PER_DAY)
}

export function daysInYear(year: number): number {
  return dayNumber(new Date(year + 1, 0, 1)) - dayNumber(new Date(year, 0, 1))
}

/** Where `today` sits relative to `year`: before it starts, inside it, or after it ends. */
export function yearStatus(year: number, today: Date = new Date()): YearStatus {
  const start = dayNumber(new Date(year, 0, 1))
  const end = dayNumber(new Date(year, 11, 31))
  const now = dayNumber(today)

  if (now < start) return { kind: 'before', daysUntilStart: start - now }
  if (now > end) return { kind: 'after' }

  const totalDays = daysInYear(year)
  const dayOfYear = now - start + 1
  return { kind: 'during', dayOfYear, totalDays, percent: Math.round((dayOfYear / totalDays) * 100) }
}

/** "Good morning" / "Good afternoon" / "Good evening" for the given time. */
export function greeting(now: Date = new Date()): string {
  const h = now.getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

/** A short encouraging line that fits the time of day. */
export function dayMessage(now: Date = new Date()): string {
  const h = now.getHours()
  if (h < 12) return 'Start your day by setting your goals, and make it a fruitful one.'
  if (h < 17) return 'Keep going — a few focused hours can still make today fruitful.'
  return 'Look back on today, and set yourself up for a great tomorrow.'
}
