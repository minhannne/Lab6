/** Teams must be ordered from highest to lowest rank. */
export function isSecondFromBottom(
  standings: readonly string[],
  team: string,
): boolean {
  return standings.length >= 2 && standings[standings.length - 2] === team
}
