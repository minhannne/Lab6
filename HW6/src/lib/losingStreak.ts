// Kết quả được xếp từ trận cũ nhất đến trận mới nhất.
export type MatchResult = 'W' | 'D' | 'L'

export function getLosingStreak(results: readonly MatchResult[]): number {
  let streak = 0

  for (let index = results.length - 1; index >= 0; index--) {
    if (results[index] !== 'L') break
    streak++
  }

  return streak
}
