import { describe, expect, it } from 'vitest'
import { getLosingStreak } from './losingStreak'

describe('getLosingStreak', () => {
  it('returns zero when no matches have been played', () => {
    expect(getLosingStreak([])).toBe(0)
  })

  it('returns zero when the latest match was won or drawn', () => {
    expect(getLosingStreak(['L', 'W'])).toBe(0)
    expect(getLosingStreak(['L', 'D'])).toBe(0)
  })

  it('counts only the losses after the most recent draw', () => {
    expect(getLosingStreak(['L', 'D', 'L', 'L'])).toBe(2)
  })

  it('counts every match when all matches were lost', () => {
    expect(getLosingStreak(['L', 'L', 'L'])).toBe(3)
  })
})
