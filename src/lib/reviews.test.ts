import { describe, expect, it } from 'vitest'
import { applyTemplate } from './chapters'
import { addChapterGoal, toggleChapterGoal } from './chapterGoals'
import { emptyPlan } from './planData'
import { carryForwardGoals, nextChapter, reviewOf, saveReview } from './reviews'

function setup() {
  let n = 0
  let p = applyTemplate(emptyPlan(), 2027, 3, () => `c${++n}`)
  p = addChapterGoal(p, 'c1', 'Done one', null, 'g1')
  p = addChapterGoal(p, 'c1', 'Open one', null, 'g2')
  return toggleChapterGoal(p, 'g1')
}

describe('reviews', () => {
  it('saves, replaces and clears a review', () => {
    let p = saveReview(setup(), 'c1', { wentWell: ' Consistency ', didntWork: '', carryForward: 'DSA' }, new Date(0))
    expect(reviewOf(p, 'c1')).toEqual({ chapterId: 'c1', wentWell: 'Consistency', didntWork: '', carryForward: 'DSA', updatedAt: '1970-01-01T00:00:00.000Z' })
    p = saveReview(p, 'c1', { wentWell: 'More', didntWork: 'Sleep', carryForward: '' })
    expect(p.reviews).toHaveLength(1)
    expect(reviewOf(p, 'c1')?.didntWork).toBe('Sleep')
    expect(saveReview(p, 'c1', { wentWell: ' ', didntWork: '', carryForward: '' }).reviews).toEqual([])
  })

  it('ignores unknown chapters', () => {
    const p = setup()
    expect(saveReview(p, 'nope', { wentWell: 'x', didntWork: '', carryForward: '' })).toBe(p)
  })
})

describe('carry forward', () => {
  it('moves only unfinished goals to the next chapter', () => {
    const p = carryForwardGoals(setup(), 'c1')
    expect(p.chapterGoals.find((g) => g.id === 'g1')?.chapterId).toBe('c1')
    expect(p.chapterGoals.find((g) => g.id === 'g2')?.chapterId).toBe('c2')
  })

  it('does nothing for the last chapter', () => {
    const p = setup()
    expect(nextChapter(p.chapters, 'c4')).toBeUndefined()
    expect(carryForwardGoals(p, 'c4')).toBe(p)
  })
})
