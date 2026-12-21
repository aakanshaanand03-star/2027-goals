import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  AI_COOLDOWN_MS,
  AI_DAILY_LIMIT,
  applySuggestions,
  buildBreakdownPrompt,
  cleanSuggestions,
  countSelected,
  recordUsage,
  usageBlock,
  type RawBreakdown,
} from './aiPlan'
import { BreakdownSchema } from './aiSchema'
import { applyTemplate } from './chapters'
import { addGoal, emptyPlan } from './planData'

function setup() {
  let n = 0
  let p = applyTemplate(emptyPlan(), 2027, 3, () => `c${++n}`) // 4 chapters: Jan–Mar, Apr–Jun, Jul–Sep, Oct–Dec
  p = addGoal(p, { title: 'Run a half marathon', why: 'Feel strong', categoryId: 'health', target: '21 km' })
  return { plan: p, goal: p.goals[0] }
}

const raw: RawBreakdown = {
  chapters: [
    { chapter: 2, goals: [{ title: '  Run 10 km  ', firstSteps: ['Buy shoes', 'buy shoes', ''] }] },
    { chapter: 1, goals: [{ title: 'Run 5 km', firstSteps: ['Plan route'] }, { title: 'run 5 KM', firstSteps: [] }] },
    { chapter: 9, goals: [{ title: 'Made-up chapter', firstSteps: [] }] },
  ],
  habits: ['Stretch 10 minutes', 'Stretch 10 minutes', 'Drink water', 'Sleep by 11', 'One too many'],
  tip: 'Small steps add up.',
}

describe('buildBreakdownPrompt', () => {
  it('includes the goal, its details and the open chapters, but nothing else', () => {
    const { plan, goal } = setup()
    const prompt = buildBreakdownPrompt(goal, plan.categories[1], plan.chapters, '2027-05-01', ' Beginner,   3 days a week ')
    expect(prompt.user).toContain('Yearly goal: Run a half marathon')
    expect(prompt.user).toContain('Target: 21 km')
    expect(prompt.user).toContain('Area of life: Health')
    expect(prompt.user).toContain('More about me: Beginner, 3 days a week')
    // Chapter 1 ended before May 1, so it is left out; numbers stay the real ones.
    expect(prompt.user).not.toContain('Chapter 1')
    expect(prompt.user).toContain('Chapter 2')
    expect(prompt.user).toContain('Chapter 4')
  })
})

describe('cleanSuggestions', () => {
  it('keeps valid chapters in order, and drops repeats, blanks and extras', () => {
    const { plan } = setup()
    let n = 0
    const s = cleanSuggestions(raw, plan.chapters, '2026-12-21', () => `s${++n}`)
    expect(s.goals.map((g) => [g.chapterId, g.title])).toEqual([
      ['c1', 'Run 5 km'],
      ['c2', 'Run 10 km'],
    ])
    expect(s.goals[1].steps.map((t) => t.title)).toEqual(['Buy shoes'])
    expect(s.habits.map((h) => h.title)).toEqual(['Stretch 10 minutes', 'Drink water', 'Sleep by 11'])
    expect(s.tip).toBe('Small steps add up.')
    expect(countSelected(s)).toBe(2 + 2 + 3)
  })

  it('ignores chapters that have already ended', () => {
    const { plan } = setup()
    const s = cleanSuggestions(raw, plan.chapters, '2027-05-01')
    expect(s.goals.map((g) => g.chapterId)).toEqual(['c2'])
  })

  it('accepts the schema shape', () => {
    expect(BreakdownSchema.safeParse(raw).success).toBe(true)
    expect(BreakdownSchema.safeParse({ chapters: 'nope' }).success).toBe(false)
  })
})

describe('applySuggestions', () => {
  it('adds only ticked items, linked to the goal, with steps on the right day', () => {
    const { plan, goal } = setup()
    const s = cleanSuggestions(raw, plan.chapters, '2027-02-10')
    s.goals[1].steps[0].title = 'Buy running shoes'
    s.habits[1].selected = false
    let n = 0
    const next = applySuggestions(plan, goal.id, s, '2027-02-10', () => `new${++n}`)

    expect(next.chapterGoals.map((g) => [g.chapterId, g.title, g.yearlyGoalId])).toEqual([
      ['c1', 'Run 5 km', goal.id],
      ['c2', 'Run 10 km', goal.id],
    ])
    // Chapter 1 is under way, so its step is for today; chapter 2's waits for Apr 1.
    expect(next.tasks.map((t) => [t.date, t.title])).toEqual([
      ['2027-02-10', 'Plan route'],
      ['2027-04-01', 'Buy running shoes'],
    ])
    expect(next.tasks[1].chapterGoalId).toBe(next.chapterGoals[1].id)
    expect(next.habits.map((h) => [h.title, h.yearlyGoalId])).toEqual([
      ['Stretch 10 minutes', goal.id],
      ['Sleep by 11', goal.id],
    ])
  })

  it('skips the steps of an unticked goal and goals emptied by editing', () => {
    const { plan, goal } = setup()
    const s = cleanSuggestions(raw, plan.chapters, '2027-01-01')
    s.goals[0].title = '   '
    s.goals[1].selected = false
    s.habits.forEach((h) => (h.selected = false))
    expect(applySuggestions(plan, goal.id, s, '2027-01-01')).toBe(plan)
  })
})

describe('usage limit', () => {
  beforeEach(() => {
    // Tests run in Node, which has no localStorage: use a tiny in-memory one.
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    })
  })

  it('asks the user to wait between requests and stops after the daily limit', () => {
    const day = '2027-03-03'
    expect(usageBlock(day, 1_000_000)).toBeNull()
    recordUsage(day, 1_000_000)
    expect(usageBlock(day, 1_000_000 + 1000)).toMatch(/wait 14 seconds/)
    expect(usageBlock(day, 1_000_000 + AI_COOLDOWN_MS)).toBeNull()
    for (let i = 1; i < AI_DAILY_LIMIT; i++) recordUsage(day, 0)
    expect(usageBlock(day, 9_999_999_999)).toMatch(/today/)
    expect(usageBlock('2027-03-04', 9_999_999_999)).toBeNull()
  })
})
