// A deterministic training sequence, not an authentication token. A step coprime
// to 1,000,000 visits every six-digit string before repeating.
export function nextPracticeCode(previous: string): string {
  return String((Number(previous) + 173_891) % 1_000_000).padStart(6, '0');
}
