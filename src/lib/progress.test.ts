import { describe, expect, it } from 'vitest'
import { chapterGoalProgress, chapterProgress, overallProgress, yearlyGoalProgress, type ProgressData } from './progress'
import type { ChapterGoal, Task, YearlyGoal } from './types'

const y = (id: string, status: 'active' | 'done' = 'active'): YearlyGoal => ({ id, title: id, why: '', categoryId: null, target: '', status, createdAt: '' })
const cg = (id: string, yearlyGoalId: string | null, status: 'active' | 'done' = 'active', chapterId = 'c1'): ChapterGoal => ({ id, chapterId, yearlyGoalId, title: id, status, createdAt: '' })
const t = (id: string, chapterGoalId: string, done: boolean): Task => ({ id, date: '2027-01-01', title: id, done, chapterGoalId, order: 0, createdAt: '' })

const plan: ProgressData = {
  goals: [y('Y1'), y('Y2', 'done'), y('Y3')],
  chapterGoals: [cg('A', 'Y1'), cg('B', 'Y1', 'done'), cg('C', null, 'active', 'c2')],
  tasks: [t('t1', 'A', true), t('t2', 'A', false), t('t3', 'A', false), t('t4', 'A', true)],
}

describe('progress', () => {
  it('chapter goal: from linked tasks, or 100 when done', () => {
    expect(chapterGoalProgress(plan, 'A')).toBe(50)
    expect(chapterGoalProgress(plan, 'B')).toBe(100)
    expect(chapterGoalProgress(plan, 'C')).toBe(0)
  })

  it('yearly goal: average of its chapter goals, or 100 when done', () => {
    expect(yearlyGoalProgress(plan, 'Y1')).toBe(75)
    expect(yearlyGoalProgress(plan, 'Y2')).toBe(100)
    expect(yearlyGoalProgress(plan, 'Y3')).toBe(0)
  })

  it('chapter and overall', () => {
    expect(chapterProgress(plan, 'c1')).toBe(75)
    expect(chapterProgress(plan, 'empty')).toBeNull()
    expect(overallProgress(plan)).toBe(58) // (75 + 100 + 0) / 3
    expect(overallProgress({ goals: [], chapterGoals: [], tasks: [] })).toBe(0)
  })
})
