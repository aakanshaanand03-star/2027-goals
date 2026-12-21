import { describe, expect, it } from 'vitest'
import { addHabit, bestStreak, currentStreak, deleteHabit, lastDays, toggleHabitOn, updateHabit } from './habits'
import { addGoal, emptyPlan } from './planData'
import type { Habit } from './types'

const habit = (doneDates: string[]): Habit => ({ id: 'h', title: 'Read', yearlyGoalId: null, doneDates, createdAt: '' })

describe('habits', () => {
  it('adds, edits and deletes', () => {
    let p = addGoal(emptyPlan(), { title: 'Read more', why: '', categoryId: null, target: '' }, 'y1')
    p = addHabit(p, ' Read 20 min ', 'y1', 'h1')
    expect(p.habits[0]).toMatchObject({ id: 'h1', title: 'Read 20 min', yearlyGoalId: 'y1', doneDates: [] })
    p = updateHabit(p, 'h1', 'Read 30 min', 'ghost')
    expect(p.habits[0]).toMatchObject({ title: 'Read 30 min', yearlyGoalId: null })
    expect(deleteHabit(p, 'h1').habits).toEqual([])
  })

  it('ticks and unticks a day, but never a future day', () => {
    let p = addHabit(emptyPlan(), 'Gym', null, 'h')
    p = toggleHabitOn(p, 'h', '2027-01-03', '2027-01-03')
    p = toggleHabitOn(p, 'h', '2027-01-01', '2027-01-03')
    expect(p.habits[0].doneDates).toEqual(['2027-01-01', '2027-01-03'])
    p = toggleHabitOn(p, 'h', '2027-01-01', '2027-01-03')
    expect(p.habits[0].doneDates).toEqual(['2027-01-03'])
    expect(toggleHabitOn(p, 'h', '2027-01-04', '2027-01-03')).toBe(p)
  })
})

describe('streaks', () => {
  const h = habit(['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-05', '2027-01-06'])

  it('counts days in a row up to today', () => {
    expect(currentStreak(h, '2027-01-06')).toBe(2)
  })

  it('stays alive until today ends', () => {
    expect(currentStreak(h, '2027-01-07')).toBe(2)
    expect(currentStreak(h, '2027-01-08')).toBe(0)
  })

  it('crosses month and year boundaries', () => {
    expect(currentStreak(habit(['2026-12-30', '2026-12-31', '2027-01-01']), '2027-01-01')).toBe(3)
  })

  it('remembers the best streak', () => {
    expect(bestStreak(h)).toBe(3)
    expect(bestStreak(habit([]))).toBe(0)
  })

  it('lists the last days oldest first', () => {
    expect(lastDays('2027-01-02', 3)).toEqual(['2026-12-31', '2027-01-01', '2027-01-02'])
  })
})
