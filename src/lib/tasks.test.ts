import { describe, expect, it } from 'vitest'
import { progressMessage } from './messages'
import { emptyPlan } from './planData'
import { addTask, deleteTask, moveTask, moveUnfinishedToNextDay, tasksForDate, toggleTask, updateTask } from './tasks'
import type { PlanData } from './types'

function withTasks(): PlanData {
  let p = emptyPlan()
  p = addTask(p, '2027-01-04', 'A', null, 'a', new Date(1))
  p = addTask(p, '2027-01-04', 'B', null, 'b', new Date(2))
  p = addTask(p, '2027-01-04', 'C', null, 'c', new Date(3))
  p = addTask(p, '2027-01-05', 'Z', null, 'z', new Date(4))
  return p
}
const titles = (p: PlanData, d: string) => tasksForDate(p, d).map((t) => t.title).join('')

describe('tasks', () => {
  it('adds in order and ignores blanks and bad dates', () => {
    const p = withTasks()
    expect(titles(p, '2027-01-04')).toBe('ABC')
    expect(addTask(p, '2027-01-04', '  ', null)).toBe(p)
    expect(addTask(p, '2027-02-30', 'x', null)).toBe(p)
  })

  it('drops links to chapter goals that do not exist', () => {
    expect(addTask(emptyPlan(), '2027-01-04', 'x', 'ghost', 'x').tasks[0].chapterGoalId).toBeNull()
  })

  it('edits, ticks and deletes', () => {
    let p = updateTask(withTasks(), 'a', 'A2', null)
    p = toggleTask(p, 'a')
    expect(p.tasks.find((t) => t.id === 'a')).toMatchObject({ title: 'A2', done: true })
    expect(titles(deleteTask(p, 'b'), '2027-01-04')).toBe('A2C')
  })

  it('moves tasks up and down within their day', () => {
    let p = moveTask(withTasks(), 'c', -1)
    expect(titles(p, '2027-01-04')).toBe('ACB')
    p = moveTask(p, 'a', -1) // already first: no change
    expect(titles(p, '2027-01-04')).toBe('ACB')
  })

  it('moves unfinished tasks to the next day, after its own tasks', () => {
    const p = moveUnfinishedToNextDay(toggleTask(withTasks(), 'b'), '2027-01-04')
    expect(titles(p, '2027-01-04')).toBe('B')
    expect(titles(p, '2027-01-05')).toBe('ZAC')
  })
})

describe('progressMessage', () => {
  it('is encouraging at every stage', () => {
    expect(progressMessage(0, 0)).toMatch(/Add a few/)
    expect(progressMessage(0, 3)).toMatch(/3 tasks today/)
    expect(progressMessage(1, 4)).toMatch(/great start/)
    expect(progressMessage(2, 4)).toMatch(/nice momentum/)
    expect(progressMessage(4, 4)).toMatch(/Everything done/)
  })
})
