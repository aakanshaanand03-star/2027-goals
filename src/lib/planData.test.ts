import { describe, expect, it } from 'vitest'
import {
  addCategory,
  addGoal,
  deleteCategory,
  deleteGoal,
  emptyPlan,
  sanitizePlan,
  setName,
  toggleGoalDone,
  updateCategory,
  updateGoal,
} from './planData'
import { QUOTES, quoteOfTheDay } from './quotes'

const goal = { title: 'Run a 10K', why: 'Feel strong', categoryId: 'health', target: '10 km' }

describe('profile', () => {
  it('trims and shortens the name', () => {
    expect(setName(emptyPlan(), '   Ankita   ').profile.name).toBe('Ankita')
    expect(setName(emptyPlan(), 'a'.repeat(100)).profile.name).toHaveLength(40)
  })
})

describe('yearly goals', () => {
  it('adds a goal with clean text', () => {
    const plan = addGoal(emptyPlan(), { ...goal, title: '  Run   a 10K ' }, 'g1', new Date('2027-01-01'))
    expect(plan.goals).toEqual([
      { id: 'g1', title: 'Run a 10K', why: 'Feel strong', categoryId: 'health', target: '10 km', status: 'active', createdAt: '2027-01-01T00:00:00.000Z' },
    ])
  })

  it('ignores a goal without a title', () => {
    const plan = emptyPlan()
    expect(addGoal(plan, { ...goal, title: '   ' })).toBe(plan)
  })

  it('drops an unknown category', () => {
    expect(addGoal(emptyPlan(), { ...goal, categoryId: 'nope' }, 'g1').goals[0].categoryId).toBeNull()
  })

  it('edits, completes and deletes a goal', () => {
    let plan = addGoal(emptyPlan(), goal, 'g1')
    plan = updateGoal(plan, 'g1', { ...goal, title: 'Run a half marathon' })
    expect(plan.goals[0].title).toBe('Run a half marathon')

    plan = toggleGoalDone(plan, 'g1')
    expect(plan.goals[0].status).toBe('done')
    plan = toggleGoalDone(plan, 'g1')
    expect(plan.goals[0].status).toBe('active')

    expect(deleteGoal(plan, 'g1').goals).toEqual([])
  })

  it('does not wipe a title when editing with an empty one', () => {
    const plan = addGoal(emptyPlan(), goal, 'g1')
    expect(updateGoal(plan, 'g1', { ...goal, title: '' })).toBe(plan)
  })
})

describe('categories', () => {
  it('starts with six default categories', () => {
    expect(emptyPlan().categories.map((c) => c.name)).toEqual(['Career', 'Health', 'Learning', 'Finance', 'Relationships', 'Personal'])
  })

  it('adds a category but refuses duplicates and blanks', () => {
    const plan = addCategory(emptyPlan(), 'Travel', 'teal', 'c1')
    expect(plan.categories.at(-1)).toEqual({ id: 'c1', name: 'Travel', color: 'teal' })
    expect(addCategory(plan, 'travel', 'pink')).toBe(plan)
    expect(addCategory(plan, '  ', 'pink')).toBe(plan)
  })

  it('renames a category', () => {
    const plan = updateCategory(emptyPlan(), 'health', 'Fitness', 'teal')
    expect(plan.categories.find((c) => c.id === 'health')).toEqual({ id: 'health', name: 'Fitness', color: 'teal' })
  })

  it('keeps goals when their category is deleted', () => {
    const plan = deleteCategory(addGoal(emptyPlan(), goal, 'g1'), 'health')
    expect(plan.categories.some((c) => c.id === 'health')).toBe(false)
    expect(plan.goals[0]).toMatchObject({ id: 'g1', categoryId: null })
  })
})

describe('sanitizePlan', () => {
  it('returns an empty plan for junk', () => {
    expect(sanitizePlan(null)).toEqual(emptyPlan())
    expect(sanitizePlan('hello')).toEqual(emptyPlan())
  })

  it('keeps good data and drops broken items', () => {
    const plan = sanitizePlan({
      profile: { name: ' Ankita ' },
      categories: [{ id: 'health', name: 'Health', color: 'not-a-colour' }, { id: 5 }],
      goals: [
        { id: 'g1', title: 'Run', categoryId: 'health', status: 'done' },
        { id: 'g2', title: 'Read', categoryId: 'missing' },
        { title: 'no id' },
      ],
    })
    expect(plan.profile.name).toBe('Ankita')
    expect(plan.categories).toEqual([{ id: 'health', name: 'Health', color: 'stone' }])
    expect(plan.goals.map((g) => [g.id, g.categoryId, g.status])).toEqual([
      ['g1', 'health', 'done'],
      ['g2', null, 'active'],
    ])
  })
})

describe('quoteOfTheDay', () => {
  it('is the same all day and changes the next day', () => {
    const morning = quoteOfTheDay(new Date(2027, 0, 5, 8))
    expect(quoteOfTheDay(new Date(2027, 0, 5, 22))).toBe(morning)
    expect(quoteOfTheDay(new Date(2027, 0, 6, 8))).not.toBe(morning)
    expect(QUOTES).toContain(morning)
  })
})
