/** Practice accounts must use the reserved example.com domain. */
export function isPracticeEmailAddress(email: string): boolean {
  return /^[^\s@]+@example\.com$/i.test(email);
}
