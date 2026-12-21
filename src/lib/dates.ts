import { addDays, differenceInCalendarDays, format, isValid } from 'date-fns'

/**
 * Dates are stored as plain "YYYY-MM-DD" strings in the user's local time zone.
 * They sort correctly as text and never shift by a day when time zones change.
 */
export type ISODate = string

const ISO_RE = /^\d{4}-\d{2}-\d{2}$/

export function toISODate(d: Date): ISODate {
  return format(d, 'yyyy-MM-dd')
}

export function fromISODate(s: ISODate): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function isISODate(s: unknown): s is ISODate {
  if (typeof s !== 'string' || !ISO_RE.test(s)) return false
  const d = fromISODate(s)
  return isValid(d) && toISODate(d) === s
}

export function todayISO(now: Date = new Date()): ISODate {
  return toISODate(now)
}

export function addDaysISO(s: ISODate, n: number): ISODate {
  return toISODate(addDays(fromISODate(s), n))
}

/** Days from a to b (b − a). */
export function diffDays(a: ISODate, b: ISODate): number {
  return differenceInCalendarDays(fromISODate(b), fromISODate(a))
}

/** Number of days from start to end, counting both. */
export function lengthInDays(start: ISODate, end: ISODate): number {
  return diffDays(start, end) + 1
}

export function yearStart(year: number): ISODate {
  return `${year}-01-01`
}

export function yearEnd(year: number): ISODate {
  return `${year}-12-31`
}

/** "Jan 5" */
export function formatShort(s: ISODate): string {
  return format(fromISODate(s), 'MMM d')
}

/** "Jan 1 – Mar 31" */
export function formatRange(start: ISODate, end: ISODate): string {
  return `${formatShort(start)} – ${formatShort(end)}`
}

/** "Monday, 4 January" style, in the user's own language settings. */
export function formatLong(s: ISODate): string {
  return fromISODate(s).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
}
