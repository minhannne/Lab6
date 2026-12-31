import { describe, expect, it } from 'vitest'
import { countCurrentLosingStreak } from './streak'

describe('countCurrentLosingStreak', () => {
  it('returns zero when no matches have been played', () => {
    expect(countCurrentLosingStreak([])).toBe(0)
  })

  it('counts every match when all results are losses', () => {
    expect(countCurrentLosingStreak(['loss', 'loss', 'loss'])).toBe(3)
  })

  it('stops at a draw and ignores older losses', () => {
    expect(countCurrentLosingStreak(['loss', 'draw', 'loss', 'loss'])).toBe(2)
  })

  it('resets the streak when the latest match is a win', () => {
    expect(countCurrentLosingStreak(['loss', 'loss', 'win'])).toBe(0)
  })

  it('resets the streak when the latest match is a draw', () => {
    expect(countCurrentLosingStreak(['loss', 'loss', 'draw'])).toBe(0)
  })
})