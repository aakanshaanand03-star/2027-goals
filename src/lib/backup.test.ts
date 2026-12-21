import { describe, expect, it } from 'vitest'
import { backupFileName, describePlan, makeBackup, readBackup } from './backup'
import { applyTemplate } from './chapters'
import { addGoal, emptyPlan, setName } from './planData'
import { addTask } from './tasks'

function plan() {
  let n = 0
  let p = setName(emptyPlan(), 'Ankita')
  p = addGoal(p, { title: 'Learn guitar', why: '', categoryId: 'personal', target: '' })
  p = applyTemplate(p, 2027, 3, () => `c${++n}`)
  return addTask(p, '2027-01-04', 'Buy strings', null, 't1', new Date(0))
}

describe('backup', () => {
  it('round-trips the whole plan', () => {
    const p = plan()
    const result = readBackup(makeBackup(p, new Date('2027-01-05T10:00:00Z')))
    expect(result).toEqual({ ok: true, plan: p, exportedAt: '2027-01-05T10:00:00.000Z' })
    expect(describePlan(p)).toBe('1 goal, 4 chapters, 1 task, 0 habits')
    expect(backupFileName('2027-01-05')).toBe('2027-chapter-backup-2027-01-05.json')
  })

  it('never contains an API key', () => {
    expect(makeBackup(plan())).not.toMatch(/sk-ant|apiKey/i)
  })

  it('rejects files that are not backups', () => {
    expect(readBackup('not json')).toMatchObject({ ok: false })
    expect(readBackup('{"hello":1}')).toMatchObject({ ok: false, error: 'This is not a 2027 Chapter backup.' })
    expect(readBackup(JSON.stringify({ app: '2027-chapter', version: 99, data: {} }))).toMatchObject({ ok: false })
    expect(readBackup(JSON.stringify({ app: '2027-chapter', version: 1, data: { profile: { name: '' } } }))).toMatchObject({ ok: false })
  })

  it('cleans bad data inside a backup', () => {
    const file = JSON.parse(makeBackup(plan()))
    file.data.tasks.push({ id: 'x', date: 'someday', title: 'Bad date' })
    file.data.goals[0].title = '  Learn   guitar  '
    const result = readBackup(JSON.stringify(file))
    expect(result.ok && result.plan.tasks.map((t) => t.title)).toEqual(['Buy strings'])
    expect(result.ok && result.plan.goals[0].title).toBe('Learn guitar')
  })
})
