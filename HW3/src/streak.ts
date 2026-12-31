export type MatchResult = 'win' | 'draw' | 'loss'

// Kết quả đã chốt, xếp từ trận cũ nhất đến trận mới nhất.
export function countCurrentLosingStreak(
  results: readonly MatchResult[],
): number {
  let streak = 0

  for (let index = results.length - 1; index >= 0; index--) {
    if (results[index] !== 'loss') {
      break
    }

    streak++
  }

  return streak
}