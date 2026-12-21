import { describe, expect, it } from 'vitest'
import {
  applyTemplate,
  canSplit,
  chapterForDate,
  chapterLabel,
  chapterTiming,
  chaptersAreValid,
  deleteChapter,
  endDateLimits,
  setChapterEnd,
  splitChapter,
  templateRanges,
} from './chapters'
import { emptyPlan } from './planData'
import type { PlanData } from './types'

let n = 0
const ids = () => `c${++n}`
const fresh = (months = 3): PlanData => {
  n = 0
  return applyTemplate(emptyPlan(), 2027, months, ids)
}
const ranges = (p: PlanData) => p.chapters.map((c) => `${c.startDate}..${c.endDate}`)

describe('templates', () => {
  it('makes 4 quarters', () => {
    expect(templateRanges(2027, 3)).toEqual([
      { startDate: '2027-01-01', endDate: '2027-03-31' },
      { startDate: '2027-04-01', endDate: '2027-06-30' },
      { startDate: '2027-07-01', endDate: '2027-09-30' },
      { startDate: '2027-10-01', endDate: '2027-12-31' },
    ])
  })

  it('makes 6 two-month chapters with February handled', () => {
    expect(templateRanges(2027, 2)[0]).toEqual({ startDate: '2027-01-01', endDate: '2027-02-28' })
    expect(templateRanges(2028, 2)[0]).toEqual({ startDate: '2028-01-01', endDate: '2028-02-29' })
    expect(templateRanges(2027, 2)).toHaveLength(6)
  })

  it('gives suggested titles and valid chapters', () => {
    const p = fresh()
    expect(p.chapters.map((c) => c.title)).toEqual(['Foundation', 'Build', 'Grow', 'Finish strong'])
    expect(chaptersAreValid(p.chapters, 2027)).toBe(true)
    expect(chapterLabel(p.chapters, p.chapters[1])).toBe('Chapter 2 · Build')
  })

  it('moves chapter goals into the new chapter covering their old start', () => {
    let p = fresh()
    p = { ...p, chapterGoals: [{ id: 'g', chapterId: p.chapters[1].id, yearlyGoalId: null, title: 'x', status: 'active', createdAt: '' }] }
    p = applyTemplate(p, 2027, 2, () => `new${++n}`)
    // old chapter 2 started Apr 1 → new chapter 2 (Mar 1 – Apr 30)
    expect(p.chapterGoals[0].chapterId).toBe(p.chapters[1].id)
  })
})

describe('moving an end date', () => {
  it('moves the next chapter start with it', () => {
    const p = setChapterEnd(fresh(), 'c1', '2027-03-15')
    expect(ranges(p).slice(0, 2)).toEqual(['2027-01-01..2027-03-15', '2027-03-16..2027-06-30'])
    expect(chaptersAreValid(p.chapters, 2027)).toBe(true)
  })

  it('keeps every chapter at least 14 days long', () => {
    const p = fresh()
    expect(endDateLimits(p.chapters, 'c1')).toEqual({ min: '2027-01-14', max: '2027-06-16' })
    expect(setChapterEnd(p, 'c1', '2027-01-02').chapters[0].endDate).toBe('2027-01-14')
    expect(setChapterEnd(p, 'c1', '2027-12-01').chapters[0].endDate).toBe('2027-06-16')
  })

  it('cannot move the last chapter end', () => {
    const p = fresh()
    expect(endDateLimits(p.chapters, 'c4')).toBeNull()
    expect(setChapterEnd(p, 'c4', '2027-11-01')).toBe(p)
  })
})

describe('split and delete', () => {
  it('splits a chapter in half', () => {
    const p = splitChapter(fresh(), 'c1', 'half')
    expect(ranges(p).slice(0, 2)).toEqual(['2027-01-01..2027-02-14', '2027-02-15..2027-03-31'])
    expect(p.chapters).toHaveLength(5)
    expect(chaptersAreValid(p.chapters, 2027)).toBe(true)
  })

  it('refuses to split a chapter that is too short', () => {
    let p = setChapterEnd(fresh(), 'c1', '2027-01-20')
    expect(canSplit(p.chapters[0])).toBe(false)
    expect(splitChapter(p, 'c1')).toBe(p)
    p = fresh()
    expect(canSplit(p.chapters[0])).toBe(true)
  })

  it('gives a deleted chapter’s days and goals to the one before it', () => {
    let p = fresh()
    p = { ...p, chapterGoals: [{ id: 'g', chapterId: 'c2', yearlyGoalId: null, title: 'x', status: 'active', createdAt: '' }] }
    p = deleteChapter(p, 'c2')
    expect(ranges(p)).toEqual(['2027-01-01..2027-06-30', '2027-07-01..2027-09-30', '2027-10-01..2027-12-31'])
    expect(p.chapterGoals[0].chapterId).toBe('c1')
  })

  it('gives the first chapter’s days to the next one', () => {
    const p = deleteChapter(fresh(), 'c1')
    expect(ranges(p)[0]).toBe('2027-01-01..2027-06-30')
    expect(chaptersAreValid(p.chapters, 2027)).toBe(true)
  })

  it('removing the last remaining chapter clears chapters', () => {
    let p = fresh()
    for (const id of ['c1', 'c2', 'c3']) p = deleteChapter(p, id)
    expect(p.chapters).toHaveLength(1)
    expect(deleteChapter(p, 'c4').chapters).toEqual([])
  })
})

describe('finding and timing', () => {
  it('finds the chapter for a date', () => {
    const p = fresh()
    expect(chapterForDate(p.chapters, '2027-05-05')?.id).toBe('c2')
    expect(chapterForDate(p.chapters, '2026-12-31')).toBeUndefined()
  })

  it('knows upcoming, current and finished', () => {
    const c = fresh().chapters[0]
    expect(chapterTiming(c, '2026-12-21')).toEqual({ kind: 'upcoming', startsIn: 11 })
    expect(chapterTiming(c, '2027-01-10')).toEqual({ kind: 'current', dayNumber: 10, totalDays: 90, daysLeft: 80 })
    expect(chapterTiming(c, '2027-04-01')).toEqual({ kind: 'finished' })
  })

  it('spots broken chapters', () => {
    const p = fresh()
    const gap = p.chapters.map((c, i) => (i === 1 ? { ...c, startDate: '2027-04-05' } : c))
    expect(chaptersAreValid(gap, 2027)).toBe(false)
    expect(chaptersAreValid(p.chapters, 2028)).toBe(false)
  })
})
