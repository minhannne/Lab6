import { describe, expect, it } from 'vitest'
import { isSecondFromBottom } from './standings'

describe('isSecondFromBottom', () => {
  it('recognizes the team in the second-from-bottom position', () => {
    expect(isSecondFromBottom(['A', 'Man Dan FC', 'B'], 'Man Dan FC')).toBe(true)
  })

  it('returns false for the bottom team and a missing team', () => {
    expect(isSecondFromBottom(['A', 'B', 'Man Dan FC'], 'Man Dan FC')).toBe(false)
    expect(isSecondFromBottom(['A', 'B', 'C'], 'Man Dan FC')).toBe(false)
  })

  it('requires at least two teams', () => {
    expect(isSecondFromBottom([], 'Man Dan FC')).toBe(false)
    expect(isSecondFromBottom(['Man Dan FC'], 'Man Dan FC')).toBe(false)
  })

  it('recognizes the first team as second from bottom in a two-team table', () => {
    expect(isSecondFromBottom(['Man Dan FC', 'B'], 'Man Dan FC')).toBe(true)
  })
})
