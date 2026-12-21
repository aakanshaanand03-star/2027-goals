import { describe, expect, it } from 'vitest'
import { daysInYear, greeting, yearStatus } from './year'

describe('daysInYear', () => {
  it('knows leap years', () => {
    expect(daysInYear(2027)).toBe(365)
    expect(daysInYear(2028)).toBe(366)
  })
})

describe('yearStatus', () => {
  it('counts down before the year starts', () => {
    expect(yearStatus(2027, new Date(2026, 11, 21))).toEqual({ kind: 'before', daysUntilStart: 11 })
    expect(yearStatus(2027, new Date(2026, 11, 31, 23, 59))).toEqual({ kind: 'before', daysUntilStart: 1 })
  })

  it('reports progress during the year', () => {
    expect(yearStatus(2027, new Date(2027, 0, 1))).toMatchObject({ kind: 'during', dayOfYear: 1, percent: 0 })
    expect(yearStatus(2027, new Date(2027, 6, 2))).toMatchObject({ kind: 'during', dayOfYear: 183, percent: 50 })
    expect(yearStatus(2027, new Date(2027, 11, 31))).toMatchObject({ kind: 'during', dayOfYear: 365, percent: 100 })
  })

  it('knows when the year is over', () => {
    expect(yearStatus(2027, new Date(2028, 0, 1))).toEqual({ kind: 'after' })
  })
})

describe('greeting', () => {
  it('changes with the time of day', () => {
    expect(greeting(new Date(2027, 0, 1, 8))).toBe('Good morning')
    expect(greeting(new Date(2027, 0, 1, 14))).toBe('Good afternoon')
    expect(greeting(new Date(2027, 0, 1, 20))).toBe('Good evening')
  })
})
