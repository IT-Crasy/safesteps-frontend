/**
 * Passphrase practice uses a closed word list rather than free text.
 *
 * Two reasons, both from the brief: a learner must never be invited to type a
 * password they actually use, and the exercise has to be able to explain
 * precisely why an answer did not pass. A fixed vocabulary gives deterministic,
 * plain-English feedback with no password strength heuristics to misjudge.
 */
export const practiceWords = ['cedar', 'orbit', 'kettle', 'tulip', 'bridge'] as const;

/** Three different list words joined by hyphens, compared case-insensitively. */
export function validPassphrase(value: string): boolean {
  const words = value.toLowerCase().split('-');
  return words.length === 3
    && new Set(words).size === 3
    && words.every(word => (practiceWords as readonly string[]).includes(word));
}

/** Plain-English reason a candidate passphrase was not accepted. */
export function passphraseHint(value: string, current: string): string {
  if (validPassphrase(value) && value.toLowerCase() !== current.toLowerCase()) return 'Three different practice words.';
  if (value.toLowerCase() === current.toLowerCase()) return 'Choose a different password for this account.';
  return 'Use three different card words with hyphens.';
}
