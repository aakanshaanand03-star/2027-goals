import { describe, expect, it } from 'vitest'
import { applyTemplate } from './chapters'
import { addChapterGoal, deleteChapterGoal, toggleChapterGoal, updateChapterGoal } from './chapterGoals'
import { addGoal, deleteGoal, emptyPlan, linkedToGoal } from './planData'
import type { PlanData } from './types'

function setup(): PlanData {
  let n = 0
  let p = applyTemplate(emptyPlan(), 2027, 3, () => `c${++n}`)
  p = addGoal(p, { title: 'Get a job', why: '', categoryId: 'career', target: '' }, 'y1')
  return p
}

describe('chapter goals', () => {
  it('adds a goal linked to a yearly goal', () => {
    const p = addChapterGoal(setup(), 'c1', '  Finish 150 DSA problems ', 'y1', 'g1')
    expect(p.chapterGoals[0]).toMatchObject({ id: 'g1', chapterId: 'c1', yearlyGoalId: 'y1', title: 'Finish 150 DSA problems', status: 'active' })
  })

  it('ignores blank titles, unknown chapters and unknown links', () => {
    const p = setup()
    expect(addChapterGoal(p, 'c1', '  ', 'y1')).toBe(p)
    expect(addChapterGoal(p, 'nope', 'x', 'y1')).toBe(p)
    expect(addChapterGoal(p, 'c1', 'x', 'missing', 'g1').chapterGoals[0].yearlyGoalId).toBeNull()
  })

  it('edits, completes and deletes, unlinking tasks', () => {
    let p = addChapterGoal(setup(), 'c1', 'DSA', 'y1', 'g1')
    p = updateChapterGoal(p, 'g1', 'DSA 200', null)
    expect(p.chapterGoals[0]).toMatchObject({ title: 'DSA 200', yearlyGoalId: null })
    p = toggleChapterGoal(p, 'g1')
    expect(p.chapterGoals[0].status).toBe('done')
    p = { ...p, tasks: [{ id: 't', date: '2027-01-02', title: 'x', done: false, chapterGoalId: 'g1', order: 0, createdAt: '' }] }
    p = deleteChapterGoal(p, 'g1')
    expect(p.chapterGoals).toEqual([])
    expect(p.tasks[0].chapterGoalId).toBeNull()
  })
})

describe('deleting a yearly goal with links', () => {
  const withLinks = () => {
    let p = addChapterGoal(setup(), 'c1', 'DSA', 'y1', 'g1')
    p = { ...p, tasks: [{ id: 't', date: '2027-01-02', title: 'x', done: false, chapterGoalId: 'g1', order: 0, createdAt: '' }] }
    p = { ...p, habits: [{ id: 'h', title: 'Code daily', yearlyGoalId: 'y1', doneDates: [], createdAt: '' }] }
    return p
  }

  it('counts linked items', () => {
    expect(linkedToGoal(withLinks(), 'y1')).toEqual({ chapterGoals: 1, habits: 1 })
  })

  it('can keep linked items, unlinked', () => {
    const p = deleteGoal(withLinks(), 'y1')
    expect(p.chapterGoals[0].yearlyGoalId).toBeNull()
    expect(p.habits[0].yearlyGoalId).toBeNull()
    expect(p.tasks[0].chapterGoalId).toBe('g1')
  })

  it('can delete linked items too', () => {
    const p = deleteGoal(withLinks(), 'y1', true)
    expect(p.chapterGoals).toEqual([])
    expect(p.habits).toEqual([])
    expect(p.tasks[0].chapterGoalId).toBeNull()
  })
})
